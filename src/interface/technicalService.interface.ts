export interface TechnicalService {
    id: string;
    customerName: string;
    description: string;
    status:string;
    serviceCost: number | null;
    createdAt: Date;
}