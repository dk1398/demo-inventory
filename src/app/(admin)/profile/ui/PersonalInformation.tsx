"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { User } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { PersonalInformationI } from "@/interface";

interface Props {
  user: PersonalInformationI;
}

export const PersonalInformation = ({ user }: Props) => {

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <User className="h-5 w-5" />
          <CardTitle>Información Personal</CardTitle>
        </div>
        <CardDescription>Actualiza tu información de perfil</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          //   onSubmit={handleProfileSubmit}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="name">Nombre Completo</Label>
            <Input
              id="name"
              value={user.name}
              // onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
              required
              // disabled={isLoadingProfile}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <Input
              id="email"
              type="email"
              value={user.email}
              // onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
              required
              // disabled={isLoadingProfile}
            />
          </div>

          {/* <div className="space-y-2">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              type="tel"
              // value={profileData.phone}
              // onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
              // disabled={isLoadingProfile}
            />
          </div> */}

          <div className="space-y-2">
            <Label htmlFor="role">Rol</Label>
            <Input
              id="role"
                value={user.role}
              disabled
              className="bg-muted"
            />
          </div>

          <Separator />

          <div className="flex gap-2">
            <Button
              type="submit"
              //   disabled={isLoadingProfile}
            >
              {/* {isLoadingProfile ? "Guardando..." : "Guardar Cambios"} */}
              {"Guardar Cambios"}
            </Button>
            <Button
              type="button"
              variant="outline"
              // disabled={isLoadingProfile}
              // onClick={() =>
              //   setProfileData({
              //     name: "Juan Pérez",
              //     email: "juan.perez@example.com",
              //     phone: "+57 300 123 4567",
              //     role: "Administrador",
              //   })
              // }
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
