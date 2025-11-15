export const revalidate = 0;

import { Title } from "@/components";
import { SaleSummary } from "./ui/SaleSummary";
import { ShoppingCart } from "./ui/ShoppingCart";
import { SaleNote } from "./ui/SaleNote";

export default function SalesPage() {

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">

      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <Title
          title="Nueva Venta"
          subtitle="Escanea productos con la pistola USB o agrégalos manualmente"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <ShoppingCart/>
        <SaleSummary/>
        <SaleNote/>
      </div>
    </div>
  );
}
