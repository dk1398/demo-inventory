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
import { Plus, Barcode, ChevronsUpDown, Check } from "lucide-react";
import { useModalStore } from "@/store";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createOrUpdateProduct,
  getAllCategories,
  getProductById,
} from "@/actions";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Category } from "@/interface";
import { Textarea } from "@/components/ui/textarea";

interface Product {
  // Datos de tabla producto
  id?: string;
  name: string;
  barcode?: string;
  description: string;
  categoryProductId: string;
  // movementType: 'IN'|'OUT'|'ADJUSTMENT';
  // Datos de otras tablas
  purchasePrice: number;
  salePrice: number;
  quantity: number; // 👈 Stock inicial
}

export const ModalProduct = () => {
  const { idItem, isOpen, onOpen, onClose, resetModal } = useModalStore();

  const [categories, setCategories] = useState<Category[]>();

  useEffect(() => {
    const fetchCategories = async () => {
      const categories = await getAllCategories();
      setCategories(categories);
    };
    fetchCategories();
  }, []);

  const {
    handleSubmit,
    register,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<Product>();
  // } = useForm<Product>({ defaultValues: { movementType: 'IN' } });

  const [openCombobox, setOpenCombobox] = useState(false);

  useEffect(() => {
    const GetItem = async () => {
      if (idItem) {
        const resp = await getProductById(idItem);
        if (!resp) return;
        setValue("id", resp.id);
        setValue("name", resp.name);
        setValue("barcode", resp.name);
        setValue("description", resp.name);
        setValue("categoryProductId", resp.categoryProductId);
        setValue("purchasePrice", resp.purchasePrice);
        setValue("salePrice", resp.salePrice);
        setValue("quantity", resp.quantity);
      } else {
        // 👇 Limpia el formulario cuando no hay idItem
        clearForm();
      }
    };

    GetItem();
  }, [idItem, reset, setValue]);

  const onSubmit = async (data: Product) => {
    try {
      const { success, msg } = await createOrUpdateProduct(data);
      if (!success) {
        toast.error(msg);
        resetModal();
        return;
      }
      clearForm();
      toast.success(idItem ? "Producto actualizado" : msg);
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
    id: undefined,
    name: "",
    barcode: "",
    description: "",
    categoryProductId: "",
    purchasePrice: undefined,
    salePrice: undefined,
    quantity: undefined,
    // movementType: 'IN',
  });
};


  return (
    <>
      <Button className="w-full sm:w-auto" onClick={onOpen}>
        <Plus className="mr-2 h-4 w-4" />
        <span className="hidden sm:inline">Agregar Producto</span>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {idItem ? "Editar Producto" : "Agregar Nuevo Producto"}
            </DialogTitle>
            <DialogDescription>
              {idItem
                ? "Modifica la información del producto."
                : "Completa la información para crear un nuevo producto en el sistema."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleSubmit(onSubmit)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
          >
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="barcode" className="text-right">
                  Código
                </Label>
                <div className="col-span-3 relative">
                  <Barcode className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="barcode"
                    type="text"
                    className="pl-8"
                    placeholder="Escanea o escribe el código"
                    {...register("barcode")}
                    aria-invalid={!!errors.name}
                    aria-errormessage={errors.name?.message}
                    autoFocus
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Nombre
                </Label>
                <Input
                  id="name"
                  type="text"
                  className="col-span-3"
                  placeholder="Nombre del producto"
                  {...register("name")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Descripcion
                </Label>
                <Textarea
                  id="description"
                  className="col-span-3"
                  placeholder="Descripcion del producto"
                  {...register("description")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Categoría
                </Label>
                <Controller
                  name="categoryProductId"
                  control={control}
                  render={({ field }) => (
                    <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openCombobox}
                          className="col-span-3 justify-between bg-transparent"
                          type="button"
                        >
                          {field.value
                            ? categories?.find((cat) => cat.id === field.value)
                                ?.name
                            : "Seleccionar categoría"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0">
                        <Command>
                          <CommandInput placeholder="Buscar categoría..." />
                          <CommandList>
                            <CommandEmpty>
                              No se encontró la categoría.
                            </CommandEmpty>
                            <CommandGroup>
                              {categories?.map((category) => (
                                <CommandItem
                                  key={category.id}
                                  value={category.name}
                                  onSelect={() => {
                                    field.onChange(category.id);
                                    setOpenCombobox(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      field.value === category.id
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                  {category.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  )}
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="purchasePrice" className="text-left">
                  Precio de compra
                </Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  className="col-span-3"
                  placeholder="0.00"
                  step="0.01"
                  {...register("purchasePrice")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="salePrice" className="text-right">
                  Precio de venta
                </Label>
                <Input
                  id="salePrice"
                  type="number"
                  className="col-span-3"
                  placeholder="0.00"
                  step="0.01"
                  {...register("salePrice")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="stock" className="text-right">
                  Stock
                </Label>
                <Input
                  id="stock"
                  type="number"
                  className="col-span-3"
                  placeholder="0"
                  {...register("quantity")}
                  aria-invalid={!!errors.name}
                  aria-errormessage={errors.name?.message}
                  required
                />
              </div>
              {/* <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-left">
                  Tipo de movimiento
                </Label>
                <Controller
                  name="movementType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value?'OUT':'IN'}
                      onValueChange={(val) => field.onChange(val === "true")}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IN">Entrada</SelectItem>
                        <SelectItem value="OUT">Salida</SelectItem>
                        <SelectItem value="ADJUSTMENT">Ajuste</SelectItem>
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
                {idItem ? "Guardar Cambios" : "Crear Producto"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
