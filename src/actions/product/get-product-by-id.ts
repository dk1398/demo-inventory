"use server";

import prisma from "@/lib/prisma";

export const getProductById = async (id: string) => {
  try {
    // Buscar el producto
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category:true,
        priceHistory: {
          where: { state: true },
          orderBy: { startDate: "desc" },
          take: 1, // solo el precio más reciente
        },
        stockMovements: true,
      },
    });

    if (!product) return null;

    // Calcular el stock total
    const totalStock = await prisma.stockMovement.aggregate({
      where: { productId: id },
      _sum: { quantity: true },
    });

    // Extraer último historial de precios
    const lastPrice = product.priceHistory[0];

    // Estructurar respuesta
    return {
      id: product.id,
      name: product.name,
      barcode: product.barcode ?? "",
      description: product.description ?? "",
      purchasePrice: lastPrice?.purchasePrice
        ? lastPrice.purchasePrice.toNumber() // 👈 Conversión aquí
        : 0,
      salePrice: lastPrice?.salePrice
        ? lastPrice.salePrice.toNumber() // 👈 Conversión aquí
        : 0,
      quantity: totalStock._sum.quantity ?? 0,
      categoryProductId:product.category.id,
      state: product.state,
    };
  } catch (error) {
    console.error("Error al obtener producto:", error);
    throw new Error("No se pudo obtener el producto");
  }
};
