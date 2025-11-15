"use server";

import { auth } from "@/auth.config";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import z from "zod";
import { prismaWithUserAndAudit } from "../../../prisma/middleware/audit";

const userSchema = z.object({
  id: z.uuid().optional().nullable(),
  name: z.string().min(2).max(100),
  email: z.email(),
  password: z
    .string()
    .optional()
    .or(
      z
        .string()
        .min(6, "La contraseña debe tener al menos 6 caracteres")
        .regex(/[A-Z]/, "Debe contener al menos una letra mayúscula")
        .regex(/[0-9]/, "Debe contener al menos un número")
        .regex(
          /[!@#$%^&*(),.?\":{}|<>_\\-]/,
          "Debe contener al menos un carácter especial"
        )
    ),
  role: z.enum(Role),
});

interface FormUser {
  name: string;
  email: string;
  password?: string;
  role: string;
}

export const createOrUpdateUser = async (formUser: FormUser) => {
  try {
    const session = await auth();
    if (!session?.user.id) return { success: false, msg: "No autorizado" };
    // Cliente Prisma extendido con auditoría y userId
    const db = prismaWithUserAndAudit(session.user.id);
    const userParsed = userSchema.parse(formUser);
    if (userParsed.id) {
      await db.user.update({
        where: { id: userParsed.id },
        data: {
          name: userParsed.name,
          email: userParsed.email,
          ...(userParsed.password && {
            password: bcrypt.hashSync(userParsed.password),
          }),
          role: userParsed.role,
        },
      });
      return {
        success: true,
        msg: "Usuario actualizado exitosamente",
      };
    }
    // validar email
    const existingUser = await db.user.findUnique({
      where: { email: userParsed.email },
    });
    if (existingUser) {
      return { success: false, msg: "El email ya está registrado" };
    }
    await db.user.create({
      data: {
        name: userParsed.name,
        email: userParsed.email,
        password: bcrypt.hashSync(userParsed.password ?? ""),
        role: userParsed.role,
      },
    });

    revalidatePath("/app/(admin)/users");

    return {
      success: true,
      msg: "Usuario registrado exitosamente",
    };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      msg: "Error al crear el usuario",
    };
  }
};
