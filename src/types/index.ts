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
