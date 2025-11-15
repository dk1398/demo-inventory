"use server";

import { auth } from "@/auth.config";
import { GetPaginatedParams } from "@/interface";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const getPaginatedProducts = async ({
  page,
  limit,
  search,
}: GetPaginatedParams) => {
  const session = await auth();

  if (session?.user.role !== "admin" && session?.user.role !== "seller") {
    return {
      ok: false,
      message: "Debe ser un usuario administrador",
      products: [],
      totalItems: 0,
      totalPages: 0,
    };
  }

  const skip = (page - 1) * limit;

  // Construir el where para el search
  const whereClause = search
    ? {
        name: {
          contains: search,
          mode: Prisma.QueryMode.insensitive,
        },
      }
    : {};

  // ✅ Consultamos productos con su historial de precios y movimientos de stock
  const [products, totalItems] = await Promise.all([
    prisma.product.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { name: "asc" },
      include: {
        priceHistory: {
          where: { state: true },
          orderBy: { startDate: "desc" },
          take: 1, // último precio activo
        },
        stockMovements: {
          where: { state: true },
          orderBy: { createdAt: "asc" }, // para asegurar consistencia en cálculos
        },
      },
    }),
    prisma.product.count(),
  ]);

  // ✅ Transformamos los datos para el frontend
  // const formattedProducts = products.map((product) => {
    // const lastPrice = product.priceHistory[0];

    // // ✅ 1️⃣ Buscar el último ajuste (si existe)
    // const lastAdjustment = product.stockMovements
    //   .filter((m) => m.movementType === "ADJUSTMENT")
    //   .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];

    // // ✅ 2️⃣ Calcular el stock total
    // const totalQuantity = lastAdjustment
    //   ? // Si hay ajuste, ese es el nuevo stock base
    //     lastAdjustment.quantity +
    //     product.stockMovements
    //       // sumar los movimientos posteriores al último ajuste
    //       .filter((m) => m.createdAt > lastAdjustment.createdAt)
    //       .reduce((acc, move) => {
    //         if (move.movementType === "IN") return acc + move.quantity;
    //         if (move.movementType === "OUT") return acc - move.quantity;
    //         return acc;
    //       }, 0)
    //   : // Si no hay ajuste, calcular solo con IN/OUT
    //     product.stockMovements.reduce((acc, move) => {
    //       if (move.movementType === "IN") return acc + move.quantity;
    //       if (move.movementType === "OUT") return acc - move.quantity;
    //       return acc;
    //     }, 0);

    const formattedProducts = products.map((product) => {
    const lastPrice = product.priceHistory[0];

    // ✅ Calcular stock sin ajustes (solo IN y OUT)
    const totalQuantity = product.stockMovements.reduce((acc, move) => {
      if (move.movementType === "IN") return acc + move.quantity;
      if (move.movementType === "OUT") return acc - move.quantity;
      return acc;
    }, 0);

    return {
      id: product.id,
      name: product.name,
      barcode: product.barcode ?? "",
      description: product.description ?? "",
      state: product.state,
      createdAt: product.createdAt,
      quantity: totalQuantity,
      purchasePrice: lastPrice ? Number(lastPrice.purchasePrice) : 0,
      salePrice: lastPrice ? Number(lastPrice.salePrice) : 0,
    };
  });

  return {
    ok: true,
    products: formattedProducts,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
};
