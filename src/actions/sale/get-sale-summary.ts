"use server";

import prisma from "@/lib/prisma";
import { startOfDay, subDays, startOfMonth } from "date-fns";

type Period = "all" | "today" | "week" | "month";

export const getSalesSummary = async (period: Period) => {
  try {
    // 🔹 Fecha actual
    const now = new Date();

    // 🔹 Inicializamos filtro de fecha para Prisma
    // 🔹 Filtro de fecha (const porque no se reasigna)
    const dateFilter: { gte?: Date } = {};

    // 🔹 Definimos el rango según el periodo
    switch (period) {
      case "today":
        // Desde el inicio del día actual
        dateFilter.gte = startOfDay(now);
        break;
      case "week":
        // Últimos 7 días
        dateFilter.gte = subDays(now, 7);
        break;
      case "month":
        // Desde el inicio del mes actual
        dateFilter.gte = startOfMonth(now);
        break;
      case "all":
      default:
        // Sin filtro de fecha
        break;
    }

    // 🔹 Construimos el whereClause para Prisma
    const whereClause = period === "all" ? {} : { createdAt: dateFilter };

    // 🔹 Obtenemos todas las ventas dentro del rango
    const sales = await prisma.sale.findMany({
      where: {
        state: true, // Solo ventas activas
        ...whereClause,
      },
      select: {
        total: true, // Solo necesitamos el total para calcular estadísticas
      },
    });

    // 🔹 Calculamos estadísticas
    const totalSales = sales.length; // Número total de ventas
    const totalRevenue = sales.reduce((acc, s) => acc + Number(s.total), 0); // Suma de todos los totales
    const avgSale = totalSales > 0 ? totalRevenue / totalSales : 0; // Promedio por venta

    // 🔹 Retornamos el resultado listo para el frontend
    return {
      success: true,
      totalSales,
      totalRevenue,
      avgSale,
      period,
    };
  } catch (error) {
    // 🔹 Manejo de errores
    return {
      success: false,
      error: "No se pudo obtener el resumen de ventas",
    };
  }
};