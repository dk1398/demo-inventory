"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface Props {
  limit: number;
}

export const LimitPage = ({ limit }: Props) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const onLimitPerPageChange = (limit: number) => {
    const params = new URLSearchParams(searchParams); // clona los params actuales
    params.set("limit", limit.toString()); // cambia o agrega el param 'limit'
    params.set("page", "1"); // 🔁 reinicia la página al cambiar el límite
    router.push(`${pathname}?${params.toString()}`); // navega a la nueva URL
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground whitespace-nowrap">
        Mostrar:
      </span>
      <Select
        value={limit.toString()}
        onValueChange={(value) => {
          onLimitPerPageChange(Number(value));
        }}
      >
        <SelectTrigger className="w-[70px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="5">5</SelectItem>
          <SelectItem value="10">10</SelectItem>
          <SelectItem value="20">20</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
