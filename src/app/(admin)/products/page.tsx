export const revalidate = 0;

import { getPaginatedProducts } from "@/actions";
import { Title } from "@/components";
import { redirect } from "next/navigation";
import { ModalProduct } from "./ui/ModalProducts";
import { TableProducts } from "./ui/TableProducts";
import { GetPaginatedParams } from "@/interface";

interface Props {
  searchParams: GetPaginatedParams;
}

export default async function ProductsPage({ searchParams }: Props) {
  const { page, limit, search } = await searchParams;

  const {
    ok,
    products = [],
    totalItems,
    totalPages,
  } = await getPaginatedProducts({
    page: Number(page) || 1,
    limit: Number(limit) || 5,
    search: search || "",
  });

  if (!ok) {
    redirect("/auth/login");
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <Title
          title="Productos"
          subtitle="Gestiona el inventario de productos de tu organización"
        />
        <ModalProduct />
      </div>

      <TableProducts
        products={products}
        page={Number(page) || 1}
        limit={Number(limit) || 5}
        totalItems={totalItems}
        totalPages={totalPages}
        searchDefault={search}
      />
    </div>
  );
}
