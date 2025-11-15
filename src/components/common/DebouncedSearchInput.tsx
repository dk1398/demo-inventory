"use client";

import { useState, useEffect, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useDebounce } from "@/hooks";

interface DebouncedSearchInputProps {
  defaultValue?: string;

  placeholder?: string;

  delay?: number;

  /** Callback que recibe el texto filtrado (ej: actualizar URL, buscar, etc.) */
  onSearch: (value: string) => void;
}

export const DebouncedSearchInput = ({
  defaultValue = "",
  placeholder = "Buscar...",
  delay = 600,
  onSearch,
}: DebouncedSearchInputProps) => {
  const [value, setValue] = useState(defaultValue);

  const debouncedValue = useDebounce(value, delay);

  // Transición React: marca el proceso de búsqueda como “no urgente”
  const [isPending, startTransition] = useTransition();

  /**
   * ⏳ Efecto que ejecuta la búsqueda cuando cambia el valor debounced.
   * Usa `startTransition` para evitar que React bloquee el input.
   */
  useEffect(() => {
    startTransition(() => {
      onSearch(debouncedValue);
    });
  }, [debouncedValue, onSearch]);

  return (
    <div className="relative flex-1 w-full sm:max-w-sm">
      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="pl-8"
      />
      {isPending && (
        <div className="absolute right-3 top-2.5">
          <div className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
};
