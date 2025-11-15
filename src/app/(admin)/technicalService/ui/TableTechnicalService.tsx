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
import {
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Search,
} from "lucide-react";
import { TechnicalService } from "@/interface";
import { DataPagination, DebouncedSearchInput, LimitPage } from "@/components";
import { Input } from "@/components/ui/input";
import { useModalStore } from "@/store";
import { useRouter } from "next/navigation";

interface Props {
  technicalServices: TechnicalService[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  searchDefault?: string;
}

export const TableTechnicalService = ({
  technicalServices,
  page,
  limit,
  totalItems,
  totalPages,
  searchDefault = "",
}: Props) => {
  const { onOpen, onChangeItem } = useModalStore();
  const router = useRouter();

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "pending":
        return (
          <Badge
            variant="outline"
            className="border-yellow-200 text-yellow-800 bg-yellow-50"
          >
            <Clock className="mr-1 h-3 w-3" />
            Pendiente
          </Badge>
        );
      case "in_progress":
        return (
          <Badge
            variant="default"
            className="bg-blue-100 text-blue-800 hover:bg-blue-100"
          >
            <Clock className="mr-1 h-3 w-3" />
            En Proceso
          </Badge>
        );
      case "completed":
        return (
          <Badge
            variant="default"
            className="bg-green-100 text-green-800 hover:bg-green-100"
          >
            <CheckCircle className="mr-1 h-3 w-3" />
            Completado
          </Badge>
        );
      case "Entregado":
        return (
          <Badge
            variant="default"
            className="bg-purple-100 text-purple-800 hover:bg-purple-100"
          >
            <CheckCircle className="mr-1 h-3 w-3" />
            Entregado
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const onEdit = (techService: TechnicalService) => {
    onChangeItem(techService.id);
    onOpen();
  };

  const onDelete = (id: string) => {};

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">
          Servicios Registrados
        </CardTitle>
        <CardDescription className="text-sm">
          Listado de todos los servicios técnicos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <DebouncedSearchInput
            defaultValue={searchDefault}
            placeholder="Buscar cliente..."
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
                <TableHead>Cliente</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Costo</TableHead>
                <TableHead className="hidden lg:table-cell">Fecha</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {technicalServices.map((service) => (
                <TableRow key={service.id}>
                  <TableCell className="font-medium">
                    {service.customerName}
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <div className="truncate" title={service.description}>
                      {service.description}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(service.status)}</TableCell>
                  <TableCell className="font-semibold">
                    ${service.serviceCost?.toFixed(2)}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                    {new Date(service.createdAt).toLocaleDateString("es-ES", {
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
                        <DropdownMenuItem onClick={() => onEdit(service)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Cambiar Estado
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {}}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar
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
          {technicalServices.map((service) => (
            <Card key={service.id} className="p-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-semibold text-sm">
                      {service.customerName}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {service.description}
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
                      <DropdownMenuItem onClick={() => onEdit(service)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Cambiar Estado
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => {}}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center justify-between">
                  <div>{getStatusBadge(service.status)}</div>
                  <div className="font-semibold text-sm">
                    ${service.serviceCost?.toFixed(2)}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Fecha:{" "}
                  {new Date(service.createdAt).toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {technicalServices.length === 0 && (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">
              No se encontraron servicios tecnicos.
            </p>
          </div>
        )}
        {technicalServices.length > 0 && (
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
