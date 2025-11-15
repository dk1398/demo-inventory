"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useModalStore } from "@/store";
import { Controller, useForm } from "react-hook-form";
import { useEffect } from "react";
import { createOrUpdateCategory, getCategoryById } from "@/actions";
import { toast } from "sonner";

interface Category {
  id?: string;
  name: string;
}

export const ModalCategoryProduct = () => {
  const { idItem, isOpen, onOpen, onClose, resetModal } = useModalStore();

  const {
    handleSubmit,
    register,
    // control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<Category>();

  useEffect(() => {
    const GetItem = async () => {
      if (idItem) {
        const resp = await getCategoryById(idItem);
        if (!resp) return;
        setValue("id", resp.id);
        setValue("name", resp.name);
      } else {
        // 👇 Limpia el formulario cuando no hay idItem
        clearForm();
      }
    };

    GetItem();
  }, [idItem, reset, setValue]);

  const onSubmit = async (data: Category) => {
    try {
      const { success, msg } = await createOrUpdateCategory(data);

      if (!success) {
        toast.error(msg);
        resetModal();
        return;
      }

      toast.success(idItem ? "Categoria actualizada" : msg);
      resetModal();
      onClose();

      return;
    } catch (error) {
      toast.error("Error al procesar la solicitud");
      resetModal();
    }
  };

  const clearForm = () => {
    reset({
      name: "",
    });
  };

  return (
    <>
      <Button className="w-full sm:w-auto" onClick={onOpen}>
        <Plus className="mr-2 h-4 w-4" />
        <span className="hidden sm:inline">Agregar Categoria</span>
        <span className="sm:hidden">Agregar</span>
      </Button>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            resetModal();
            clearForm();
            onClose();
          }
        }}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {idItem ? "Editar Categoria" : "Agregar Nueva Categoria"}
            </DialogTitle>
            <DialogDescription>
              {idItem
                ? "Modifica la información de la categoria."
                : "Completa la información para crear una nueva categoria en el sistema."}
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
                  placeholder="Nombre de la categoria"
                  {...register("name")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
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
                {idItem ? "Guardar Cambios" : "Crear Categoria"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
