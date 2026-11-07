import {
  Category,
  Supplier,
  Product,
  Order,
  OrderStatus,
  PlatformSettings,
  User,
  CartItem,
  Role,
  BankAccountDetails,
  MobileSettlementDetails,
  PayoutRecord,
  StorageLocation,
  StockBatch,
  StockMovement,
  WastageRecord,
  StockReturnRecord,
  StocktakeRecord,
  InventoryRole,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_SUPPLIERS,
  INITIAL_PRODUCTS,
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_USERS,
} from '../data/seedData';
import {
  INITIAL_STORAGE_LOCATIONS,
  INITIAL_STOCK_BATCHES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_WASTAGE_RECORDS,
  INITIAL_STOCK_RETURNS,
  INITIAL_STOCKTAKES,
  enrichProductWithInventory,
} from '../data/inventorySeedData';

const STORAGE_KEY = 'murimidirect_db_v1';

interface DatabaseState {
  categories: Category[];
  suppliers: Supplier[];
  products: Product[];
  orders: Order[];
  settings: PlatformSettings;
  users: User[];
  currentUser: User;
  // Comprehensive Inventory Control
  storageLocations: StorageLocation[];
  stockBatches: StockBatch[];
  stockMovements: StockMovement[];
  wastageRecords: WastageRecord[];
  stockReturns: StockReturnRecord[];
  stocktakes: StocktakeRecord[];
  inventoryRole: InventoryRole;
}

class MarketplaceStore {
  private state: DatabaseState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadInitialState();
  }

  private loadInitialState(): DatabaseState {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Quick sanity check
        if (parsed.products && parsed.suppliers && parsed.categories) {
          // Ensure new inventory fields exist
          if (!parsed.storageLocations || parsed.storageLocations.length === 0) {
            parsed.storageLocations = INITIAL_STORAGE_LOCATIONS;
          }
          if (!parsed.stockBatches || parsed.stockBatches.length === 0) {
            parsed.stockBatches = INITIAL_STOCK_BATCHES;
          }
          if (!parsed.stockMovements || parsed.stockMovements.length === 0) {
            parsed.stockMovements = INITIAL_STOCK_MOVEMENTS;
          }
          if (!parsed.wastageRecords) {
            parsed.wastageRecords = INITIAL_WASTAGE_RECORDS;
          }
          if (!parsed.stockReturns) {
            parsed.stockReturns = INITIAL_STOCK_RETURNS;
          }
          if (!parsed.stocktakes) {
            parsed.stocktakes = INITIAL_STOCKTAKES;
          }
          if (!parsed.inventoryRole) {
            parsed.inventoryRole = 'admin';
          }
          // Ensure products have SKU and physical/available stock attributes
          parsed.products = parsed.products.map((p: Product, idx: number) =>
            enrichProductWithInventory(p, idx)
          );
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read from persistent store, initializing with seeds', e);
    }

    const enrichedProducts = INITIAL_PRODUCTS.map((p, idx) => enrichProductWithInventory(p, idx));

    return {
      categories: INITIAL_CATEGORIES,
      suppliers: INITIAL_SUPPLIERS,
      products: enrichedProducts,
      orders: INITIAL_ORDERS,
      settings: INITIAL_PLATFORM_SETTINGS,
      users: INITIAL_USERS,
      currentUser: INITIAL_USERS[0], // default customer
      storageLocations: INITIAL_STORAGE_LOCATIONS,
      stockBatches: INITIAL_STOCK_BATCHES,
      stockMovements: INITIAL_STOCK_MOVEMENTS,
      wastageRecords: INITIAL_WASTAGE_RECORDS,
      stockReturns: INITIAL_STOCK_RETURNS,
      stocktakes: INITIAL_STOCKTAKES,
      inventoryRole: 'admin',
    };
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  // --- GETTERS ---
  public getState(): DatabaseState {
    return this.state;
  }

  public getCategories(): Category[] {
    return this.state.categories;
  }

  public getSuppliers(): Supplier[] {
    return this.state.suppliers;
  }

  public getVerifiedSuppliers(): Supplier[] {
    return this.state.suppliers.filter((s) => s.verificationStatus === 'verified');
  }

  public getSupplierById(id: string): Supplier | undefined {
    return this.state.suppliers.find((s) => s.id === id);
  }

  public getProducts(): Product[] {
    return this.state.products;
  }

  public getProductById(id: string): Product | undefined {
    return this.state.products.find((p) => p.id === id);
  }

  public getOrders(): Order[] {
    return this.state.orders;
  }

  public getOrderById(id: string): Order | undefined {
    return this.state.orders.find((o) => o.id === id);
  }

  public getSettings(): PlatformSettings {
    return this.state.settings;
  }

  public getCurrentUser(): User {
    return this.state.currentUser;
  }

  // --- USER & ROLE SWITCHER ---
  public setCurrentUser(user: User) {
    this.state.currentUser = user;
    this.saveState();
  }

  public switchRole(role: Role, supplierId?: string) {
    let targetUser = this.state.users.find((u) => u.role === role);
    if (role === 'supplier' && supplierId) {
      const specific = this.state.users.find((u) => u.role === 'supplier' && u.supplierId === supplierId);
      if (specific) targetUser = specific;
    }

    if (targetUser) {
      this.state.currentUser = targetUser;
    } else {
      // Create user on the fly if not exists
      const newUser: User = {
        id: `user-${role}-${Date.now()}`,
        name: role === 'admin' ? 'Marketplace Administrator' : role === 'supplier' ? 'Producer Representative' : 'Harare Consumer',
        email: `${role}@murimidirect.co.zw`,
        phone: '+263 77 000 0000',
        role,
        supplierId: role === 'supplier' ? supplierId || this.state.suppliers[0]?.id : undefined,
        createdAt: new Date().toISOString(),
      };
      this.state.users.push(newUser);
      this.state.currentUser = newUser;
    }
    this.saveState();
  }

  // --- PRICING & MARGIN CALCULATIONS ---
  public calculateRetailPrice(supplierPrice: number, categoryId: string): { retailPrice: number; marginPercent: number } {
    const margin = this.state.settings.categoryMargins[categoryId] ?? 15;
    // retailPrice = supplierPrice / (1 - margin / 100) or supplierPrice * (1 + margin / 100)
    // In grocery marketplaces: Retail = supplierPrice * (1 + margin/100)
    const retail = Number((supplierPrice * (1 + margin / 100)).toFixed(2));
    return {
      retailPrice: retail,
      marginPercent: margin,
    };
  }

  public updateCategoryMargin(categoryId: string, marginPercent: number) {
    this.state.settings.categoryMargins[categoryId] = marginPercent;

    // Recalculate retail prices for all products in this category
    this.state.products = this.state.products.map((p) => {
      if (p.categoryId === categoryId) {
        const { retailPrice } = this.calculateRetailPrice(p.supplierPrice, categoryId);
        return {
          ...p,
          marginPercent,
          retailPrice,
        };
      }
      return p;
    });

    this.saveState();
  }

  public updateSettings(newSettings: Partial<PlatformSettings>) {
    this.state.settings = { ...this.state.settings, ...newSettings };
    this.saveState();
  }

  // --- PRODUCT MANAGEMENT ---
  public addProduct(
    productData: Omit<Product, 'id' | 'retailPrice' | 'marginPercent' | 'rating' | 'reviewCount'>
  ): Product {
    const { retailPrice, marginPercent } = this.calculateRetailPrice(
      productData.supplierPrice,
      productData.categoryId
    );

    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      retailPrice,
      marginPercent,
      rating: 5.0,
      reviewCount: 0,
    };

    this.state.products.unshift(newProduct);
    this.saveState();
    return newProduct;
  }

  public updateProduct(productId: string, updates: Partial<Product>) {
    const index = this.state.products.findIndex((p) => p.id === productId);
    if (index !== -1) {
      const existing = this.state.products[index];
      let updated = { ...existing, ...updates };

      // If supplierPrice or categoryId changed, recalculate retailPrice
      if (updates.supplierPrice !== undefined || updates.categoryId !== undefined) {
        const catId = updates.categoryId || existing.categoryId;
        const suppPrice = updates.supplierPrice !== undefined ? updates.supplierPrice : existing.supplierPrice;
        const { retailPrice, marginPercent } = this.calculateRetailPrice(suppPrice, catId);
        updated.retailPrice = retailPrice;
        updated.marginPercent = marginPercent;
      }

      this.state.products[index] = updated;
      this.saveState();
    }
  }

  public deleteProduct(productId: string) {
    this.state.products = this.state.products.filter((p) => p.id !== productId);
    this.saveState();
  }

  public toggleProductAvailability(productId: string) {
    const product = this.state.products.find((p) => p.id === productId);
    if (product) {
      product.isAvailable = !product.isAvailable;
      this.saveState();
    }
  }

  // --- SUPPLIER MANAGEMENT ---
  public registerSupplier(data: {
    businessName: string;
    contactPerson: string;
    phone: string;
    email: string;
    location: string;
    categories: string[];
    description: string;
    farmSize: string;
    farmingMethod: Supplier['farmingMethod'];
    ecocashNumber?: string;
    initialBankAccount?: Omit<BankAccountDetails, 'id' | 'addedAt' | 'verified'>;
    initialMobileWallet?: Omit<MobileSettlementDetails, 'id' | 'addedAt'>;
  }): Supplier {
    const newId = `sup-${Date.now()}`;
    const initialBanks: BankAccountDetails[] = data.initialBankAccount
      ? [
          {
            ...data.initialBankAccount,
            id: `bank-${Date.now()}-init`,
            verified: true,
            addedAt: new Date().toISOString().split('T')[0],
            isPrimary: true,
          },
        ]
      : [];

    const initialWallets: MobileSettlementDetails[] = data.initialMobileWallet
      ? [
          {
            ...data.initialMobileWallet,
            id: `wal-${Date.now()}-init`,
            addedAt: new Date().toISOString().split('T')[0],
            isPrimary: true,
          },
        ]
      : data.ecocashNumber
      ? [
          {
            id: `wal-${Date.now()}-eco`,
            provider: 'EcoCash',
            accountName: data.contactPerson,
            phoneNumberOrCode: data.ecocashNumber,
            accountType: 'USD Wallet',
            isPrimary: true,
            addedAt: new Date().toISOString().split('T')[0],
          },
        ]
      : [];

    const newSupplier: Supplier = {
      id: newId,
      userId: `user-sup-${Date.now()}`,
      ...data,
      registeredBankAccounts: initialBanks,
      registeredMobileWallets: initialWallets,
      payoutHistory: [],
      distanceFromHarareKm: 35,
      verificationStatus: 'pending',
      verificationDocuments: ['Business_Profile_Application.pdf'],
      rating: 5.0,
      reviewCount: 0,
      payoutBalance: 0,
      totalSales: 0,
      joinedAt: new Date().toISOString().split('T')[0],
      imageUrl: '/src/assets/images/farm_produce_box_1794052889672.jpg',
    };

    this.state.suppliers.push(newSupplier);
    this.saveState();
    return newSupplier;
  }

  public verifySupplier(supplierId: string, status: 'verified' | 'rejected') {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (supplier) {
      supplier.verificationStatus = status;
      this.saveState();
    }
  }

  // --- BANKING & SETTLEMENT ACCOUNTS MANAGEMENT ---
  public addSupplierBankAccount(
    supplierId: string,
    data: Omit<BankAccountDetails, 'id' | 'addedAt' | 'verified'>
  ): BankAccountDetails | undefined {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (!supplier) return undefined;

    if (!supplier.registeredBankAccounts) {
      supplier.registeredBankAccounts = [];
    }

    // If marked as primary, unmark other bank accounts
    if (data.isPrimary) {
      supplier.registeredBankAccounts.forEach((b) => (b.isPrimary = false));
    }

    const newBank: BankAccountDetails = {
      ...data,
      id: `bank-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      verified: true,
      addedAt: new Date().toISOString().split('T')[0],
      isPrimary: data.isPrimary || supplier.registeredBankAccounts.length === 0,
    };

    supplier.registeredBankAccounts.push(newBank);
    this.saveState();
    return newBank;
  }

  public deleteSupplierBankAccount(supplierId: string, accountId: string): boolean {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (!supplier || !supplier.registeredBankAccounts) return false;

    supplier.registeredBankAccounts = supplier.registeredBankAccounts.filter((b) => b.id !== accountId);
    // If deleted was primary, assign first remaining as primary
    if (supplier.registeredBankAccounts.length > 0 && !supplier.registeredBankAccounts.some((b) => b.isPrimary)) {
      supplier.registeredBankAccounts[0].isPrimary = true;
    }
    this.saveState();
    return true;
  }

  public setPrimaryBankAccount(supplierId: string, accountId: string): boolean {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (!supplier || !supplier.registeredBankAccounts) return false;

    supplier.registeredBankAccounts.forEach((b) => {
      b.isPrimary = b.id === accountId;
    });
    this.saveState();
    return true;
  }

  public addSupplierMobileWallet(
    supplierId: string,
    data: Omit<MobileSettlementDetails, 'id' | 'addedAt'>
  ): MobileSettlementDetails | undefined {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (!supplier) return undefined;

    if (!supplier.registeredMobileWallets) {
      supplier.registeredMobileWallets = [];
    }

    if (data.isPrimary) {
      supplier.registeredMobileWallets.forEach((m) => (m.isPrimary = false));
    }

    const newWallet: MobileSettlementDetails = {
      ...data,
      id: `mob-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      addedAt: new Date().toISOString().split('T')[0],
      isPrimary: data.isPrimary || supplier.registeredMobileWallets.length === 0,
    };

    supplier.registeredMobileWallets.push(newWallet);
    this.saveState();
    return newWallet;
  }

  public deleteSupplierMobileWallet(supplierId: string, walletId: string): boolean {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (!supplier || !supplier.registeredMobileWallets) return false;

    supplier.registeredMobileWallets = supplier.registeredMobileWallets.filter((m) => m.id !== walletId);
    if (supplier.registeredMobileWallets.length > 0 && !supplier.registeredMobileWallets.some((m) => m.isPrimary)) {
      supplier.registeredMobileWallets[0].isPrimary = true;
    }
    this.saveState();
    return true;
  }

  public setPrimaryMobileWallet(supplierId: string, walletId: string): boolean {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (!supplier || !supplier.registeredMobileWallets) return false;

    supplier.registeredMobileWallets.forEach((m) => {
      m.isPrimary = m.id === walletId;
    });
    this.saveState();
    return true;
  }

  public requestSupplierPayout(supplierId: string, amount: number): boolean {
    return this.requestSupplierPayoutWithDestination({
      supplierId,
      amount,
      methodType: 'mobile_money',
    }).success;
  }

  public requestSupplierPayoutWithDestination(params: {
    supplierId: string;
    amount: number;
    methodType: 'bank_transfer' | 'mobile_money';
    destinationId?: string;
    currency?: 'USD' | 'ZiG';
  }): { success: boolean; payout?: PayoutRecord; message: string } {
    const supplier = this.state.suppliers.find((s) => s.id === params.supplierId);
    if (!supplier) {
      return { success: false, message: 'Supplier not found' };
    }

    if (supplier.payoutBalance < params.amount) {
      return { success: false, message: 'Insufficient available payout balance' };
    }

    if (!supplier.payoutHistory) {
      supplier.payoutHistory = [];
    }

    let destinationLabel = 'EcoCash Settlement';
    let accountNumberOrPhone = supplier.ecocashNumber || '+263 77 000 0000';
    let bankDetails: Partial<BankAccountDetails> | undefined = undefined;

    let mobileDetails: Partial<MobileSettlementDetails> | undefined = undefined;

    if (params.methodType === 'bank_transfer') {
      const bank =
        supplier.registeredBankAccounts?.find((b) => b.id === params.destinationId) ||
        supplier.registeredBankAccounts?.find((b) => b.isPrimary) ||
        supplier.registeredBankAccounts?.[0];

      if (bank) {
        destinationLabel = `${bank.bankName} (${bank.accountType} ••••${bank.accountNumber.slice(-4)})`;
        accountNumberOrPhone = bank.accountNumber;
        bankDetails = bank;
      } else {
        destinationLabel = 'Commercial Bank Account';
      }
    } else {
      const wallet =
        supplier.registeredMobileWallets?.find((w) => w.id === params.destinationId) ||
        supplier.registeredMobileWallets?.find((w) => w.isPrimary) ||
        supplier.registeredMobileWallets?.[0];

      if (wallet) {
        destinationLabel = `${wallet.provider} (${wallet.phoneNumberOrCode})`;
        accountNumberOrPhone = wallet.phoneNumberOrCode;
        mobileDetails = wallet;
      }
    }

    const payoutRecord: PayoutRecord = {
      id: `payout-${Date.now()}`,
      payoutNumber: `PAY-ZW-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      supplierId: supplier.id,
      supplierName: supplier.businessName,
      amount: params.amount,
      currency: params.currency || 'USD',
      methodType: params.methodType,
      destinationLabel,
      destinationSummary: destinationLabel,
      accountNumberOrPhone,
      bankDetails,
      mobileDetails,
      status: 'pending_approval',
      requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      adminNote: 'Awaiting admin automated disbursement dispatch',
    };

    supplier.payoutBalance -= params.amount;
    supplier.payoutHistory.unshift(payoutRecord);
    this.saveState();

    return {
      success: true,
      payout: payoutRecord,
      message: `Payout request for $${params.amount.toFixed(2)} to ${destinationLabel} submitted.`,
    };
  }

  public disburseSupplierPayout(payoutId: string, adminNote?: string): boolean {
    for (const sup of this.state.suppliers) {
      if (sup.payoutHistory) {
        const p = sup.payoutHistory.find((rec) => rec.id === payoutId);
        if (p) {
          p.status = 'disbursed';
          p.disbursedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);
          p.adminNote = adminNote || 'Disbursement confirmed via ZIPIT / RTGS settlement.';
          p.adminDisbursementReference = adminNote || `RTGS-ZW-${Math.floor(100000 + Math.random() * 900000)}`;
          this.saveState();
          return true;
        }
      }
    }
    return false;
  }

  public getAllPayouts(): PayoutRecord[] {
    const list: PayoutRecord[] = [];
    this.state.suppliers.forEach((s) => {
      if (s.payoutHistory) {
        list.push(...s.payoutHistory);
      }
    });
    return list.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }

  // --- CART CALCULATION ---
  public calculateCartBreakdown(
    items: CartItem[],
    suburbName: string,
    promoCode?: string
  ) {
    const subtotalRetail = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const supplierTotalPayout = items.reduce((sum, item) => sum + item.supplierPrice * item.quantity, 0);
    const platformFee = Number((subtotalRetail - supplierTotalPayout).toFixed(2));

    // Unique suppliers for multi-origin consolidation
    const uniqueSuppliers = new Set(items.map((i) => i.product.supplierId));
    const extraSuppliersCount = Math.max(0, uniqueSuppliers.size - 1);

    // Suburb surcharge
    const suburb = this.state.settings.deliverySuburbs.find((s) => s.name === suburbName);
    const suburbSurcharge = suburb ? suburb.surcharge : 0;

    // Delivery fee
    let deliveryFee = 0;
    if (items.length > 0) {
      if (subtotalRetail >= this.state.settings.freeDeliveryThreshold) {
        deliveryFee = 0; // Free delivery over threshold
      } else {
        deliveryFee = Number(
          (
            this.state.settings.baseDeliveryFee +
            extraSuppliersCount * this.state.settings.multiSupplierConsolidationFee +
            suburbSurcharge
          ).toFixed(2)
        );
      }
    }

    // Promo code
    let discountAmount = 0;
    let validPromo = undefined;
    if (promoCode) {
      const codeUpper = promoCode.trim().toUpperCase();
      const match = this.state.settings.activePromotions.find(
        (p) => p.code.toUpperCase() === codeUpper && p.isActive
      );
      if (match && subtotalRetail >= match.minOrderValue) {
        validPromo = match;
        if (match.discountPercent) {
          discountAmount = Number(((subtotalRetail * match.discountPercent) / 100).toFixed(2));
        } else if (match.discountFlat) {
          discountAmount = Math.min(subtotalRetail, match.discountFlat);
        }
      }
    }

    const totalAmount = Number(
      Math.max(0, subtotalRetail - discountAmount + deliveryFee).toFixed(2)
    );

    return {
      subtotalRetail: Number(subtotalRetail.toFixed(2)),
      supplierTotalPayout: Number(supplierTotalPayout.toFixed(2)),
      platformFee,
      deliveryFee,
      discountAmount,
      totalAmount,
      uniqueSuppliersCount: uniqueSuppliers.size,
      extraSuppliersCount,
      validPromo,
    };
  }

  // --- ORDER CREATION & MANAGEMENT ---
  public createOrder(orderInput: {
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
      timeWindow: string;
    };
    items: CartItem[];
    promoCode?: string;
    paymentMethod: 'ecocash' | 'card' | 'cod';
    paymentReference?: string;
  }): Order {
    const breakdown = this.calculateCartBreakdown(
      orderInput.items,
      orderInput.deliveryAddress.suburb,
      orderInput.promoCode
    );

    const orderNumber = `MD-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderItems = orderInput.items.map((cartItem) => {
      const retailSubtotal = Number((cartItem.unitPrice * cartItem.quantity).toFixed(2));
      const supplierSubtotal = Number((cartItem.supplierPrice * cartItem.quantity).toFixed(2));

      // Stock Reservation: reserve stock in inventory so it cannot be double-sold
      const prod = this.state.products.find((p) => p.id === cartItem.productId);
      if (prod) {
        prod.physicalStock = prod.physicalStock ?? prod.stockQuantity ?? 0;
        prod.reservedStock = (prod.reservedStock || 0) + cartItem.quantity;
        prod.availableStock = Math.max(0, prod.physicalStock - prod.reservedStock);
        prod.stockQuantity = prod.availableStock;
      }

      return {
        productId: cartItem.productId,
        productName: cartItem.product.name,
        productImage: cartItem.product.image,
        supplierId: cartItem.product.supplierId,
        supplierName: cartItem.product.supplierName,
        supplierLocation: cartItem.product.supplierLocation,
        quantity: cartItem.quantity,
        unitLabel: cartItem.selectedOption.label,
        retailUnitPrice: cartItem.unitPrice,
        supplierUnitPrice: cartItem.supplierPrice,
        subtotalRetail: retailSubtotal,
        subtotalSupplier: supplierSubtotal,
        status: 'pending' as const,
        coldChainRequired: cartItem.product.coldChainRequired,
      };
    });

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: orderInput.customerId,
      customerName: orderInput.customerName,
      customerPhone: orderInput.customerPhone,
      customerEmail: orderInput.customerEmail,
      deliveryAddress: orderInput.deliveryAddress,
      deliveryMethod: orderInput.deliveryMethod,
      deliverySlot: orderInput.deliverySlot,
      items: orderItems,
      subtotalRetail: breakdown.subtotalRetail,
      supplierTotalPayout: breakdown.supplierTotalPayout,
      platformFee: breakdown.platformFee,
      deliveryFee: breakdown.deliveryFee,
      discountAmount: breakdown.discountAmount,
      totalAmount: breakdown.totalAmount,
      promoCode: orderInput.promoCode,
      currency: 'USD',
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: orderInput.paymentMethod === 'cod' ? 'unpaid' : 'paid',
      paymentReference: orderInput.paymentReference || (orderInput.paymentMethod === 'ecocash' ? `ECO-${Math.floor(100000 + Math.random() * 900000)}-ZW` : `CARD-${Math.floor(100000 + Math.random() * 900000)}`),
      status: 'placed',
      statusHistory: [
        {
          status: 'placed',
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          note: `Order placed via ${orderInput.paymentMethod.toUpperCase()} for delivery to ${orderInput.deliveryAddress.suburb}.`,
        },
      ],
      assignedCourier: {
        id: 'cour-1',
        name: 'Tinashe Moyo',
        phone: '+263 77 999 1234',
        vehiclePlate: 'AEU-4821 (Refrigerated Van)',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Credit suppliers' pending balance and log reservation ledger movements
    if (!this.state.stockMovements) this.state.stockMovements = [];
    orderItems.forEach((item) => {
      const supplier = this.state.suppliers.find((s) => s.id === item.supplierId);
      if (supplier) {
        supplier.payoutBalance += item.subtotalSupplier;
        supplier.totalSales += item.subtotalSupplier;
      }

      const prod = this.state.products.find((p) => p.id === item.productId);
      if (prod) {
        this.state.stockMovements.unshift({
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          movementNumber: `MOV-RES-${Math.floor(10000 + Math.random() * 90000)}`,
          productId: item.productId,
          productName: item.productName,
          supplierId: item.supplierId,
          supplierName: item.supplierName,
          movementType: 'ORDER_RESERVED',
          quantityIn: 0,
          quantityOut: item.quantity,
          unit: prod.unit,
          unitCost: prod.purchaseUnitCost || item.supplierUnitPrice,
          totalValue: Number(((prod.purchaseUnitCost || item.supplierUnitPrice) * item.quantity).toFixed(2)),
          previousPhysicalBalance: prod.physicalStock ?? 0,
          newPhysicalBalance: prod.physicalStock ?? 0,
          relatedReference: orderNumber,
          destinationLocationName: `${orderInput.deliveryAddress.suburb} (Pending Order)`,
          employeeResponsible: 'Order Placement Engine',
          timestamp: new Date().toISOString(),
          notes: `Stock reserved for customer order ${orderNumber}. Available inventory reduced.`,
        });
      }
    });

    this.state.orders.unshift(newOrder);
    this.saveState();
    return newOrder;
  }

  public updateOrderStatus(orderId: string, newStatus: OrderStatus, note?: string) {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (order) {
      const prevStatus = order.status;
      order.status = newStatus;
      order.updatedAt = new Date().toISOString();
      order.statusHistory.push({
        status: newStatus,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        note: note || `Order updated to ${newStatus.replace(/_/g, ' ')}.`,
      });

      // Deduct physical inventory when order is dispatched/delivered
      if (
        (newStatus === 'out_for_delivery' || newStatus === 'delivered' || newStatus === 'ready_for_collection') &&
        prevStatus !== 'out_for_delivery' &&
        prevStatus !== 'delivered' &&
        prevStatus !== 'ready_for_collection'
      ) {
        if (!this.state.stockMovements) this.state.stockMovements = [];
        order.items.forEach((item) => {
          const prod = this.state.products.find((p) => p.id === item.productId);
          if (prod) {
            const prevPhysical = prod.physicalStock ?? prod.stockQuantity ?? 0;
            prod.physicalStock = Math.max(0, prevPhysical - item.quantity);
            prod.reservedStock = Math.max(0, (prod.reservedStock || item.quantity) - item.quantity);
            prod.availableStock = Math.max(0, prod.physicalStock - prod.reservedStock);
            prod.stockQuantity = prod.availableStock;

            this.state.stockMovements.unshift({
              id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              movementNumber: `MOV-DISP-${Math.floor(10000 + Math.random() * 90000)}`,
              productId: item.productId,
              productName: item.productName,
              supplierId: item.supplierId,
              supplierName: item.supplierName,
              movementType: 'ORDER_DISPATCH',
              quantityIn: 0,
              quantityOut: item.quantity,
              unit: prod.unit,
              unitCost: prod.purchaseUnitCost || item.supplierUnitPrice,
              totalValue: Number(((prod.purchaseUnitCost || item.supplierUnitPrice) * item.quantity).toFixed(2)),
              previousPhysicalBalance: prevPhysical,
              newPhysicalBalance: prod.physicalStock,
              relatedReference: order.orderNumber,
              destinationLocationName: `${order.deliveryAddress.suburb} (Customer Delivery)`,
              employeeResponsible: 'Courier Dispatch Team',
              timestamp: new Date().toISOString(),
              notes: `Order ${order.orderNumber} dispatched for Harare fulfillment. Physical stock deducted.`,
            });
          }
        });
      } else if (newStatus === 'cancelled' && prevStatus !== 'cancelled') {
        // Release reservation back to sellable stock
        if (!this.state.stockMovements) this.state.stockMovements = [];
        order.items.forEach((item) => {
          const prod = this.state.products.find((p) => p.id === item.productId);
          if (prod) {
            prod.reservedStock = Math.max(0, (prod.reservedStock || 0) - item.quantity);
            prod.availableStock = Math.max(0, (prod.physicalStock ?? prod.stockQuantity) - prod.reservedStock);
            prod.stockQuantity = prod.availableStock;

            this.state.stockMovements.unshift({
              id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              movementNumber: `MOV-REL-${Math.floor(10000 + Math.random() * 90000)}`,
              productId: item.productId,
              productName: item.productName,
              movementType: 'RESERVATION_RELEASED',
              quantityIn: item.quantity,
              quantityOut: 0,
              unit: prod.unit,
              unitCost: prod.purchaseUnitCost || item.supplierUnitPrice,
              totalValue: Number(((prod.purchaseUnitCost || item.supplierUnitPrice) * item.quantity).toFixed(2)),
              previousPhysicalBalance: prod.physicalStock ?? 0,
              newPhysicalBalance: prod.physicalStock ?? 0,
              relatedReference: order.orderNumber,
              employeeResponsible: 'Order Management Service',
              timestamp: new Date().toISOString(),
              notes: `Order ${order.orderNumber} cancelled. Reserved stock restored to available inventory.`,
            });
          }
        });
      }

      this.saveState();
    }
  }

  public updateSupplierItemStatus(
    orderId: string,
    supplierId: string,
    newStatus: 'accepted' | 'preparing' | 'ready' | 'rejected'
  ) {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (order) {
      order.items.forEach((item) => {
        if (item.supplierId === supplierId) {
          item.status = newStatus;
        }
      });

      // Check if all items are ready or preparing
      const allAccepted = order.items.every((i) => i.status === 'accepted' || i.status === 'preparing' || i.status === 'ready');
      const allReady = order.items.every((i) => i.status === 'ready');

      if (allReady && order.status !== 'ready_for_collection' && order.status !== 'out_for_delivery' && order.status !== 'delivered') {
        order.status = 'ready_for_collection';
        order.statusHistory.push({
          status: 'ready_for_collection',
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          note: 'All farm suppliers have prepared and packed their items for consolidation.',
        });
      } else if (allAccepted && order.status === 'placed') {
        order.status = 'confirmed';
        order.statusHistory.push({
          status: 'confirmed',
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          note: 'Suppliers confirmed harvest availability.',
        });
      }

      this.saveState();
    }
  }

  public assignCourier(orderId: string, courier: { id: string; name: string; phone: string; vehiclePlate: string }) {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (order) {
      order.assignedCourier = courier;
      this.saveState();
    }
  }

  // ==========================================
  // INVENTORY MANAGEMENT & STOCK CONTROL ENGINE
  // ==========================================

  public getStorageLocations(): StorageLocation[] {
    return this.state.storageLocations || INITIAL_STORAGE_LOCATIONS;
  }

  public getStockBatches(): StockBatch[] {
    return this.state.stockBatches || INITIAL_STOCK_BATCHES;
  }

  public getStockMovements(): StockMovement[] {
    return this.state.stockMovements || INITIAL_STOCK_MOVEMENTS;
  }

  public getWastageRecords(): WastageRecord[] {
    return this.state.wastageRecords || INITIAL_WASTAGE_RECORDS;
  }

  public getStockReturns(): StockReturnRecord[] {
    return this.state.stockReturns || INITIAL_STOCK_RETURNS;
  }

  public getStocktakes(): StocktakeRecord[] {
    return this.state.stocktakes || INITIAL_STOCKTAKES;
  }

  public getInventoryRole(): InventoryRole {
    return this.state.inventoryRole || 'admin';
  }

  public setInventoryRole(role: InventoryRole) {
    this.state.inventoryRole = role;
    this.saveState();
  }

  // 1. Goods Received Note (GRN) / Stock In
  public receiveStock(input: {
    productId: string;
    supplierId?: string;
    quantity: number;
    unit: any;
    purchaseCostPerUnit: number;
    batchNumber?: string;
    expiryDate: string;
    storageLocationId: string;
    qualityInspectionStatus: 'passed' | 'conditional' | 'failed' | 'quarantined';
    receivingEmployee: string;
    deliveryNoteOrInvoiceRef?: string;
    notes?: string;
  }): { success: boolean; batch?: StockBatch; message: string } {
    const product = this.state.products.find((p) => p.id === input.productId);
    if (!product) {
      return { success: false, message: 'Product not found in catalog.' };
    }

    const location = this.state.storageLocations.find((l) => l.id === input.storageLocationId) || this.state.storageLocations[0];
    const supplier = this.state.suppliers.find((s) => s.id === (input.supplierId || product.supplierId));

    const batchNumber = input.batchNumber || `BATCH-2026-${new Date().toISOString().slice(5, 10).replace('-', '')}-${product.name.slice(0, 3).toUpperCase()}`;
    const prevPhysical = product.physicalStock ?? product.stockQuantity ?? 0;
    const newPhysical = prevPhysical + input.quantity;

    const newBatch: StockBatch = {
      id: `batch-${Date.now()}`,
      batchNumber,
      productId: product.id,
      productName: product.name,
      supplierId: supplier ? supplier.id : product.supplierId,
      supplierName: supplier ? supplier.businessName : product.supplierName,
      quantityReceived: input.quantity,
      quantityRemaining: input.quantity,
      quantityReserved: 0,
      unit: input.unit || product.unit,
      purchaseCostPerUnit: input.purchaseCostPerUnit,
      totalCost: Number((input.quantity * input.purchaseCostPerUnit).toFixed(2)),
      receivedAt: new Date().toISOString(),
      expiryDate: input.expiryDate,
      storageLocationId: location.id,
      storageLocationName: location.name,
      qualityInspectionStatus: input.qualityInspectionStatus,
      isQuarantined: input.qualityInspectionStatus === 'quarantined',
      deliveryNoteOrInvoiceRef: input.deliveryNoteOrInvoiceRef || `GRN-ZW-${Math.floor(1000 + Math.random() * 9000)}`,
      receivingEmployee: input.receivingEmployee || 'Inventory Team',
      notes: input.notes,
    };

    if (!this.state.stockBatches) this.state.stockBatches = [];
    this.state.stockBatches.unshift(newBatch);

    // Update Product Stock Level
    product.physicalStock = newPhysical;
    product.reservedStock = product.reservedStock || 0;
    product.availableStock = Math.max(0, product.physicalStock - product.reservedStock);
    product.stockQuantity = product.availableStock;
    product.purchaseUnitCost = input.purchaseCostPerUnit;
    if (!product.batchIds) product.batchIds = [];
    product.batchIds.unshift(newBatch.id);

    // Append to Immutable Movement Ledger
    if (!this.state.stockMovements) this.state.stockMovements = [];
    this.state.stockMovements.unshift({
      id: `mov-${Date.now()}`,
      movementNumber: `MOV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
      productId: product.id,
      productName: product.name,
      supplierId: supplier?.id,
      supplierName: supplier?.businessName,
      batchId: newBatch.id,
      batchNumber: newBatch.batchNumber,
      movementType: 'GOODS_RECEIVED',
      quantityIn: input.quantity,
      quantityOut: 0,
      unit: product.unit,
      unitCost: input.purchaseCostPerUnit,
      totalValue: Number((input.quantity * input.purchaseCostPerUnit).toFixed(2)),
      previousPhysicalBalance: prevPhysical,
      newPhysicalBalance: newPhysical,
      relatedReference: newBatch.deliveryNoteOrInvoiceRef,
      destinationLocationName: location.name,
      employeeResponsible: input.receivingEmployee,
      timestamp: new Date().toISOString(),
      notes: input.notes || `Stock received into ${location.name}. Quality inspection: ${input.qualityInspectionStatus.toUpperCase()}.`,
    });

    this.saveState();
    return { success: true, batch: newBatch, message: `Successfully received ${input.quantity} ${product.unit}s of ${product.name}.` };
  }

  // 2. Stock Out / Manual Goods Dispatched
  public dispatchStock(input: {
    productId: string;
    quantity: number;
    unit: any;
    reason: string;
    destination: string;
    orderReference?: string;
    employeeResponsible: string;
    notes?: string;
    batchId?: string;
  }): { success: boolean; message: string } {
    const product = this.state.products.find((p) => p.id === input.productId);
    if (!product) return { success: false, message: 'Product not found.' };

    const currentPhysical = product.physicalStock ?? product.stockQuantity ?? 0;
    if (currentPhysical < input.quantity) {
      return { success: false, message: `Cannot dispatch ${input.quantity} ${product.unit}s. Only ${currentPhysical} available physically.` };
    }

    const prevPhysical = currentPhysical;
    const newPhysical = Math.max(0, currentPhysical - input.quantity);
    product.physicalStock = newPhysical;
    product.availableStock = Math.max(0, product.physicalStock - (product.reservedStock || 0));
    product.stockQuantity = product.availableStock;

    // FEFO Batch Allocation
    let remainingToDeduct = input.quantity;
    if (this.state.stockBatches) {
      const activeBatches = this.state.stockBatches
        .filter((b) => b.productId === product.id && b.quantityRemaining > 0 && !b.isQuarantined)
        .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

      for (const b of activeBatches) {
        if (remainingToDeduct <= 0) break;
        const deduct = Math.min(b.quantityRemaining, remainingToDeduct);
        b.quantityRemaining -= deduct;
        remainingToDeduct -= deduct;
      }
    }

    const unitCost = product.purchaseUnitCost || product.supplierPrice;
    if (!this.state.stockMovements) this.state.stockMovements = [];
    this.state.stockMovements.unshift({
      id: `mov-${Date.now()}`,
      movementNumber: `MOV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
      productId: product.id,
      productName: product.name,
      supplierId: product.supplierId,
      movementType: 'ORDER_DISPATCH',
      quantityIn: 0,
      quantityOut: input.quantity,
      unit: product.unit,
      unitCost,
      totalValue: Number((input.quantity * unitCost).toFixed(2)),
      previousPhysicalBalance: prevPhysical,
      newPhysicalBalance: newPhysical,
      relatedReference: input.orderReference || `DISP-${Math.floor(1000 + Math.random() * 9000)}`,
      destinationLocationName: input.destination,
      employeeResponsible: input.employeeResponsible,
      timestamp: new Date().toISOString(),
      notes: `${input.reason}. ${input.notes || ''}`.trim(),
    });

    this.saveState();
    return { success: true, message: `Dispatched ${input.quantity} ${product.unit}s of ${product.name}.` };
  }

  // 3. Stock Loss & Wastage Recording
  public recordWastage(input: {
    productId: string;
    quantity: number;
    unit: any;
    reason: any;
    unitCost?: number;
    storageLocationId: string;
    employeeResponsible: string;
    batchId?: string;
    notes?: string;
  }): { success: boolean; wastage?: WastageRecord; message: string } {
    const product = this.state.products.find((p) => p.id === input.productId);
    if (!product) return { success: false, message: 'Product not found.' };

    const currentPhysical = product.physicalStock ?? product.stockQuantity ?? 0;
    if (currentPhysical < input.quantity) {
      return { success: false, message: `Cannot waste ${input.quantity}. Physical inventory is ${currentPhysical}.` };
    }

    const location = this.state.storageLocations.find((l) => l.id === input.storageLocationId) || this.state.storageLocations[0];
    const unitCost = input.unitCost || product.purchaseUnitCost || product.supplierPrice;
    const financialLoss = Number((input.quantity * unitCost).toFixed(2));
    const requiresApproval = financialLoss > 50;

    const prevPhysical = currentPhysical;
    const newPhysical = Math.max(0, currentPhysical - input.quantity);
    product.physicalStock = newPhysical;
    product.availableStock = Math.max(0, product.physicalStock - (product.reservedStock || 0));
    product.stockQuantity = product.availableStock;

    // Deduct batch remaining if specified
    if (input.batchId && this.state.stockBatches) {
      const b = this.state.stockBatches.find((item) => item.id === input.batchId);
      if (b) {
        b.quantityRemaining = Math.max(0, b.quantityRemaining - input.quantity);
      }
    }

    const wastageRecord: WastageRecord = {
      id: `wst-${Date.now()}`,
      wastageNumber: `WST-2026-${Math.floor(100 + Math.random() * 900)}`,
      productId: product.id,
      productName: product.name,
      supplierId: product.supplierId,
      supplierName: product.supplierName,
      batchId: input.batchId,
      quantity: input.quantity,
      unit: input.unit || product.unit,
      reason: input.reason,
      unitCost,
      financialLoss,
      date: new Date().toISOString(),
      employeeResponsible: input.employeeResponsible,
      storageLocationId: location.id,
      storageLocationName: location.name,
      approvalRequired: requiresApproval,
      status: requiresApproval ? 'pending_approval' : 'approved',
      approvedBy: requiresApproval ? undefined : `${input.employeeResponsible} (Auto-cleared under $50)`,
      notes: input.notes,
    };

    if (!this.state.wastageRecords) this.state.wastageRecords = [];
    this.state.wastageRecords.unshift(wastageRecord);

    // Ledger Movement
    if (!this.state.stockMovements) this.state.stockMovements = [];
    this.state.stockMovements.unshift({
      id: `mov-${Date.now()}`,
      movementNumber: `MOV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
      productId: product.id,
      productName: product.name,
      supplierId: product.supplierId,
      batchId: input.batchId,
      movementType: 'WASTAGE_LOSS',
      quantityIn: 0,
      quantityOut: input.quantity,
      unit: product.unit,
      unitCost,
      totalValue: financialLoss,
      previousPhysicalBalance: prevPhysical,
      newPhysicalBalance: newPhysical,
      relatedReference: wastageRecord.wastageNumber,
      sourceLocationName: location.name,
      employeeResponsible: input.employeeResponsible,
      timestamp: new Date().toISOString(),
      notes: `Wastage write-off: ${String(input.reason).replace(/_/g, ' ')}. ${input.notes || ''}`.trim(),
    });

    this.saveState();
    return {
      success: true,
      wastage: wastageRecord,
      message: `Recorded ${input.quantity} ${product.unit} loss ($${financialLoss.toFixed(2)}). ${requiresApproval ? 'Pending Admin Approval (>$50).' : 'Approved.'}`,
    };
  }

  public approveWastage(wastageId: string, adminName: string): boolean {
    if (!this.state.wastageRecords) return false;
    const w = this.state.wastageRecords.find((rec) => rec.id === wastageId);
    if (w) {
      w.status = 'approved';
      w.approvedBy = adminName;
      this.saveState();
      return true;
    }
    return false;
  }

  // 4. Stock Location Transfers
  public transferStock(input: {
    productId: string;
    quantity: number;
    sourceLocationId: string;
    destinationLocationId: string;
    employeeResponsible: string;
    batchId?: string;
    notes?: string;
  }): { success: boolean; message: string } {
    const product = this.state.products.find((p) => p.id === input.productId);
    if (!product) return { success: false, message: 'Product not found.' };

    const source = this.state.storageLocations.find((l) => l.id === input.sourceLocationId);
    const dest = this.state.storageLocations.find((l) => l.id === input.destinationLocationId);
    if (!source || !dest) return { success: false, message: 'Invalid source or destination location.' };

    if (source.id === dest.id) {
      return { success: false, message: 'Source and destination locations must be different.' };
    }

    if (input.batchId && this.state.stockBatches) {
      const b = this.state.stockBatches.find((item) => item.id === input.batchId);
      if (b) {
        b.storageLocationId = dest.id;
        b.storageLocationName = dest.name;
      }
    }

    const unitCost = product.purchaseUnitCost || product.supplierPrice;
    if (!this.state.stockMovements) this.state.stockMovements = [];
    this.state.stockMovements.unshift({
      id: `mov-${Date.now()}`,
      movementNumber: `MOV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
      productId: product.id,
      productName: product.name,
      supplierId: product.supplierId,
      batchId: input.batchId,
      movementType: 'LOCATION_TRANSFER',
      quantityIn: input.quantity,
      quantityOut: input.quantity,
      unit: product.unit,
      unitCost,
      totalValue: Number((input.quantity * unitCost).toFixed(2)),
      previousPhysicalBalance: product.physicalStock ?? 0,
      newPhysicalBalance: product.physicalStock ?? 0,
      relatedReference: `TRF-${Math.floor(1000 + Math.random() * 9000)}`,
      sourceLocationName: source.name,
      destinationLocationName: dest.name,
      employeeResponsible: input.employeeResponsible,
      timestamp: new Date().toISOString(),
      notes: `Transferred from ${source.name} to ${dest.name}. ${input.notes || ''}`.trim(),
    });

    this.saveState();
    return { success: true, message: `Transferred ${input.quantity} ${product.unit}s to ${dest.name}.` };
  }

  // 5. Customer & Supplier Stock Returns
  public recordStockReturn(input: {
    orderId?: string;
    orderNumber?: string;
    productId: string;
    quantity: number;
    unit: any;
    returnSource: 'customer' | 'supplier';
    partyName: string;
    returnReason: string;
    productCondition: 'good_condition' | 'damaged' | 'pending_inspection';
    disposition: 'return_to_available_inventory' | 'write_off_as_waste' | 'quarantine_for_audit';
    inspectedBy: string;
    inspectionNotes?: string;
  }): { success: boolean; returnRecord?: StockReturnRecord; message: string } {
    const product = this.state.products.find((p) => p.id === input.productId);
    if (!product) return { success: false, message: 'Product not found.' };

    const returnRecord: StockReturnRecord = {
      id: `ret-${Date.now()}`,
      returnNumber: `RET-2026-${Math.floor(100 + Math.random() * 900)}`,
      orderId: input.orderId,
      orderNumber: input.orderNumber,
      productId: product.id,
      productName: product.name,
      supplierId: product.supplierId,
      supplierName: product.supplierName,
      quantity: input.quantity,
      unit: input.unit || product.unit,
      returnSource: input.returnSource,
      partyName: input.partyName,
      returnReason: input.returnReason,
      productCondition: input.productCondition,
      disposition: input.disposition,
      inspectedBy: input.inspectedBy,
      inspectionNotes: input.inspectionNotes,
      date: new Date().toISOString(),
      status: input.disposition === 'quarantine_for_audit' ? 'in_quarantine' : 'completed',
    };

    if (!this.state.stockReturns) this.state.stockReturns = [];
    this.state.stockReturns.unshift(returnRecord);

    const prevPhysical = product.physicalStock ?? product.stockQuantity ?? 0;
    const unitCost = product.purchaseUnitCost || product.supplierPrice;

    if (input.disposition === 'return_to_available_inventory') {
      // Restore physical and available stock only if certified good condition
      product.physicalStock = prevPhysical + input.quantity;
      product.availableStock = Math.max(0, product.physicalStock - (product.reservedStock || 0));
      product.stockQuantity = product.availableStock;

      if (!this.state.stockMovements) this.state.stockMovements = [];
      this.state.stockMovements.unshift({
        id: `mov-${Date.now()}`,
        movementNumber: `MOV-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        productId: product.id,
        productName: product.name,
        movementType: input.returnSource === 'customer' ? 'CUSTOMER_RETURN' : 'SUPPLIER_RETURN',
        quantityIn: input.quantity,
        quantityOut: 0,
        unit: product.unit,
        unitCost,
        totalValue: Number((input.quantity * unitCost).toFixed(2)),
        previousPhysicalBalance: prevPhysical,
        newPhysicalBalance: product.physicalStock,
        relatedReference: returnRecord.returnNumber,
        employeeResponsible: input.inspectedBy,
        timestamp: new Date().toISOString(),
        notes: `Returned goods inspected: Good Condition. Returned to sellable stock.`,
      });
    } else if (input.disposition === 'write_off_as_waste') {
      // Record directly into wastage log
      if (!this.state.wastageRecords) this.state.wastageRecords = [];
      this.state.wastageRecords.unshift({
        id: `wst-${Date.now()}`,
        wastageNumber: `WST-RET-${Math.floor(100 + Math.random() * 900)}`,
        productId: product.id,
        productName: product.name,
        quantity: input.quantity,
        unit: product.unit,
        reason: 'damaged_packaging',
        unitCost,
        financialLoss: Number((input.quantity * unitCost).toFixed(2)),
        date: new Date().toISOString(),
        employeeResponsible: input.inspectedBy,
        storageLocationId: product.primaryLocationId || 'loc-central',
        storageLocationName: product.primaryLocationName || 'Central Warehouse',
        approvalRequired: false,
        status: 'approved',
        approvedBy: input.inspectedBy,
        notes: `Customer return damaged in transit: ${input.returnReason}`,
      });
    }

    this.saveState();
    return {
      success: true,
      returnRecord,
      message: `Recorded return for ${input.quantity} ${product.unit}s (${input.disposition.replace(/_/g, ' ')}).`,
    };
  }

  // 6. Physical Stocktake & Variance Reconciliation
  public submitStocktake(input: {
    locationId: string;
    conductedBy: string;
    notes?: string;
    items: Array<{
      productId: string;
      productName: string;
      sku: string;
      categoryName: string;
      unit: any;
      systemStock: number;
      countedStock: number;
      variance: number;
      unitCost: number;
      varianceFinancialValue: number;
      reason?: string;
    }>;
  }): { success: boolean; stocktake?: StocktakeRecord; message: string } {
    const location = this.state.storageLocations.find((l) => l.id === input.locationId) || this.state.storageLocations[0];
    const totalVarianceUnits = input.items.reduce((sum, item) => sum + item.variance, 0);
    const totalVarianceValue = Number(input.items.reduce((sum, item) => sum + item.varianceFinancialValue, 0).toFixed(2));

    const stocktakeRecord: StocktakeRecord = {
      id: `stk-${Date.now()}`,
      stocktakeNumber: `STK-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      locationId: location.id,
      locationName: location.name,
      date: new Date().toISOString().split('T')[0],
      conductedBy: input.conductedBy,
      approvedBy: 'Administrator Approved Audit',
      status: 'reconciled',
      items: input.items,
      totalVarianceUnits,
      totalVarianceValue,
      notes: input.notes,
    };

    if (!this.state.stocktakes) this.state.stocktakes = [];
    this.state.stocktakes.unshift(stocktakeRecord);

    // Apply reconciliations to product catalog & ledger
    input.items.forEach((item) => {
      const product = this.state.products.find((p) => p.id === item.productId);
      if (product && item.variance !== 0) {
        const prevPhysical = product.physicalStock ?? product.stockQuantity ?? 0;
        product.physicalStock = item.countedStock;
        product.availableStock = Math.max(0, product.physicalStock - (product.reservedStock || 0));
        product.stockQuantity = product.availableStock;

        if (!this.state.stockMovements) this.state.stockMovements = [];
        this.state.stockMovements.unshift({
          id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          movementNumber: `MOV-STK-${Math.floor(10000 + Math.random() * 90000)}`,
          productId: product.id,
          productName: product.name,
          movementType: 'STOCKTAKE_ADJUSTMENT',
          quantityIn: item.variance > 0 ? item.variance : 0,
          quantityOut: item.variance < 0 ? Math.abs(item.variance) : 0,
          unit: product.unit,
          unitCost: item.unitCost,
          totalValue: Math.abs(item.varianceFinancialValue),
          previousPhysicalBalance: prevPhysical,
          newPhysicalBalance: item.countedStock,
          relatedReference: stocktakeRecord.stocktakeNumber,
          destinationLocationName: location.name,
          employeeResponsible: input.conductedBy,
          timestamp: new Date().toISOString(),
          notes: `Reconciliation adjustment (${item.variance > 0 ? '+' : ''}${item.variance}). Reason: ${item.reason || 'Physical count variance audit'}`,
        });
      }
    });

    this.saveState();
    return {
      success: true,
      stocktake: stocktakeRecord,
      message: `Stocktake reconciled for ${location.name}. Net variance: ${totalVarianceUnits > 0 ? '+' : ''}${totalVarianceUnits} units ($${totalVarianceValue.toFixed(2)}).`,
    };
  }

  // 7. Transaction Reversal for Immutable Movement Ledger
  public reverseStockMovement(movementId: string, reason: string, employee: string): { success: boolean; message: string } {
    if (!this.state.stockMovements) return { success: false, message: 'Ledger empty' };
    const original = this.state.stockMovements.find((m) => m.id === movementId);
    if (!original) return { success: false, message: 'Movement record not found' };
    if (original.isReversed) return { success: false, message: 'This movement has already been reversed.' };

    const product = this.state.products.find((p) => p.id === original.productId);
    if (!product) return { success: false, message: 'Associated product not found' };

    original.isReversed = true;
    original.reversalReason = reason;

    // Invert the physical quantity effect
    const prevPhysical = product.physicalStock ?? product.stockQuantity ?? 0;
    let newPhysical = prevPhysical;
    let reversedIn = 0;
    let reversedOut = 0;

    if (original.quantityIn > 0) {
      // Original added stock -> reversal removes it
      newPhysical = Math.max(0, prevPhysical - original.quantityIn);
      reversedOut = original.quantityIn;
    } else if (original.quantityOut > 0) {
      // Original removed stock -> reversal restores it
      newPhysical = prevPhysical + original.quantityOut;
      reversedIn = original.quantityOut;
    }

    product.physicalStock = newPhysical;
    product.availableStock = Math.max(0, product.physicalStock - (product.reservedStock || 0));
    product.stockQuantity = product.availableStock;

    const reversalMovement: StockMovement = {
      id: `mov-${Date.now()}`,
      movementNumber: `REV-${original.movementNumber}`,
      productId: product.id,
      productName: product.name,
      supplierId: original.supplierId,
      movementType: 'TRANSACTION_REVERSAL',
      quantityIn: reversedIn,
      quantityOut: reversedOut,
      unit: product.unit,
      unitCost: original.unitCost,
      totalValue: original.totalValue,
      previousPhysicalBalance: prevPhysical,
      newPhysicalBalance: newPhysical,
      relatedReference: original.movementNumber,
      employeeResponsible: employee,
      timestamp: new Date().toISOString(),
      notes: `Reversal of ${original.movementNumber}. Reason: ${reason}`,
      isReversed: false,
      reversedByMovementId: original.id,
    };

    original.reversedByMovementId = reversalMovement.id;
    this.state.stockMovements.unshift(reversalMovement);

    this.saveState();
    return { success: true, message: `Reversal ${reversalMovement.movementNumber} recorded. Inventory balance restored.` };
  }

  // 8. Batch Quarantine
  public quarantineBatch(batchId: string, isQuarantined: boolean, reason?: string): boolean {
    if (!this.state.stockBatches) return false;
    const b = this.state.stockBatches.find((item) => item.id === batchId);
    if (!b) return false;

    b.isQuarantined = isQuarantined;
    b.qualityInspectionStatus = isQuarantined ? 'quarantined' : 'passed';
    if (reason) b.quarantineReason = reason;

    const product = this.state.products.find((p) => p.id === b.productId);
    if (product) {
      // Recalculate available stock from unquarantined batches if platform owned
      const remainingQuarantined = this.state.stockBatches
        .filter((item) => item.productId === product.id && item.isQuarantined)
        .reduce((sum, item) => sum + item.quantityRemaining, 0);

      const physical = product.physicalStock ?? product.stockQuantity ?? 0;
      product.availableStock = Math.max(0, physical - (product.reservedStock || 0) - remainingQuarantined);
      product.stockQuantity = product.availableStock;
    }

    this.saveState();
    return true;
  }

  // Reset to default seed data if needed
  public resetToFactorySeeds() {
    const enrichedProducts = INITIAL_PRODUCTS.map((p, idx) => enrichProductWithInventory(p, idx));

    this.state = {
      categories: INITIAL_CATEGORIES,
      suppliers: INITIAL_SUPPLIERS,
      products: enrichedProducts,
      orders: INITIAL_ORDERS,
      settings: INITIAL_PLATFORM_SETTINGS,
      users: INITIAL_USERS,
      currentUser: INITIAL_USERS[0],
      storageLocations: INITIAL_STORAGE_LOCATIONS,
      stockBatches: INITIAL_STOCK_BATCHES,
      stockMovements: INITIAL_STOCK_MOVEMENTS,
      wastageRecords: INITIAL_WASTAGE_RECORDS,
      stockReturns: INITIAL_STOCK_RETURNS,
      stocktakes: INITIAL_STOCKTAKES,
      inventoryRole: 'admin',
    };
    this.saveState();
  }
}

export const marketplaceStore = new MarketplaceStore();

