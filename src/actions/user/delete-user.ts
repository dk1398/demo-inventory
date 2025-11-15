"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const deleteUser = async (id: string,state:boolean) => {
  // Lógica para eliminar el usuario con el ID proporcionado
  try {
    await prisma.user.update({
      where: { id },
      data: { state: state },
    });
    revalidatePath("/app/(admin)/users");
    return { succes:true,msg: `Usuario ${state? "Habilitado" : "Desahabilitado"} Exitosamente!!!` };
  } catch (error) {
    console.log(error)
    return { succes:false,msg: "Error al desativar el usuario." };
  }
};