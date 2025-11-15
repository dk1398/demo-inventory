export interface Category {
  id: string;
  name: string;
  state: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    products: number;
  };
}
