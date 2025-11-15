"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCartStore, useSaleNoteModalStore } from "@/store";
import { Printer } from "lucide-react";

export const SaleNote = () => {
  // 👇 obtenemos los valores globales del store
  const {
    cart,
    clearCart,
    clearSaleInfo,
    discountType,
    discountValue,
    getTotal,
    getSubtotal,
    getDiscountAmount,
    saleId,
    saleDate,
    clearAll
  } = useCartStore();

  const { isOpen, onOpenChange, onClose } = useSaleNoteModalStore();

  // Subtotal calculado directamente del store
  const subtotal = getSubtotal();

  // Calcular total con descuento global
  const total = getTotal(discountType, discountValue);

  const handlePrintReceipt = () => {
    window.print();
    // clearCart(); // limpiar carrito tras registrar venta
    // clearSaleInfo(); // limpiar info de venta tras cerrar nota
    clearAll(); // limpiar todo el store
    onClose();
  };

  const handleCloseReceipt = () => {
    // clearCart(); // limpiar carrito tras registrar venta
    // clearSaleInfo(); // limpiar info de venta tras cerrar nota
    clearAll(); // limpiar todo el store
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Venta Completada</DialogTitle>
          <DialogDescription>
            Recibo de venta generado exitosamente
          </DialogDescription>
        </DialogHeader>

        <div id="receipt" className="space-y-4">
          <div className="text-center space-y-1 border-b pb-4">
            <h2 className="text-xl font-bold">GADGET ZONE</h2>
            <p className="text-sm text-muted-foreground">
              Calle Principal Avenida La Paz calle La Madrid
            </p>
            <p className="text-sm text-muted-foreground">Cel: (+591) 73484141</p>
            <p className="text-xs text-muted-foreground font-mono mt-2">
              Ticket:
              {saleId}
            </p>
            {saleDate && (
              <p className="text-xs text-muted-foreground">
                {new Date(saleDate).toLocaleDateString()}{" "}
                {new Date(saleDate).toLocaleTimeString()}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Producto</TableHead>
                  <TableHead className="text-xs text-center">Cant.</TableHead>
                  <TableHead className="text-xs text-right">Precio</TableHead>
                  <TableHead className="text-xs text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cart.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-xs py-2">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        {item.barcode}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-center py-2">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-xs text-right py-2">
                      ${item.salePrice.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-xs text-right py-2 font-medium">
                      ${(item.salePrice * item.quantity).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-2 border-t pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="font-medium">${subtotal.toFixed(2)}</span>
            </div>
            {discountValue > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Descuento:</span>
                <span className="font-medium text-green-600">
                  -${getDiscountAmount(discountType, discountValue).toFixed(2)}
                </span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground border-t pt-4">
            <p>Gracias por su compra</p>
            <p className="mt-1">¡Vuelva pronto!</p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={handlePrintReceipt} className="flex-1" size="lg">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            <Button
              onClick={handleCloseReceipt}
              variant="outline"
              className="flex-1 bg-transparent"
              size="lg"
            >
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
