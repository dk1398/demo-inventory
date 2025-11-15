"use server";

import { auth } from "@/auth.config";
import { GetPaginatedParams } from "@/interface";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const getPaginatedUsers = async ({
  page,
  limit,
  search,
}: GetPaginatedParams) => {
  const session = await auth();

  if (session?.user.role !== "admin") {
    return {
      ok: false,
      message: "Debe de ser un usuario administrador",
      users: [],
      totalItems: 0,
      totalPages: 0,
    };
  }

  // Calcular el offset
  const skip = (page - 1) * limit;

  // Construir el where para el search
  const whereClause: Prisma.UserWhereInput = {
    // state: true,
    ...(search
      ? {
          name: {
            contains: search,
            mode: Prisma.QueryMode.insensitive,
          },
        }
      : {}),
  };

  // Obtener data + total
  const [users, totalItems] = await Promise.all([
    prisma.user.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { name: "desc" },
    }),
    prisma.user.count(),
  ]);

  return {
    ok: true,
    users,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
};
