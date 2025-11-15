"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Printer, Calendar } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SaleForTable } from "@/interface";
import { DataPagination } from "@/components";

interface Props {
  sales: SaleForTable[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export const TableHistory = ({ sales,page,totalItems,totalPages,limit }: Props) => {

  
  return (
    <>
      {/* Sales Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ventas Registradas</CardTitle>
          <CardDescription>
            Mostrando {sales.length||0} de {totalItems} ventas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Venta</TableHead>
                  <TableHead>Fecha y Hora</TableHead>
                  <TableHead>Productos</TableHead>
                  <TableHead>Método de Pago</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No se encontraron ventas
                    </TableCell>
                  </TableRow>
                ) : (
                  sales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-mono text-sm">
                        {sale.id}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm">
                              {sale.date.toLocaleDateString()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {sale.date.toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {sale.items.length} productos
                        </Badge>
                      </TableCell>
                      <TableCell>Efectivo</TableCell>
                      <TableCell className="font-semibold">
                        ${sale.total.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Detalle de Venta</DialogTitle>
                                <DialogDescription>
                                  ID: {sale.id}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <span className="text-muted-foreground">
                                      Fecha:
                                    </span>
                                    <div className="font-medium">
                                      {sale.date.toLocaleDateString()}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">
                                      Hora:
                                    </span>
                                    <div className="font-medium">
                                      {sale.date.toLocaleTimeString()}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">
                                      Método de Pago:
                                    </span>
                                    <div className="font-medium">
                                      {sale.paymentMethod}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">
                                      Total de Productos:
                                    </span>
                                    <div className="font-medium">
                                      {sale.items.length}
                                    </div>
                                  </div>
                                </div>

                                <div className="border rounded-md">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Producto</TableHead>
                                        <TableHead className="text-center">
                                          Cantidad
                                        </TableHead>
                                        <TableHead className="text-right">
                                          Precio
                                        </TableHead>
                                        <TableHead className="text-right">
                                          Subtotal
                                        </TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {sale.items.map((item) => (
                                        <TableRow key={item.id}>
                                          <TableCell>
                                            <div className="font-medium">
                                              {item.name}
                                            </div>
                                            <div className="text-xs text-muted-foreground font-mono">
                                              {item.barcode}
                                            </div>
                                          </TableCell>
                                          <TableCell className="text-center">
                                            {item.quantity}
                                          </TableCell>
                                          <TableCell className="text-right">
                                            ${item.price.toFixed(2)}
                                          </TableCell>
                                          <TableCell className="text-right font-medium">
                                            $
                                            {(
                                              item.price * item.quantity
                                            ).toFixed(2)}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>

                                <div className="space-y-2 border-t pt-4">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">
                                      Subtotal:
                                    </span>
                                    <span className="font-medium">
                                      ${sale.subtotal.toFixed(2)}
                                    </span>
                                  </div>
                                  {sale.discount > 0 && (
                                    <div className="flex justify-between text-sm">
                                      <span className="text-muted-foreground">
                                        Descuento:
                                      </span>
                                      <span className="font-medium text-green-600">
                                        -${sale.discount.toFixed(2)}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                                    <span>Total:</span>
                                    <span>${sale.total.toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            disabled
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {sales.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No se encontraron ventas
              </div>
            ) : (
              sales.map((sale) => (
                <Card key={sale.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-sm font-mono">
                          {sale.id}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {sale.date.toLocaleDateString()}{" "}
                          {sale.date.toLocaleTimeString()}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">
                        {sale.items.length} productos
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Método de Pago:
                      </span>
                      <span className="font-medium">{sale.paymentMethod}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Total:
                      </span>
                      <span className="text-lg font-bold">
                        ${sale.total.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 bg-transparent"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalle
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Detalle de Venta</DialogTitle>
                            <DialogDescription>ID: {sale.id}</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Fecha:
                                </span>
                                <span className="font-medium">
                                  {sale.date.toLocaleDateString()}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Hora:
                                </span>
                                <span className="font-medium">
                                  {sale.date.toLocaleTimeString()}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Método de Pago:
                                </span>
                                <span className="font-medium">
                                  {sale.paymentMethod}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <h4 className="font-semibold text-sm">
                                Productos:
                              </h4>
                              {sale.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex justify-between text-sm border-b pb-2"
                                >
                                  <div className="flex-1">
                                    <div className="font-medium">
                                      {item.name}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      {item.quantity} x ${item.price.toFixed(2)}
                                    </div>
                                  </div>
                                  <div className="font-medium">
                                    ${(item.price * item.quantity).toFixed(2)}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-2 border-t pt-4">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                  Subtotal:
                                </span>
                                <span className="font-medium">
                                  ${sale.subtotal.toFixed(2)}
                                </span>
                              </div>
                              {sale.discount > 0 && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">
                                    Descuento:
                                  </span>
                                  <span className="font-medium text-green-600">
                                    -${sale.discount.toFixed(2)}
                                  </span>
                                </div>
                              )}
                              <div className="flex justify-between text-lg font-bold border-t pt-2">
                                <span>Total:</span>
                                <span>${sale.total.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-transparent"
                        // onClick={() => handlePrintReceipt(sale)}
                      >
                        <Printer className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Pagination */}
          {sales.length > 0 && (
            <DataPagination
              currentPage={page}
              totalPages={totalPages}
              limit={limit}
              totalItems={totalItems}
            />
          )}
        </CardContent>
      </Card>

      {/* Print Styles */}
      {/* <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-receipt,
          #print-receipt * {
            visibility: visible;
          }
          #print-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style> */}
    </>
  );
};
