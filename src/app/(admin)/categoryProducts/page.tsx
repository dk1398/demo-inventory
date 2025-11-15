export const revalidate = 0;


import { getPaginatedCategories } from "@/actions";
import { ModalCategoryProduct } from "./ui/ModalCategoryProducts";
import { TableCategories } from "./ui/TableCategoryProducts";
import { Title } from "@/components";
import { GetPaginatedParams } from "@/interface";

interface Props {
  searchParams: GetPaginatedParams;
}
export default async function CategoriesPage({ searchParams }: Props) {
  
  const { page, limit, search } = await searchParams;

  const {
    ok,
    categories = [],
    totalItems,
    totalPages,
  } = await getPaginatedCategories({
    page: Number(page) || 1,
    limit: Number(limit) || 5,
    search: search || "",
  });

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <Title
          title="Categorías de Productos"
          subtitle="Gestiona las categorías para organizar tus productos"
        />
        <ModalCategoryProduct />
      </div>

      <TableCategories
        categories={categories}
        page={Number(page) || 1}
        limit={Number(limit) || 5}
        totalItems={totalItems}
        totalPages={totalPages}
        searchDefault={search}
      />
    </div>
  );
}
