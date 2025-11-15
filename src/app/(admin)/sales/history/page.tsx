export const revalidate = 0;

import { getFilteredSalesHistory, getSalesSummary } from "@/actions";
import { DebouncedSearchHistory } from "./ui/DebouncedSearchHistory";
import { HeaderHistory } from "./ui/HeaderHistory";
import { TableHistory } from "./ui/TableHistory";

interface Props {
  searchParams: {
    query?: string;
    period?: "all" | "today" | "week" | "month";
    page: string;
    limit: string;
  };
}

export default async function HistorySale({ searchParams }: Props) {
  const { query, period, page, limit } = searchParams;

  const { totalSales, totalRevenue, avgSale } = await getSalesSummary(
    period || "all"
  );

  const { sales, totalItems, totalPages } =
    await getFilteredSalesHistory({
      query: query || "",
      period: period || "all",
      page: Number(page) || 1,
      limit: Number(limit) || 5,
    });

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <HeaderHistory
        totalSales={totalSales ?? 0}
        totalRevenue={totalRevenue ?? 0}
        avgSale={avgSale ?? 0}
      />
      <DebouncedSearchHistory query={query||""} period={period||"all"}/>
      <TableHistory
        sales={sales}
        page={Number(page) || 1}
        limit={Number(limit) || 5}
        totalItems={totalItems}
        totalPages={totalPages}
      />
    </div>
  );
}
