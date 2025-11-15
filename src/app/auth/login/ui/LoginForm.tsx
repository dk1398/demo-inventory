"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardLogo } from "./DashboardLogo";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { authenticate } from "@/actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [state, dispatch] = useActionState(authenticate, undefined);

  const router = useRouter();

  useEffect(() => {
    if (state) {
      if (state.success) {
        toast.success(state.msg);
        // Damos un pequeño delay para mostrar el toast
        setTimeout(() => router.replace("/"), 800);
      } else {
        toast.error(state.msg);
      }
    }
  }, [state, router]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            {/* <DashboardLogo /> */}
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Bienvenido de vuelta</h2>
          <p className="text-muted-foreground">Ingresa tus credenciales para acceder al dashboard</p>
        </div>

        <Card className="border-border bg-card shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-card-foreground">
              Iniciar Sesión
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              Accede a tu cuenta empresarial
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={dispatch} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-card-foreground">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="tu@empresa.com"
                    // value={email}
                    required
                    className="pl-10 bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring focus:border-ring"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-card-foreground">
                  Contraseña
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    // value={password}
                    required
                    className="pl-10 pr-10 bg-input border-border text-foreground placeholder:text-muted-foreground focus:ring-ring focus:border-ring"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5"
              >
                Ingresar
              </Button>
            </form>

            {/* <div className="mt-6 text-center">
              <a
                href="#"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div> */}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
