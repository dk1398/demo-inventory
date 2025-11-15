"use server";

import { auth } from "@/auth.config";
import { revalidatePath } from "next/cache";
import z from "zod";
import { prismaWithUserAndAudit } from "../../../prisma/middleware/audit";

const productSchema = z.object({
  id: z.uuid().optional().nullable(),
  name: z.string().min(2).max(100),
  barcode: z.string().min(2).max(100).nullable().optional().or(z.literal("")),
  description: z
    .string()
    .min(2)
    .max(500)
    .nullable()
    .optional()
    .or(z.literal("")),
  categoryProductId: z.uuid(),
  // movementType: z.enum(["IN", "OUT", "ADJUSTMENT"]).default("IN"),
  // el preprocess es para que no importe si viene un string o numero
  purchasePrice: z.preprocess(
    (val) => Number(val),
    z.number().nonnegative()
  ),
  salePrice: z.preprocess(
    (val) => Number(val),
    z.number().nonnegative()
  ),
  quantity: z.preprocess(
    (val) => Number(val),
    z.number().int().nonnegative()
  ),
});

interface FormProduct {
  // Datos de tabla producto
  id?: string;
  name: string;
  barcode?: string;
  description: string;
  categoryProductId: string;
  // movementType: 'IN' | 'OUT' | 'ADJUSTMENT';
  // Datos de otras tablas
  purchasePrice: number;
  salePrice: number;
  quantity: number; // 👈 Stock inicial
}

export const createOrUpdateProduct = async (formProduct: FormProduct) => {
  try {
    // 1️⃣ Verificar sesión del usuario
    const session = await auth();
    if (!session?.user.id) return { success: false, msg: "No autorizado" };
    const userId = session.user.id;
    const db = prismaWithUserAndAudit(userId);

    // 2️⃣ Validar datos del formulario
    const productParsed = productSchema.parse(formProduct);

    // ===================================================
    // 🟢 CASO 1: ACTUALIZACIÓN DE PRODUCTO EXISTENTE
    // ===================================================
    if (productParsed.id) {
      const existingProduct = await db.product.findUnique({
        where: { id: productParsed.id },
        include: {
          priceHistory: true,
          stockMovements: true,
        },
      });

      if (!existingProduct)
        return { success: false, msg: "Producto no encontrado" };

      const idProduct = existingProduct.id;

      // Ejecutar transacción atómica
      await db.$transaction(async (tx) => {
        // ----------------------------------------------
        // 1️⃣ Actualizar datos básicos del producto
        // ----------------------------------------------
        await tx.product.update({
          where: { id: idProduct },
          data: {
            name: productParsed.name,
            barcode: productParsed.barcode,
            description: productParsed.description,
            categoryProductId: productParsed.categoryProductId,
          },
        });

        // ----------------------------------------------
        // 2️⃣ Crear nuevo registro en PriceHistory si cambió el precio
        // ----------------------------------------------
        const lastPrice = existingProduct.priceHistory.at(-1);
        if (
          !lastPrice ||
          lastPrice.purchasePrice.toNumber() !==
            productParsed.purchasePrice ||
          lastPrice.salePrice.toNumber() !== productParsed.salePrice
        ) {
          await tx.priceHistory.create({
            data: {
              productId: idProduct,
              userId,
              purchasePrice: productParsed.purchasePrice,
              salePrice: productParsed.salePrice,
            },
          });
        }

        // ----------------------------------------------
        // 3️⃣ Calcular diferencia de stock
        // ----------------------------------------------
        const totalStock = existingProduct.stockMovements.reduce((acc, m) => {
          if (m.movementType === "IN") return acc + m.quantity;
          if (m.movementType === "OUT") return acc - m.quantity;
          if (m.movementType === "ADJUSTMENT") return acc + m.quantity; // ya se guarda positivo o negativo
          return acc;
        }, 0);

        const stockDifference = productParsed.quantity - totalStock;

        // ----------------------------------------------
        // 4️⃣ Si hay diferencia, crear un movimiento tipo "ADJUSTMENT"
        // 🔹 Cambiado para inicializar remainingQuantity si es un aumento de stock
        // ----------------------------------------------
        if (stockDifference !== 0) {
          const isIncrease = stockDifference > 0;

          await tx.stockMovement.create({
            data: {
              productId: idProduct,
              userId,
              movementType: "IN",
              // movementType: "ADJUSTMENT",
              quantity: Math.abs(stockDifference), // cantidad absoluta
              remainingQuantity: isIncrease ? Math.abs(stockDifference) : 0, // ✅ inicializamos si es incremento
              purchasePrice: productParsed.purchasePrice,
              unitPrice: productParsed.salePrice,
              reference: `Nuevo ingreso de stock`,
              // reference: `Ajuste manual de stock (${isIncrease ? "incremento" : "reducción"})`,
            },
          });
        }
      });

      revalidatePath("/app/(admin)/products");
      return { success: true, msg: "Producto actualizado exitosamente" };
    }

    // ===================================================
    // 🟢 CASO 2: CREACIÓN DE NUEVO PRODUCTO
    // ===================================================
    const existingProduct = await db.product.findFirst({
      where: {
        OR: [
          { name: { equals: productParsed.name, mode: "insensitive" } },
          { barcode: productParsed.barcode || undefined },
        ],
      },
    });
    if (existingProduct)
      return { success: false, msg: "El producto ya está registrado" };

    await db.$transaction(async (tx) => {
      // ----------------------------------------------
      // 1️⃣ Crear producto
      // ----------------------------------------------
      const newProduct = await tx.product.create({
        data: {
          name: productParsed.name,
          barcode: productParsed.barcode,
          description: productParsed.description,
          categoryProductId: productParsed.categoryProductId,
        },
      });

      // ----------------------------------------------
      // 2️⃣ Crear historial de precios inicial
      // ----------------------------------------------
      await tx.priceHistory.create({
        data: {
          productId: newProduct.id,
          userId,
          purchasePrice: productParsed.purchasePrice,
          salePrice: productParsed.salePrice,
        },
      });

      // ----------------------------------------------
      // 3️⃣ Crear movimiento de stock inicial
      // 🔹 Cambiado para inicializar remainingQuantity igual a quantity
      // ----------------------------------------------
      await tx.stockMovement.create({
        data: {
          productId: newProduct.id,
          userId,
          movementType: "IN", // stock inicial = entrada
          quantity: productParsed.quantity,
          remainingQuantity: productParsed.quantity, // ✅ inicializamos correctamente
          purchasePrice: productParsed.purchasePrice,
          unitPrice: productParsed.salePrice,
          reference: `Stock inicial del producto ${newProduct.name}`,
          state: true,
        },
      });
    });

    revalidatePath("/app/(admin)/products");
    return { success: true, msg: "Producto registrado exitosamente" };
  } catch (error) {
    console.error("❌ Error en createOrUpdateProduct:", error);
    return { success: false, msg: "Error al registrar o actualizar el producto" };
  }
};
