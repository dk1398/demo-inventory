"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const deleteCategory = async (id: string,state:boolean) => {
  try {
    await prisma.categoryProduct.update({
      where: { id },
      data: { state: state },
    });
    revalidatePath("/app/(admin)/categoryProducts");
    return { succes:true,msg: `Categpria ${state? "Habilitada" : "Desahabilitada"} Exitosamente!!!` };
  } catch (error) {
    console.log(error)
    return { succes:false,msg: "Error al desativar el categoria." };
  }
};