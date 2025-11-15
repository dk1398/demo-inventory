export const revalidate = 0;

import { getPaginatedUsers } from "@/actions";
import { ModalUser } from "./ui/ModalUser";
import { TableUsers } from "./ui/TableUsers";
import { redirect } from "next/navigation";
import { Title } from "@/components";
import { GetPaginatedParams } from "@/interface";

interface Props {
  searchParams: GetPaginatedParams;
}
export default async function UsersPage({ searchParams }: Props) {
  const { page, limit, search } = await searchParams;

  const {
    ok,
    users = [],
    totalItems,
    totalPages,
  } = await getPaginatedUsers({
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
          title="Usuarios"
          subtitle="Gestiona los usuarios de tu organización"
        />
        <ModalUser />
      </div>

      <TableUsers
        users={users}
        page={Number(page) || 1}
        limit={Number(limit) || 5}
        totalItems={totalItems}
        totalPages={totalPages}
        searchDefault={search}
      />
    </div>
  );
}
