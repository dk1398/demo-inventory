'use server';

import prisma from "@/lib/prisma";

export const getAllProducts = async () => {
  const products = await prisma.product.findMany({
    where: {
      state: true,
    },
    select: {
      id: true,
      name: true,
      barcode: true,
      stockMovements: {
        select: {
          movementType: true,
          quantity: true,
          remainingQuantity: true,
        },
      },
      priceHistory: {
        where: { state: true },
        orderBy: { startDate: 'desc' },
        take: 1,
        select: {
          salePrice: true,
        },
      },
    },
  });

  // Procesamos todos los movimientos para calcular stock actual
  const formattedProducts = products.map((product) => {
    let stock = 0;

    for (const m of product.stockMovements) {
      if (m.movementType === "IN") stock += m.quantity;
      else if (m.movementType === "OUT") stock -= m.quantity;
      else if (m.movementType === "ADJUSTMENT") stock += m.quantity; // positivo o negativo
    }

    return {
      id: product.id,
      name: product.name,
      barcode: product.barcode || undefined,
      stock,
      salePrice: Number(product.priceHistory[0]?.salePrice ?? 0),
    };
  });

  return formattedProducts;
};
