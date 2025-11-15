"use server";

import { auth } from "@/auth.config";
import { GetPaginatedParams } from "@/interface";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const getPaginatedCategories = async ({
  page,
  limit,
  search,
}: GetPaginatedParams) => {
  const session = await auth();

  if (session?.user.role !== "admin" && session?.user.role !== "seller") {
    return {
      ok: false,
      message: "Debe de ser un usuario administrador",
      categories: [],
      totalItems: 0,
      totalPages: 0,
    };
  }

  // Calcular el offset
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

  // Obtener data + total
  const [categories, totalItems] = await Promise.all([
    prisma.categoryProduct.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { name: "desc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    }),
    prisma.categoryProduct.count(),
  ]);

  return {
    ok: true,
    categories,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
};
