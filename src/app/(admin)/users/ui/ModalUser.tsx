"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Lock, Mail, Plus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { createOrUpdateUser, getUserById } from "@/actions";
import { toast } from "sonner";
import { useModalStore } from "@/store";

interface User {
  id?: string;
  name: string;
  email: string;
  password?: string;
  role: string;
}

export const ModalUser = () => {
  const [showPassword, setShowPassword] = useState(false);

  const { idItem, isOpen, onOpen, onClose } = useModalStore();

  const {
    handleSubmit,
    register,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<User>({ defaultValues: { role: "admin" } });

  useEffect(() => {
    const GetItem = async () => {
      if (idItem) {
        const resp = await getUserById(idItem);
        if (!resp) return;
        setValue("id", resp.id);
        setValue("name", resp.name);
        setValue("email", resp.email);
        setValue("role", resp.role);
      }
    };
    GetItem();
  }, [idItem]);

  const onSubmit = async (data: User) => {
    try {
      const { success, msg } = await createOrUpdateUser(data);

      if (!success) {
        toast.error(msg);
        return;
      }

      toast.success(idItem ? "Usuario actualizado" : msg);

      onClose();

      return;
    } catch (error) {
      toast.error("Error al procesar la solicitud");
    }
  };

  const clearForm = () => {
    reset({
      id: undefined,
      name: "",
      email: "",
      role: "admin",
    });
  };

  return (
    <>
      <Button className="w-full sm:w-auto" onClick={onOpen}>
        <Plus className="mr-2 h-4 w-4" />
        <span className="hidden sm:inline">Agregar Usuario</span>
        <span className="sm:hidden">Agregar</span>
      </Button>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            clearForm();
            onClose();
          }
        }}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {idItem ? "Editar Usuario" : "Agregar Nuevo Usuario"}
            </DialogTitle>
            <DialogDescription>
              {idItem
                ? "Modifica la información del usuario."
                : "Completa la información para crear un nuevo usuario en el sistema."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Nombre
                </Label>
                <Input
                  id="name"
                  type="text"
                  className="col-span-3"
                  placeholder="Nombre completo"
                  {...register("name")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <div className="relative col-span-3">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="email"
                    type="email"
                    className="pl-10 border-border text-foreground placeholder:text-muted-foreground focus:ring-ring focus:border-ring"
                    placeholder="usuario@gmail.com"
                    {...register("email")}
                    aria-invalid={!!errors.name}
                    aria-errormessage={errors.name?.message}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Contraseña
                </Label>
                <div className="relative col-span-3">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    className="pl-10 pr-10 border-border text-foreground placeholder:text-muted-foreground focus:ring-ring focus:border-ring"
                    placeholder={
                      idItem ? "Dejar vacío si no desea cambiar" : "*********"
                    }
                    {...register("password", { required: !idItem })}
                    aria-invalid={!!errors.name}
                    aria-errormessage={errors.name?.message}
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

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">
                  Rol
                </Label>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ? field.value : "admin"}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Seleccionar rol" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="seller">Vendedor</SelectItem>
                        <SelectItem value="technique">Tecnico</SelectItem>
                        <SelectItem value="admin">Administrador</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {/* <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Estado
                </Label>
                <Controller
                  name="state"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ? "true" : "false"}
                      onValueChange={(val) => field.onChange(val === "true")}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Activo</SelectItem>
                        <SelectItem value="false">Inactivo</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div> */}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  clearForm();
                  onClose();
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {idItem ? "Guardar Cambios" : "Crear Usuario"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
