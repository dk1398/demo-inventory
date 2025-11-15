export interface SaleItem {
  id: string;
  name: string;
  barcode: string | null;
  quantity: number;
  price: number; // unitPrice
}

export interface SaleForTable {
  id: string;
  date: Date;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: "Efectivo";
}

// Resultado de la consulta paginada
export interface PaginatedSales {
  sales: SaleForTable[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
}
