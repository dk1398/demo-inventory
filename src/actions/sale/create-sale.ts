"use server";

import { auth } from "@/auth.config";
import { revalidatePath } from "next/cache";
import { prismaWithUserAndAudit } from "../../../prisma/middleware/audit";
import { Decimal } from "@prisma/client/runtime/library";

interface SaleProduct {
  productId: string;
  quantity: number;
  unitPrice: number;
}

interface CreateSaleProps {
  customerName?: string;
  discountType?: "percent" | "amount";
  discountValue?: number;
  products: SaleProduct[];
}

export const createSale = async (data: CreateSaleProps) => {
  try {
    // 1️⃣ Verificar sesión
    const session = await auth();
    if (!session?.user.id) return { success: false, msg: "No autorizado" };

    const userId = session.user.id;
    const db = prismaWithUserAndAudit(userId);

    // 2️⃣ Validar datos mínimos
    if (!data.products || data.products.length === 0) {
      return { success: false, msg: "Debe incluir al menos un producto" };
    }

    // 3️⃣ Ejecutar dentro de transacción
    const sale = await db.$transaction(async (tx) => {
      let subtotal = new Decimal(0);

      // 3.1️⃣ Crear venta principal
      const sale = await tx.sale.create({
        data: {
          userId,
          customerName: data.customerName || "Cliente",
          discountType: data.discountType || null,
          discountValue: data.discountValue || null,
          subtotal: 0,
          total: 0,
        },
      });

      // 3.2️⃣ Procesar cada producto vendido
      for (const item of data.products) {
        let remainingToSell = item.quantity;
        let totalDetail = new Decimal(0);

        // Buscar stock disponible (FIFO)
        const availableStock = await tx.stockMovement.findMany({
          where: {
            productId: item.productId,
            movementType: "IN",
            remainingQuantity: { gt: 0 },
          },
          orderBy: { createdAt: "asc" },
        });
        
        for (const stockEntry of availableStock) {
          if (remainingToSell <= 0) break;
          
          // 🔹 Calcular la cantidad a deducir considerando que remainingQuantity
          // puede ser null si no fue inicializado. Si es null, usamos el quantity original
          const remainingInStock =
            stockEntry.remainingQuantity ?? stockEntry.quantity;
          const quantityToDeduct = Math.min(remainingToSell, remainingInStock);

          // Crear salida
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              userId,
              movementType: "OUT",
              quantity: quantityToDeduct,
              purchasePrice: stockEntry.purchasePrice, // costo real FIFO
              unitPrice: item.unitPrice, // precio de venta actual
              reference: `Venta ${sale.id}`,
              state: true,
            },
          });

          // Actualizar remainingQuantity en la entrada original
          await tx.stockMovement.update({
            where: { id: stockEntry.id },
            data: {
              // 🔹 Se asegura que remainingQuantity nunca sea null y se actualiza correctamente
              remainingQuantity: remainingInStock - quantityToDeduct,
            },
          });

          // Calcular subtotal parcial de este lote
          totalDetail = totalDetail.add(
            new Decimal(quantityToDeduct).mul(new Decimal(item.unitPrice))
          );

          remainingToSell -= quantityToDeduct;
        }

        if (remainingToSell > 0) {
          throw new Error(
            `Stock insuficiente para el producto ${item.productId}`
          );
        }

        subtotal = subtotal.add(totalDetail);

        // Crear detalle de venta
        await tx.saleDetail.create({
          data: {
            saleId: sale.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: totalDetail,
          },
        });
      }

      // 3.3️⃣ Calcular descuento y total
      let total = subtotal;
      if (data.discountType && data.discountValue) {
        if (data.discountType === "percent") {
          total = subtotal.sub(subtotal.mul(data.discountValue).div(100));
        } else {
          total = subtotal.sub(data.discountValue);
        }
      }

      // 3.4️⃣ Actualizar montos finales en venta
      await tx.sale.update({
        where: { id: sale.id },
        data: { subtotal, total },
      });
      return sale;
    });

    revalidatePath("/app/(admin)/sales");
    return { success: true, msg: "Venta registrada exitosamente", saleId:sale.id, saleDate:sale.createdAt };
  } catch (error) {
    console.error("❌ Error al registrar venta:", error);
    return { success: false, msg: "Error al registrar venta" };
  }
};
