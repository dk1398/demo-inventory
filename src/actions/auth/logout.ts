"use server";

import { signOut } from "@/auth.config";

export async function logout() {
  await signOut({ redirect: false });
  // Retornamos un valor para manejar en el cliente
  return { ok: true };
}
