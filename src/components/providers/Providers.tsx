"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "../ui/sonner";

interface Props {
  children: React.ReactNode;
}

export const Providers = ({ children }: Props) => {
  return (
    <SessionProvider>
      {children}
      <Toaster position="top-right" />
    </SessionProvider>
  );
};
