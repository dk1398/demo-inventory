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
import { MoreHorizontal, Edit, Trash2, FolderTree } from "lucide-react";
import { Category } from "@/interface";
import { useModalStore } from "@/store/modal/ModalStore";
import { DataPagination, DebouncedSearchInput, LimitPage } from "@/components";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteCategory } from "@/actions";
import clsx from "clsx";

interface Props {
  categories: Category[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  searchDefault?: string;
}

export const TableCategories = ({
  categories,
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
            Activo
          </Badge>
        );
      case false:
        return (
          <Badge variant="secondary" className="bg-gray-100 text-gray-800">
            Inactivo
          </Badge>
        );
      default:
        return <Badge variant="secondary">{state}</Badge>;
    }
  };

  const onEdit = (category: Category) => {
    onChangeItem(category.id);
    onOpen();
  };

  const onDelete = async (id: string, state: boolean) => {
    const { succes, msg } = await deleteCategory(id, state);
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
        <CardTitle className="text-lg sm:text-xl">
          Lista de Categorias
        </CardTitle>
        <CardDescription className="text-sm">
          Un listado completo de todas las categorias en tu organización.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <DebouncedSearchInput
            defaultValue={searchDefault}
            placeholder="Buscar categorías..."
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

        {/* Tabla para pantallas grandes */}
        <div className="hidden md:block rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead>Fecha de Creación</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      <FolderTree className="h-4 w-4 text-muted-foreground" />
                      <span>{category.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(category.state)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {category._count?.products ?? 0} productos
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(category.createdAt).toLocaleDateString("es-ES", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </TableCell>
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
                        <DropdownMenuItem onClick={() => onEdit(category)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className={clsx({
                            "text-red-600": category.state,
                            "text-green-600": !category.state,
                          })}
                          onClick={() => onDelete(category.id, !category.state)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {category.state ? "Desahabilitar" : "Habilitar"}{" "}
                          Categoria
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
          {categories.map((category) => (
            <Card key={category.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <FolderTree className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{category.name}</div>
                    <div className="flex items-center space-x-2 mt-2">
                      {getStatusBadge(category.state)}
                      <Badge variant="outline" className="text-xs">
                        {category._count?.products ?? 0} productos
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      Creada:{" "}
                      {new Date(category.createdAt).toLocaleDateString(
                        "es-ES",
                        {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        }
                      )}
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
                    <DropdownMenuItem onClick={() => onEdit(category)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className={clsx({
                        "text-red-600": category.state,
                        "text-green-600": !category.state,
                      })}
                      onClick={() => onDelete(category.id, !category.state)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {category.state ? "Desahabilitar" : "Habilitar"} Categoria
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">
              No se encontraron usuarios.
            </p>
          </div>
        )}
        {categories.length > 0 && (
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
