"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LimitPage } from "./LimitPage";

interface DataPaginationProps {
  currentPage: number;
  totalPages: number;
  limit: number;
  totalItems: number;
}
export const DataPagination = ({
  currentPage,
  totalPages,
  limit,
  totalItems,
}: DataPaginationProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const startIndex = (currentPage - 1) * limit + 1;
  const endIndex = Math.min(startIndex + limit - 1, totalItems);

  const createPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams.toString()); // clonamos los params actuales
    params.set("page", pageNumber.toString()); // agregamos o reemplazamos el page
    router.push(`${pathname}?${params.toString()}`); // mantenemos los demás
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <LimitPage limit={limit} />
        <div className="text-sm text-muted-foreground">
          Mostrando {startIndex} a {Math.min(endIndex, totalItems)} de{" "}
          {totalItems} resultados
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => createPageUrl(currentPage - 1)}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => {
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => createPageUrl(page)}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  } else if (
                    page === currentPage - 2 ||
                    page === currentPage + 2
                  ) {
                    return (
                      <PaginationItem key={page}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  return null;
                }
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() => createPageUrl(currentPage + 1)}
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
};
