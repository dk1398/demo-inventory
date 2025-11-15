import { auth } from "@/auth.config";
import { redirect } from "next/navigation";

export default async function HomePage() {

  const session = await auth();

  // Si no hay sesión, enviamos al login
  if (!session?.user) {
    redirect("/auth/login");
  }

  // Si hay usuario, redirigimos según su rol
  switch (session.user.role) {
    case "admin":
      redirect("/users");
      break;
    case "technique":
      redirect("/technicalService");
      break;
    default:
      redirect("/products");
      break;
  }

  // Esto nunca se muestra porque siempre hay un redirect
  return null;
}