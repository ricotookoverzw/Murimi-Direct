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
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_SUPPLIERS,
  INITIAL_PRODUCTS,
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_USERS,
} from '../data/seedData';

const STORAGE_KEY = 'murimidirect_db_v1';

interface DatabaseState {
  categories: Category[];
  suppliers: Supplier[];
  products: Product[];
  orders: Order[];
  settings: PlatformSettings;
  users: User[];
  currentUser: User;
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
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read from persistent store, initializing with seeds', e);
    }

    return {
      categories: INITIAL_CATEGORIES,
      suppliers: INITIAL_SUPPLIERS,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      settings: INITIAL_PLATFORM_SETTINGS,
      users: INITIAL_USERS,
      currentUser: INITIAL_USERS[0], // default customer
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
  }): Supplier {
    const newSupplier: Supplier = {
      id: `sup-${Date.now()}`,
      userId: `user-sup-${Date.now()}`,
      ...data,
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

  public requestSupplierPayout(supplierId: string, amount: number): boolean {
    const supplier = this.state.suppliers.find((s) => s.id === supplierId);
    if (supplier && supplier.payoutBalance >= amount) {
      supplier.payoutBalance -= amount;
      this.saveState();
      return true;
    }
    return false;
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

      // Decrement product stock in database
      const prod = this.state.products.find((p) => p.id === cartItem.productId);
      if (prod) {
        prod.stockQuantity = Math.max(0, prod.stockQuantity - cartItem.quantity);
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

    // Credit suppliers' pending balance
    orderItems.forEach((item) => {
      const supplier = this.state.suppliers.find((s) => s.id === item.supplierId);
      if (supplier) {
        supplier.payoutBalance += item.subtotalSupplier;
        supplier.totalSales += item.subtotalSupplier;
      }
    });

    this.state.orders.unshift(newOrder);
    this.saveState();
    return newOrder;
  }

  public updateOrderStatus(orderId: string, newStatus: OrderStatus, note?: string) {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (order) {
      order.status = newStatus;
      order.updatedAt = new Date().toISOString();
      order.statusHistory.push({
        status: newStatus,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        note: note || `Order updated to ${newStatus.replace(/_/g, ' ')}.`,
      });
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

  // Reset to default seed data if needed
  public resetToFactorySeeds() {
    this.state = {
      categories: INITIAL_CATEGORIES,
      suppliers: INITIAL_SUPPLIERS,
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      settings: INITIAL_PLATFORM_SETTINGS,
      users: INITIAL_USERS,
      currentUser: INITIAL_USERS[0],
    };
    this.saveState();
  }
}

export const marketplaceStore = new MarketplaceStore();
