"use server";

import { signIn } from "@/auth.config";

export async function authenticate(
  prevState: { success: boolean; msg: string } | undefined,
  formData: FormData
): Promise<{ success: boolean; msg: string }> {
  try {
    const result = await signIn("credentials", {
      redirect: false, // 👈 evita el redirect automático
      ...Object.fromEntries(formData),
    });

    if (result?.error) {
      return { success: false, msg: "Usuario o Contraseña Incorrecta!!!" };
    }

    // ✅ Sesión establecida correctamente
    return { success: true, msg: "Ingresando" };
  } catch (error) {
    console.log(error)
    return { success: false, msg: "Error interno al iniciar sesión" };
  }
}