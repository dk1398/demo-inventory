"use client";

import { useCartStore, useSaleNoteModalStore } from "@/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { DollarSign, Percent } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { createSale } from "@/actions";
import { toast } from "sonner";

interface CreateSaleResponse {
  success: boolean;
  msg: string;
  saleId: string;
  saleDate: Date;
}

export const SaleSummary = () => {
  // dentro de tu componente SaleSummary
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 👇 obtenemos los valores globales del store
  const {
    cart,
    discountType,
    discountValue,
    setDiscount,
    getTotal,
    getSubtotal,
    setSaleInfo,
  } = useCartStore();

  const { onOpen } = useSaleNoteModalStore();

  const [isPending, startTransition] = useTransition();

  // Subtotal calculado directamente del store
  const subtotal = getSubtotal();

  // Calcular total con descuento global
  const total = getTotal(discountType, discountValue);

  // Handler para cambiar el tipo de descuento
  const toggleDiscountType = () => {
    setDiscount(
      discountType === "percent" ? "amount" : "percent",
      discountValue
    );
  };

  // Handler para cambiar el valor del descuento
  const handleDiscountValueChange = (value: string) => {
    const parsed = parseFloat(value) || 0;
    setDiscount(discountType, parsed);
  };

  // Calcular el monto del descuento
  const discount =
    discountType === "percent"
      ? (subtotal * (discountValue || 0)) / 100
      : discountValue || 0;

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;

    startTransition(async () => {
      try {
        // 🔹 Adaptamos el carrito al formato del action
        const products = cart.map((item) => ({
          productId: item.id, // el id de tu producto
          quantity: item.quantity, // cantidad comprada
          unitPrice: item.salePrice, // precio unitario
        }));

        const response = (await createSale({
          customerName: "Cliente Mostrador",
          discountType: discountType === "percent" ? "percent" : "amount",
          discountValue: discountValue || 0,
          products,
        })) as CreateSaleResponse;

        if (response.success) {
          setSaleInfo(response.saleId, response.saleDate);
          toast.success(response.msg);
          onOpen(); // abrir modal de nota de venta
        } else {
          toast.error(response.msg);
        }
      } catch (error) {
        toast.error("Error al registrar la venta");
      }
    });
  };

  return (
    <div className="md:col-span-1">
      <Card className="sticky top-4">
        <CardHeader>
          <CardTitle>Resumen de Venta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="font-medium">
                ${mounted ? `$${subtotal.toFixed(2)}` : "—"}
              </span>
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="discount">Descuento (Opcional)</Label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  {discountType === "percent" ? (
                    <Percent className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  ) : (
                    <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  )}
                  <Input
                    id="discount"
                    type="number"
                    step="0.01"
                    value={discountValue}
                    onChange={(e) => handleDiscountValueChange(e.target.value)}
                    className="pl-8"
                    placeholder="0"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleDiscountType}
                >
                  {discountType === "percent" ? (
                    <Percent className="h-4 w-4" />
                  ) : (
                    <DollarSign className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {discountType === "percent"
                  ? "Descuento en porcentaje"
                  : "Descuento en monto fijo"}
              </p>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Descuento:</span>
                <span className="font-medium text-green-600">
                  -${mounted ? `$${discount.toFixed(2)}` : "—"}
                </span>
              </div>
            )}

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span>${mounted ? `$${total.toFixed(2)}` : "—"}</span>
            </div>
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={handleCompleteSale}
            disabled={cart.length === 0}
          >
            Completar Venta
          </Button>

          {cart.length > 0 && (
            <div className="pt-2">
              <Badge variant="secondary" className="w-full justify-center">
                {cart.length} {cart.length === 1 ? "producto" : "productos"} en
                el carrito
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
