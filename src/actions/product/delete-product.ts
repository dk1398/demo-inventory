"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const deleteProduct = async (id: string,state:boolean) => {
  // Lógica para eliminar el usuario con el ID proporcionado
  try {
    await prisma.product.update({
      where: { id },
      data: { state: state },
    });
    revalidatePath("/app/(admin)/products");
    return { succes:true,msg: `Producto ${state? "Habilitado" : "Desahabilitado"} Exitosamente!!!` };
  } catch (error) {
    console.log(error)
    return { succes:false,msg: "Error al desativar el producto." };
  }
};