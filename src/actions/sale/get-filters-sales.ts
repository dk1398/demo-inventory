"use server";

import prisma from "@/lib/prisma";
import { startOfDay, subDays, startOfMonth } from "date-fns";
import { PaginatedSales, SaleForTable, SaleItem } from "@/interface";
import { Prisma } from "@prisma/client";

interface FilterParams {
  query: string;
  period: "all" | "today" | "week" | "month";
  page: number;
  limit: number;
}

export const getFilteredSalesHistory = async ({
  query,
  period,
  page,
  limit,
}: FilterParams): Promise<PaginatedSales> => {
  const whereClause: Prisma.SaleWhereInput = { state: true };
  const now = new Date();

  // 🔹 Filtro por periodo
  if (period !== "all") {
    whereClause.createdAt = {};
    if (period === "today") whereClause.createdAt.gte = startOfDay(now);
    else if (period === "week") whereClause.createdAt.gte = subDays(now, 7);
    else if (period === "month") whereClause.createdAt.gte = startOfMonth(now);
  }

  // 🔹 Filtro por query (ID, cliente o producto)
  if (query) {
    whereClause.OR = [
      { id: { contains: query, mode: "insensitive" } },
      { customerName: { contains: query, mode: "insensitive" } },
      {
        details: {
          some: {
            product: { name: { contains: query, mode: "insensitive" } },
          },
        },
      },
    ];
  }

  // 🔹 Conteo total de ventas para paginación
  const totalItems = await prisma.sale.count({ where: whereClause });
  const totalPages = Math.ceil(totalItems / limit);

  // 🔹 Consulta paginada
  const sales = await prisma.sale.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * limit,
    take: limit,
    include: {
      details: { include: { product: { select: { name: true, barcode: true } } } },
    },
  });

  // 🔹 Transformación de datos para el componente
  const mappedSales: SaleForTable[] = sales.map((sale) => {
    const items: SaleItem[] = sale.details.map((d) => ({
      id: d.id,
      name: d.product.name,
      barcode: d.product.barcode,
      quantity: d.quantity,
      price: Number(d.unitPrice),
    }));

    const discountValue = sale.discountValue ? Number(sale.discountValue) : 0;

    return {
      id: sale.id,
      date: sale.createdAt,
      items,
      subtotal: Number(sale.subtotal),
      discount: discountValue,
      total: Number(sale.total),
      paymentMethod: "Efectivo", // Ajustar si se agrega método de pago
    };
  });

  return {
    sales: mappedSales,
    totalItems,
    totalPages,
    currentPage: page,
  };
};
