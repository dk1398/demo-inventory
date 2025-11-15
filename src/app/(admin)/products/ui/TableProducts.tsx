"use client";

import { Button } from "@/components/ui/button";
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
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2, Package } from "lucide-react";
import { Product } from "@/interface";
import { useModalStore } from "@/store/modal/ModalStore";
import { DataPagination, DebouncedSearchInput, LimitPage } from "@/components";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteProduct } from "@/actions";
import clsx from "clsx";

interface Props {
  products: Product[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  searchDefault?: string;
}

export const TableProducts = ({
  products,
  page,
  limit,
  totalItems,
  totalPages,
  searchDefault = "",
}: Props) => {
  const { onOpen, onChangeItem } = useModalStore();
  const router = useRouter();

  const getStatusBadge = (state: boolean) => {
    switch (state) {
      case true:
        return (
          <Badge
            variant="default"
            className="bg-green-100 text-green-800 hover:bg-green-100"
          >
            Disponible
          </Badge>
        );
      case false:
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800">
            Agotado
          </Badge>
        );
      // case "Bajo Stock":
      //   return (
      //     <Badge variant="outline" className="border-yellow-200 text-yellow-800">
      //       Bajo Stock
      //     </Badge>
      //   )
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "Electrónica":
        return (
          <Badge
            variant="default"
            className="bg-blue-100 text-blue-800 hover:bg-blue-100"
          >
            Electrónica
          </Badge>
        );
      case "Accesorios":
        return (
          <Badge
            variant="outline"
            className="border-purple-200 text-purple-800"
          >
            Accesorios
          </Badge>
        );
      default:
        return <Badge variant="secondary">{category}</Badge>;
    }
  };

  const onEdit = (product: Product) => {
    onChangeItem(product.id);
    onOpen();
  };

  const onDelete = async (id: string, state: boolean) => {
    const { succes, msg } = await deleteProduct(id, state);
    if (succes) {
      toast.success(msg);
      return;
    }
    toast.error(msg);
    return;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Lista de Productos</CardTitle>
        <CardDescription className="text-sm">
          Un listado completo de todos los productos en tu organización.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <DebouncedSearchInput
            defaultValue={searchDefault}
            placeholder="Buscar productos..."
            onSearch={(value) => {
              const params = new URLSearchParams(window.location.search);
              const current = params.get("search") || "";

              if (current === value) return; // evita recargar igual
              if (value) params.set("search", value);
              else params.delete("search");

              params.set("page", "1");

              router.replace(`?${params.toString()}`);
            }}
          />
          <LimitPage limit={limit} />
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead>Código de Barras</TableHead>
                <TableHead>Descripcion</TableHead>
                <TableHead>Precio de Compra</TableHead>
                <TableHead>Precio de Venta</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>{product.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {product.barcode}
                  </TableCell>
                  <TableCell>{getCategoryBadge(product.description)}</TableCell>
                  <TableCell className="font-semibold">
                    ${product.purchasePrice.toFixed(2)}
                  </TableCell>
                  <TableCell className="font-semibold">
                    ${product.salePrice.toFixed(2)}
                  </TableCell>
                  <TableCell>{product.quantity} unidades</TableCell>
                  <TableCell>{getStatusBadge(product.state)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menú</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => onEdit(product)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className={clsx({
                            "text-red-600": product.state,
                            "text-green-600": !product.state,
                          })}
                          onClick={() => onDelete(product.id, !product.state)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {product.state ? "Desahabilitar" : "Habilitar"}{" "}
                          Producto
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4">
          {products.map((product) => (
            <Card key={product.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="h-12 w-12 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                    <Package className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{product.name}</div>
                    <div className="text-xs text-muted-foreground font-mono mt-1">
                      {product.barcode}
                    </div>
                    <div className="flex items-center space-x-2 mt-2">
                      {getCategoryBadge(product.description)}
                      {getStatusBadge(product.state)}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-semibold">
                        ${product.purchasePrice.toFixed(2)}
                      </span>
                      <span className="text-sm font-semibold">
                        ${product.salePrice.toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {product.quantity} unidades
                      </span>
                    </div>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Abrir menú</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => {}}>
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className={clsx({
                        "text-red-600": product.state,
                        "text-green-600": !product.state,
                      })}
                      onClick={() => onDelete(product.id, !product.state)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {product.state ? "Desahabilitar" : "Habilitar"} Producto
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">
              No se encontraron usuarios.
            </p>
          </div>
        )}
        {products.length > 0 && (
          <DataPagination
            currentPage={page}
            totalPages={totalPages}
            limit={limit}
            totalItems={totalItems}
          />
        )}
      </CardContent>
    </Card>
  );
};
