import prisma from "@/lib/prisma";

export const prismaWithUserAndAudit = (userId: string) => {
  return prisma.$extends({
    query: {
      $allOperations: async ({ model, operation, args, query }) => {
        // Guardamos userId temporal
        const client = prisma as any;
        client._currentUserId = userId;

        let oldValues = null;

        // Antes de update/delete, podemos obtener los valores antiguos
        if (['update', 'delete'].includes(operation) && args?.where) {
          oldValues = await query(args);
        }

        // Ejecutamos la operación original
        const result = await query(args);

        // Registrar en audit log
        if (['create', 'update', 'delete'].includes(operation) && userId) {
          const newValues = args?.data ?? null;
          await prisma.auditLog.create({
            data: {
              tableName: model ?? 'Unknown',
              action: operation.toUpperCase(),
              userId,
              newValues,
              oldValues,
            },
          });
        }

        return result;
      },
    },
  });
};
