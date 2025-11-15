// import NextAuth, { DefaultSession } from "next-auth";

// // Tu tipo User basado en Prisma
// declare module "next-auth" {
//   interface User {
//     id: string;
//     name: string | null;
//     email: string;
//     role: string;
//     image?: string | null;
//   }

//   interface Session extends DefaultSession {
//     user: User;
//   }
// }

// declare module "next-auth/jwt" {
//   interface JWT {
//     data: {
//       id: string;
//       name: string | null;
//       email: string;
//       role: string;
//       image?: string | null;
//     };
//   }
// }


import NextAuth, { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      emailVerified?: boolean;
      role: string;
      image?: string;
    } & DefaultSession['user'];
  }
}