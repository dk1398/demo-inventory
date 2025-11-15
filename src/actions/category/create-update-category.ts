"use server";

import { auth } from "@/auth.config";
import { revalidatePath } from "next/cache";
import z from "zod";
import { prismaWithUserAndAudit } from "../../../prisma/middleware/audit";

const categorySchema = z.object({
  id: z.uuid().optional().nullable(),
  name: z.string().min(2).max(100),
});

interface FormCategory {
  id?: string;
  name: string;
}

export const createOrUpdateCategory = async (formCategory: FormCategory) => {
  try {
    const session = await auth();
    if (!session?.user.id) return { success: false, msg: "No autorizado" };
    // Cliente Prisma extendido con auditoría y userId
    const db = prismaWithUserAndAudit(session.user.id);
    const categoryParsed = categorySchema.parse(formCategory);
    if (categoryParsed.id) {
      await db.categoryProduct.update({
        where: { id: categoryParsed.id },
        data: {
          name: categoryParsed.name,
        },
      });

      revalidatePath("/app/(admin)/categoryProducts");

      return {
        success: true,
        msg: "Categoria actualizado exitosamente",
      };
    }
    // validar nombre
    const existingCategory = await db.categoryProduct.findFirst({
      where: { name: { equals: categoryParsed.name, mode: "insensitive" } },
    });
    if (existingCategory) {
      return { success: false, msg: "La categoria ya está registrada" };
    }
    await db.categoryProduct.create({
      data: {
        name: categoryParsed.name,
      },
    });

    revalidatePath("/app/(admin)/categoryProducts");

    return {
      success: true,
      msg: "Categoria registrada exitosamente",
    };
  } catch (error) {
    console.log(error)
    return {
      success: false,
      msg: "Error al crear el categoria",
    };
  }
};
