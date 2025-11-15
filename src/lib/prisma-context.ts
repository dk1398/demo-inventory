// import prisma from './prisma'

// export const prismaWithUser = (userId: string | null) => {
//   return prisma.$extends({
//     model: {
//       $allModels: {
//         async $allOperations({
//           model,
//           operation,
//           args,
//           query,
//         }: {
//           model: string | null
//           operation: 'findUnique' | 'findMany' | 'create' | 'update' | 'delete' | 'upsert' | 'deleteMany' | 'updateMany' | 'findFirst' | 'findFirstOrThrow' | 'findUniqueOrThrow' | 'findManyAndReturn' | 'createMany' | 'createManyAndReturn'
//           args: any
//           query: (args: any) => Promise<any>
//         }) {
//           // Guardamos el userId temporal
//           const client = prisma as any
//           client._currentUserId = userId

//           // Ejecutamos la operación original
//           return query(args)
//         },
//       },
//     },
//   })
// }

import { PrismaClient } from "@prisma/client";
import prisma from "./prisma";

export const prismaWithUser = (userId: string | null) => {
  return prisma.$extends({
    model: {
      $allModels: {
        async $allOperations<
          TModel extends keyof PrismaClient, // cualquier modelo de Prisma
          TArgs = unknown,
          TResult = unknown
        >(params: {
          model: TModel;
          operation: keyof PrismaClient[TModel];
          args: TArgs;
          query: (args: TArgs) => Promise<TResult>;
        }): Promise<TResult> {
          const { args, query } = params;

          // Guardamos temporalmente el userId (para auditoría)
          (prisma as PrismaClient & { _currentUserId?: string | null })._currentUserId = userId;

          // Ejecutamos la operación original
          return query(args);
        },
      },
    },
  });
};