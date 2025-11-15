"use server";

import { auth } from "@/auth.config";
import { revalidatePath } from "next/cache";
import z from "zod";
import { prismaWithUserAndAudit } from "../../../prisma/middleware/audit";
import { ServiceStatus } from "@prisma/client";

const techServiceSchema = z.object({
  id: z.uuid().optional().nullable(),
  customerName: z.string().min(2).max(100),
  description: z.string().min(2).max(100),
  status: z.string().min(2).max(20),
  serviceCost: z.preprocess((val) => Number(val), z.number().nonnegative()),
});

interface FormTechService {
  id?: string;
  customerName: string;
  description: string;
  status: string;
  serviceCost: number;
}

export const createOrUpdateTechService = async (formTechService: FormTechService) => {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return { success: false, msg: "No autorizado" };

    const db = prismaWithUserAndAudit(session.user.id);
    const techServiceParsed = techServiceSchema.parse(formTechService);

    // --- Si existe ID, actualiza ---
    if (techServiceParsed.id) {
      await db.techService.update({
        where: { id: techServiceParsed.id },
        data: {
          customerName: techServiceParsed.customerName,
          description: techServiceParsed.description,
          status: techServiceParsed.status as ServiceStatus, // ServiceStatus enum
          serviceCost: techServiceParsed.serviceCost ?? 0,
        },
      });

      revalidatePath("/app/(admin)/technicalService");

      return {
        success: true,
        msg: "Servicio técnico actualizado exitosamente",
      };
    }

    // --- Crear nuevo registro ---
    await db.techService.create({
      data: {
        customerName: techServiceParsed.customerName,
        description: techServiceParsed.description,
        status: techServiceParsed.status as ServiceStatus, // Enum ServiceStatus
        serviceCost: techServiceParsed.serviceCost ?? 0,
        userId: session.user.id,
      },
    });

    revalidatePath("/app/(admin)/technicalService");

    return {
      success: true,
      msg: "Servicio técnico registrado exitosamente",
    };
  } catch (error) {
    console.log(error)
    return {
      success: false,
      msg: "Error al registrar o actualizar el servicio técnico",
    };
  }
};