export type Role = 'customer' | 'supplier' | 'admin' | 'courier';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  supplierId?: string; // If role is supplier
  avatar?: string;
  savedAddresses?: Address[];
  createdAt: string;
}

export interface Address {
  id: string;
  label: string; // e.g. "Home", "Office"
  street: string;
  suburb: string; // Harare suburb
  city: string; // "Harare"
  deliveryNotes?: string;
  isDefault?: boolean;
}

export interface BankAccountDetails {
  id: string;
  bankName: string; // e.g. "Stanbic Bank Zimbabwe", "CABS", "CBZ Bank", "FBC Bank", "Nedbank", "Ecobank"
  accountName: string; // e.g. "Goromonzi Organic Farms Pvt Ltd"
  accountNumber: string;
  branchName: string;
  branchCode?: string;
  accountType: 'USD Nostro' | 'ZiG Local' | 'Corporate Cheque';
  swiftCode?: string;
  isPrimary: boolean;
  verified: boolean;
  isVerified?: boolean;
  addedAt: string;
}

export interface MobileSettlementDetails {
  id: string;
  provider: 'EcoCash' | 'OneMoney' | 'InnBucks' | "O'mari";
  accountName: string;
  phoneNumberOrCode: string; // e.g. "+263 77 241 8901"
  accountType: 'USD Wallet' | 'ZiG Wallet' | 'Merchant Biller';
  isPrimary: boolean;
  addedAt: string;
}

export interface PayoutRecord {
  id: string;
  payoutNumber: string; // e.g. "PAY-ZW-2026-1042"
  supplierId: string;
  supplierName: string;
  amount: number;
  currency: 'USD' | 'ZiG';
  methodType: 'bank_transfer' | 'mobile_money';
  destinationLabel: string; // e.g. "Stanbic Bank (USD Nostro ••••4821)"
  destinationSummary?: string;
  accountNumberOrPhone: string;
  bankDetails?: Partial<BankAccountDetails>;
  mobileDetails?: Partial<MobileSettlementDetails>;
  status: 'pending_approval' | 'processing' | 'disbursed' | 'failed' | 'rejected';
  adminDisbursementReference?: string;
  requestedAt: string;
  disbursedAt?: string;
  adminNote?: string;
}

export interface Supplier {
  id: string;
  userId: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  location: string; // e.g. "Goromonzi Valley", "Mazowe Citrus Belt", "Marondera"
  distanceFromHarareKm: number;
  categories: string[];
  description: string;
  farmSize: string; // e.g. "25 Hectares", "Family-run smallholding"
  farmingMethod: 'Organic Certified' | 'Pasture-Raised / Free-Range' | 'Hydroponic' | 'Regenerative' | 'Traditional';
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDocuments: string[];
  rating: number;
  reviewCount: number;
  ecocashNumber?: string;
  bankAccountDetails?: string;
  registeredBankAccounts?: BankAccountDetails[];
  registeredMobileWallets?: MobileSettlementDetails[];
  defaultPayoutMethodId?: string;
  payoutHistory?: PayoutRecord[];
  payoutBalance: number;
  totalSales: number;
  joinedAt: string;
  imageUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  defaultMarginPercent: number;
  requiresColdChain: boolean;
}

export type UnitType = 'kg' | 'g' | 'litre' | 'bunch' | 'tray' | 'pack' | 'box';

export interface QuantityOption {
  value: number;
  label: string;
  multiplier: number; // multiplier applied to base unit price
}

export interface Product {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierLocation: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  image: string;
  harvestDate: string; // e.g. "2026-11-06 (Harvested at dawn)"
  supplierPrice: number; // What the farmer receives (USD)
  retailPrice: number; // Price customer pays (USD)
  marginPercent: number;
  unit: UnitType;
  quantityOptions: QuantityOption[]; // Preset options like [500g, 1kg, 2kg, 5kg]
  stockQuantity: number;
  isAvailable: boolean;
  isOrganic?: boolean;
  dietaryTags: string[];
  featured?: boolean;
  bestSeller?: boolean;
  coldChainRequired: boolean;
  rating: number;
  reviewCount: number;
  // Inventory Control Extensions
  sku?: string;
  inventoryOwnership?: 'platform_owned' | 'supplier_owned';
  primaryLocationId?: string;
  primaryLocationName?: string;
  physicalStock?: number;
  reservedStock?: number;
  availableStock?: number;
  minThreshold?: number;
  purchaseUnitCost?: number;
  batchIds?: string[];
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  selectedOption: QuantityOption;
  unitPrice: number; // Retail price for selected option
  supplierPrice: number; // Supplier payout for selected option
}

export type OrderStatus =
  | 'placed'
  | 'awaiting_supplier_confirmation'
  | 'confirmed'
  | 'being_prepared'
  | 'ready_for_collection'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  supplierId: string;
  supplierName: string;
  supplierLocation: string;
  quantity: number;
  unitLabel: string;
  retailUnitPrice: number;
  supplierUnitPrice: number;
  subtotalRetail: number;
  subtotalSupplier: number;
  status: 'pending' | 'accepted' | 'preparing' | 'ready' | 'rejected';
  coldChainRequired: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: {
    street: string;
    suburb: string;
    city: string;
    instructions?: string;
  };
  deliveryMethod: 'home_delivery' | 'farmgate_pickup';
  deliverySlot: {
    date: string;
    timeWindow: string; // e.g., "08:00 - 12:00" | "13:00 - 17:00"
  };
  items: OrderItem[];
  subtotalRetail: number;
  supplierTotalPayout: number;
  platformFee: number;
  deliveryFee: number;
  discountAmount: number;
  totalAmount: number;
  promoCode?: string;
  currency: 'USD';
  paymentMethod: 'ecocash' | 'card' | 'cod';
  paymentStatus: 'unpaid' | 'pending_verification' | 'paid';
  paymentReference?: string;
  status: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
  assignedCourier?: {
    id: string;
    name: string;
    phone: string;
    vehiclePlate: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PlatformSettings {
  categoryMargins: Record<string, number>; // categoryId -> margin %
  baseDeliveryFee: number; // default $3.00
  multiSupplierConsolidationFee: number; // $1.00 per additional farm
  freeDeliveryThreshold: number; // e.g. $60.00
  activePromotions: {
    code: string;
    discountPercent?: number;
    discountFlat?: number;
    minOrderValue: number;
    description: string;
    isActive: boolean;
  }[];
  zigExchangeRateEstimate: number; // approximate ZiG reference display rate
  deliverySuburbs: {
    name: string;
    zone: 'Inner Harare' | 'Northern Suburbs' | 'Eastern Suburbs' | 'Western Suburbs';
    surcharge: number;
  }[];
}

export interface Review {
  id: string;
  productId: string;
  supplierId: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

// ==========================================
// INVENTORY CONTROL & STOCK MANAGEMENT MODELS
// ==========================================

export type StorageLocationType =
  | 'main_warehouse'
  | 'cold_storage'
  | 'freezer'
  | 'collection_point'
  | 'farm_location';

export interface StorageLocation {
  id: string;
  name: string;
  code: string; // e.g. "WH-HRE-01", "COLD-MSA-02"
  type: StorageLocationType;
  address: string;
  temperatureZone: string; // e.g. "Ambient (18°C–24°C)", "Chilled (2°C–4°C)", "Frozen (-18°C)"
  capacityMetric: string; // e.g. "15,000 kg", "8,000 litres"
  isRefrigerated: boolean;
  isActive: boolean;
}

export interface StockBatch {
  id: string;
  batchNumber: string; // e.g. "BATCH-2026-1102-BEF"
  productId: string;
  productName: string;
  supplierId: string;
  supplierName: string;
  quantityReceived: number;
  quantityRemaining: number;
  quantityReserved: number;
  unit: UnitType;
  purchaseCostPerUnit: number; // Purchase price
  totalCost: number;
  receivedAt: string; // ISO date-time
  expiryDate: string; // ISO date for FEFO tracking
  storageLocationId: string;
  storageLocationName: string;
  qualityInspectionStatus: 'passed' | 'conditional' | 'failed' | 'quarantined';
  deliveryNoteOrInvoiceRef?: string;
  receivingEmployee: string;
  notes?: string;
  isQuarantined?: boolean;
  quarantineReason?: string;
}

export type StockMovementType =
  | 'GOODS_RECEIVED' // Stock in
  | 'ORDER_DISPATCH' // Sold to customer
  | 'ORDER_RESERVED' // Held in active cart / placed order
  | 'RESERVATION_RELEASED' // Cancelled before fulfillment
  | 'SUPPLIER_RETURN' // Returned back to farmer
  | 'CUSTOMER_RETURN' // Returned by household
  | 'WASTAGE_LOSS' // Spoiled, expired, damaged
  | 'LOCATION_TRANSFER' // Moved between facilities
  | 'STOCKTAKE_ADJUSTMENT' // Physical count reconciliation
  | 'TRANSACTION_REVERSAL'; // Error reversal ledger entry

export interface StockMovement {
  id: string;
  movementNumber: string; // e.g. "MOV-2026-10492"
  productId: string;
  productName: string;
  supplierId?: string;
  supplierName?: string;
  batchId?: string;
  batchNumber?: string;
  movementType: StockMovementType;
  quantityIn: number;
  quantityOut: number;
  unit: UnitType;
  unitCost: number;
  totalValue: number;
  previousPhysicalBalance: number;
  newPhysicalBalance: number;
  relatedReference?: string; // Order #, GRN #, Return #, Transfer #
  sourceLocationName?: string;
  destinationLocationName?: string;
  employeeResponsible: string;
  employeeRole?: string;
  timestamp: string; // ISO string
  notes?: string;
  isReversed?: boolean;
  reversedByMovementId?: string;
  reversalReason?: string;
}

export type WastageReason =
  | 'rotten_vegetables'
  | 'spoiled_meat_dairy'
  | 'expired_shelf_life'
  | 'damaged_packaging'
  | 'cold_chain_break'
  | 'pest_contamination'
  | 'missing_stock'
  | 'other_loss';

export interface WastageRecord {
  id: string;
  wastageNumber: string; // e.g. "WST-2026-081"
  productId: string;
  productName: string;
  supplierId?: string;
  supplierName?: string;
  batchId?: string;
  batchNumber?: string;
  quantity: number;
  unit: UnitType;
  reason: WastageReason;
  unitCost: number;
  financialLoss: number;
  date: string;
  employeeResponsible: string;
  storageLocationId: string;
  storageLocationName: string;
  approvalRequired: boolean; // true if financialLoss > $50
  approvedBy?: string;
  status: 'approved' | 'pending_approval' | 'rejected';
  notes?: string;
}

export interface StockReturnRecord {
  id: string;
  returnNumber: string; // e.g. "RET-2026-042"
  orderId?: string;
  orderNumber?: string;
  productId: string;
  productName: string;
  supplierId?: string;
  supplierName?: string;
  quantity: number;
  unit: UnitType;
  returnSource: 'customer' | 'supplier';
  partyName: string;
  returnReason: string;
  productCondition: 'good_condition' | 'damaged' | 'pending_inspection';
  disposition: 'return_to_available_inventory' | 'write_off_as_waste' | 'quarantine_for_audit';
  inspectedBy: string;
  inspectionNotes?: string;
  date: string;
  status: 'completed' | 'in_quarantine';
}

export interface StocktakeItem {
  productId: string;
  productName: string;
  sku: string;
  categoryName: string;
  unit: UnitType;
  systemStock: number;
  countedStock: number;
  variance: number; // countedStock - systemStock
  unitCost: number;
  varianceFinancialValue: number;
  reason?: string;
}

export interface StocktakeRecord {
  id: string;
  stocktakeNumber: string; // e.g. "STK-2026-1107"
  locationId: string;
  locationName: string;
  date: string;
  conductedBy: string;
  approvedBy?: string;
  status: 'draft' | 'submitted' | 'reconciled' | 'rejected';
  items: StocktakeItem[];
  totalVarianceUnits: number;
  totalVarianceValue: number;
  notes?: string;
}

export type InventoryRole =
  | 'admin'
  | 'warehouse_manager'
  | 'employee'
  | 'auditor';

