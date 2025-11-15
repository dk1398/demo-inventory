"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useEffect, useState } from "react";
import { createOrUpdateTechService, getTechnicalServiceById } from "@/actions";
import { toast } from "sonner";

interface TechService {
  id: string;
  customerName: string;
  description: string;
  status: "pending" | "in_progress" | "completed";
  serviceCost: number;
}
export const ModalTechnicalService = () => {
  const [loading, setLoading] = useState(false);

  const { idItem, isOpen, onOpen, onClose, resetModal } = useModalStore();

  const {
    handleSubmit,
    register,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TechService>({ defaultValues: { status: "pending" } });

  useEffect(() => {
    const GetItem = async () => {
      if (idItem) {
        const resp = await getTechnicalServiceById(idItem);
        if (!resp) return;
        setValue("id", resp.id);
        setValue("customerName", resp.customerName);
        setValue("description", resp.description);
        setValue("status", resp.status);
        setValue(
          "serviceCost",
          resp.serviceCost ? Number(resp.serviceCost) : 0
        );
      } else {
        // 👇 Limpia el formulario cuando no hay idItem
        reset({
          id: undefined,
          customerName: "",
          description: "",
          status: "pending",
          serviceCost: undefined,
        });
      }
    };

    GetItem();
  }, [idItem, reset, setValue]);

  const onSubmit = async (data: TechService) => {
    setLoading(true);
    try {
      const { success, msg } = await createOrUpdateTechService(data);

      if (!success) {
        toast.error(msg);
        return;
      }

      toast.success(idItem ? "Servicio actualizado" : "Servicio registrado");
      clearForm();
      onClose();

      return;
    } catch (error) {
      toast.error("Error al procesar la solicitud");
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    reset({
      id: undefined,
      customerName: "",
      description: "",
      status: "pending",
      serviceCost: undefined,
    });
  };

  return (
    <>
      <Button className="w-full sm:w-auto" onClick={onOpen}>
        <Plus className="mr-2 h-4 w-4" />
        <span className="hidden sm:inline">Registrar Servicio Tecnico</span>
        <span className="sm:hidden">Registrar</span>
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {idItem ? "Editar Servicio" : "Registrar Nuevo Servicio"}
            </DialogTitle>
            <DialogDescription>
              {idItem
                ? "Modifica la información del servicio técnico."
                : "Completa la información del servicio técnico a realizar."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="clientName" className="text-right">
                  Cliente
                </Label>
                <Input
                  id="customerName"
                  type="text"
                  className="col-span-3"
                  placeholder="Nombre del cliente"
                  {...register("customerName")}
                  aria-invalid={!!errors.customerName}
                  aria-errormessage={errors.customerName?.message}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Descripción
                </Label>
                <Textarea
                  id="description"
                  className="col-span-3"
                  placeholder="Describe el problema o servicio a realizar..."
                  rows={4}
                  {...register("description")}
                  aria-invalid={!!errors.description}
                  aria-errormessage={errors.description?.message}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Estado
                </Label>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ? field.value : "pending"}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pendiente</SelectItem>
                        <SelectItem value="in_progress">En Proceso</SelectItem>
                        <SelectItem value="completed">Completado</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="cost" className="text-right">
                  Costo
                </Label>
                <div className="col-span-3 relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="serviceCost"
                    type="number"
                    step="0.01"
                    min="0"
                    className="pl-7"
                    placeholder="0.00"
                    {...register("serviceCost", { valueAsNumber: true })}
                    aria-invalid={!!errors.serviceCost}
                    aria-errormessage={errors.serviceCost?.message}
                    required
                  />
                </div>
              </div>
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
              <Button type="submit" disabled={loading}>
                {idItem ? "Guardar Cambios" : "Registrar Servicio"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
