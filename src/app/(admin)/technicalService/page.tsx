
import { redirect } from "next/navigation";
import { ModalTechnicalService } from "./ui/ModalTechnicalService"
import { TableTechnicalService } from "./ui/TableTechnicalService"
import { Title } from "@/components"
import { getPaginatedTechnicalService } from "@/actions";
import { GetPaginatedParams } from "@/interface";

interface Props{
  searchParams: GetPaginatedParams;
}
export default async function TechnicalServicePage({searchParams}:Props) {

  const { page, limit, search } = await searchParams;
  
    const {
      ok,
      technicalServices = [],
      totalItems,
      totalPages,
    } = await getPaginatedTechnicalService({
      page: Number(page) || 1,
      limit: Number(limit) || 5,
      search: search || "",
    });
  
    console.log(ok,technicalServices,totalItems,totalPages)

    if (!ok) {
      redirect("/auth/login");
    }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <Title title="Servicio Técnico" subtitle="Gestiona los servicios técnicos y reparaciones"/>
        <ModalTechnicalService/>
      </div>

      <TableTechnicalService technicalServices={technicalServices}
        page={Number(page) || 1}
        limit={Number(limit) || 5}
        totalItems={totalItems}
        totalPages={totalPages}/>
        
    </div>
  )
}
