"use server";

import { auth } from "@/auth.config";
import { GetPaginatedParams } from "@/interface";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";


export const getPaginatedTechnicalService = async ({
  page,
  limit,
  search,
}: GetPaginatedParams) => {
  const session = await auth();

  if (session?.user.role !== "technique" && session?.user.role !== "admin") {
    return {
      ok: false,
      message: "Debe de ser un usuario administrador",
      technicalServices: [],
      totalItems: 0,
      totalPages: 0,
    };
  }

  // Calcular offset
  const skip = (page - 1) * limit;

  // Construir el where para el search
  const whereClause = search
    ? {
        customerName: {
          contains: search,
          mode: Prisma.QueryMode.insensitive,
        },
      }
    : {};

  // Obtener servicios técnicos y total de registros
  const [technicalServices, totalItems] = await Promise.all([
    prisma.techService.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        customerName: true,
        description: true,
        status: true,
        serviceCost: true,
        createdAt: true,
      },
    }),
    prisma.techService.count(),
  ]);

  // 👇 Convertimos los Decimal en number de forma segura
  const formatted = technicalServices.map((s) => ({
    ...s,
    serviceCost: s.serviceCost ? Number(s.serviceCost) : null,
  }));

  return {
    ok: true,
    technicalServices: formatted,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
};
