
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export enum InvoiceStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED'
}

export type ProductType = 'AMPLIFIER' | 'NODE' | 'STB' | 'TRANSMITTER' | 'OTHER';

export interface User {
  id: string;
  username: string;
  password: string; // In a real app, this should be hashed
  role: UserRole;
  name: string;
}

export interface RateItem {
  id: string;
  name: string;
  cost: number;
  type: 'PART' | 'LABOR';
  category?: string; // Added for grouping (e.g., 'Hybrid IC', 'Capacitor')
}

export interface InwardProduct {
  id: string;
  make: string; // Company Name
  model: string;
  serialNumber?: string;
  quantity: number;
  productType: ProductType; // New Field
}

export interface InwardEntry {
  id: string;
  customerName: string;
  paperNumber: string; // Customer's Challan No
  paperDate: string;
  receivedDate: string;
  products: InwardProduct[];
  status: 'RECEIVED' | 'PROCESSED';
}

export interface RepairItem {
  productId: string; // Links back to InwardProduct
  productMake: string;
  productQty: number;
  productType: ProductType; // New Field to persist type info
  status: 'REPAIRED' | 'NOT_REPAIRED'; 
  workDone: string; // Description
  partsReplaced: RateItem[]; // From Rate List
  laborCharges: RateItem[]; // From Rate List
}

export interface DeliveryChallan {
  id: string;
  dcNumber: string;
  date: string;
  inwardEntryId: string;
  inwardPaperNumber: string;
  inwardPaperDate: string;
  customerName: string;
  items: RepairItem[];
  status: 'OPEN' | 'INVOICED';
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type: 'SERVICE' | 'PART' | string;
}

export interface InvoiceCustomer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  vehicleInfo?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dcId?: string;
  dcNumber?: string; // Comma separated if multiple
  dcIds?: string[]; // Array of DC IDs
  customer: InvoiceCustomer;
  items: LineItem[];
  repairingCharge?: number;
  subtotal: number;
  taxRate?: number;
  taxAmount: number;
  discount?: number;
  total: number;
  status: InvoiceStatus | string;
  notes?: string;
}

export interface AppCounters {
  lastInvoiceNumber: number;
  lastDcDate: string;
  dailyDcCount: number;
}
