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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { DataPagination, DebouncedSearchInput, LimitPage } from "@/components";
import { User } from "@/interface";
import { useModalStore } from "@/store/modal/ModalStore";
import { useRouter } from "next/navigation";
import { deleteUser } from "@/actions";
import { toast } from "sonner";
import clsx from "clsx";

interface Props {
  users: User[];
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  searchDefault?: string;
}
export const TableUsers = ({
  users,
  page,
  limit,
  totalItems,
  totalPages,
  searchDefault,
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
      // case "Pendiente":
      //   return (
      //     <Badge variant="outline" className="border-yellow-200 text-yellow-800">
      //       Pendiente
      //     </Badge>
      //   )
      default:
        return <Badge variant="secondary">{state}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return (
          <Badge
            variant="default"
            className="bg-blue-100 text-blue-800 hover:bg-blue-100"
          >
            Administrador
          </Badge>
        );
      case "technique":
        return (
          <Badge
            variant="outline"
            className="border-purple-200 text-purple-800"
          >
            Tecnico
          </Badge>
        );
      case "seller":
        return <Badge variant="secondary">Vendedor</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };

  const onEdit = (user: User) => {
    onChangeItem(user.id);
    onOpen();
  };

  const onDelete = async (id: string,state:boolean) => {
    const { succes, msg } = await deleteUser(id,state);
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
        <CardTitle className="text-lg sm:text-xl">Lista de Usuarios</CardTitle>
        <CardDescription className="text-sm">
          Un listado completo de todos los usuarios en tu organización.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <DebouncedSearchInput
            defaultValue={searchDefault}
            placeholder="Buscar usuarios..."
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

        {/* Tabla en pantallas medianas y grandes */}
        <div className="hidden md:block rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden lg:table-cell">
                  Último Acceso
                </TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={user.image || "/placeholder.svg"}
                          alt={user.name}
                        />
                        <AvatarFallback>
                          {user.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>{getStatusBadge(user.state)}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString("es-ES", {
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
                        <DropdownMenuItem onClick={() => onEdit(user)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        {/* <DropdownMenuItem>
                          <UserCheck className="mr-2 h-4 w-4" />
                          Activar
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <UserX className="mr-2 h-4 w-4" />
                          Desactivar
                        </DropdownMenuItem> */}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className={clsx({
                            "text-red-600": user.state,
                            "text-green-600": !user.state,
                          })}
                          onClick={() => onDelete(user.id,!user.state)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {user.state ? "Desahabilitar" : "Habilitar"} Usuario
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Tarjetas en pantallas pequeñas */}
        <div className="md:hidden space-y-4">
          {users.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={user.image || "/placeholder.svg"}
                      alt={user.name}
                    />
                    <AvatarFallback>
                      {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">
                      {user.name}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </div>
                    <div className="flex items-center space-x-2 mt-2">
                      {getRoleBadge(user.role)}
                      {getStatusBadge(user.state)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Último acceso:{" "}
                      {new Date(user.createdAt).toLocaleDateString("es-ES", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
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
                    <DropdownMenuItem onClick={() => onEdit(user)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    {/* <DropdownMenuItem>
                      <UserCheck className="mr-2 h-4 w-4" />
                      Activar
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <UserX className="mr-2 h-4 w-4" />
                      Desactivar
                    </DropdownMenuItem> */}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => onDelete(user.id,!user.state)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {user.state ? "Desahabilitar" : "Habilitar"} Usuario
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </Card>
          ))}
        </div>

        {users.length === 0 && (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">
              No se encontraron usuarios.
            </p>
          </div>
        )}
        {users.length > 0 && (
          <DataPagination
            currentPage={page}
            totalPages={totalPages}
            limit={limit}
            // itemsPerPage={itemsPerPage}
            totalItems={totalItems}
            // onPageChange={()=>() => {}}
            // onItemsPerPageChange={()=>() => {}}
            // startIndex={startIndex}
            // endIndex={endIndex}
          />
        )}
      </CardContent>
    </Card>
  );
};
