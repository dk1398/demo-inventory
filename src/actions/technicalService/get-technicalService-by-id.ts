"use server";

import prisma from "@/lib/prisma"; // o tu instancia correcta

export const getTechnicalServiceById = async (id: string) => {
  const techService = await prisma.techService.findUnique({
    where: { id },
  });

  if (!techService) return null;

  // 🔧 convierte los Decimal a number
  return {
    ...techService,
    serviceCost: techService.serviceCost
      ? techService.serviceCost.toNumber()
      : 0,
  };
};
