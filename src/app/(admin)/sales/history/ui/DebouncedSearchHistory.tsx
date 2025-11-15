"use client";

import { DebouncedSearchInput } from "@/components";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface Props {
  query: string;
  period: "all" | "today" | "week" | "month";
}

export const DebouncedSearchHistory = ({ query, period }: Props) => {
  const router = useRouter();

  const searchParams = useSearchParams();
  const pathname = usePathname();

  const onRangeChange = (period: string) => {
    const params = new URLSearchParams(searchParams); // clona los params actuales
    params.set("period", period.toString()); // cambia o agrega el param 'period'
    params.set("page", "1"); // 🔁 reinicia la página al cambiar el límite
    params.set("limit", "5"); // 🔁 reinicia la página al cambiar el límite
    router.push(`${pathname}?${params.toString()}`); // navega a la nueva URL
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Buscar Ventas</CardTitle>
        <CardDescription>
          Filtra por ID de venta, producto o período
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <DebouncedSearchInput
              defaultValue={query}
              placeholder="Buscar usuarios..."
              onSearch={(value) => {
                const params = new URLSearchParams(window.location.search);
                const current = params.get("query") || "";

                if (current === value) return; // evita recargar igual
                if (value) params.set("query", value);
                else params.delete("query");

                params.set("page", "1");

                router.replace(`?${params.toString()}`);
              }}
            />
          </div>
          <Select
            value={period}
            onValueChange={(value) => {
              onRangeChange(value);
            }}
          >
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las ventas</SelectItem>
              <SelectItem value="today">Hoy</SelectItem>
              <SelectItem value="week">Última semana</SelectItem>
              <SelectItem value="month">Este mes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};
