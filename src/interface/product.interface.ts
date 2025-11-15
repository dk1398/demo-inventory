export interface Product{
    id:string;
    name:string;
    barcode?:string;
    description:string;
    state:boolean;
    createdAt:Date;
    quantity:number;
    purchasePrice:number;
    salePrice:number;
}