import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Category,
  Supplier,
  Product,
  Order,
  CartItem,
  Role,
  User,
  QuantityOption,
  PlatformSettings,
} from '../types';
import { marketplaceStore } from '../services/marketplaceStore';

interface Toast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface MarketplaceContextType {
  // Store Data
  categories: Category[];
  suppliers: Supplier[];
  products: Product[];
  orders: Order[];
  settings: PlatformSettings;
  currentUser: User;

  // Active Role & View
  currentRole: Role;
  setCurrentRole: (role: Role, supplierId?: string) => void;
  activeSupplierId: string;
  setActiveSupplierId: (id: string) => void;
  activeSupplier: Supplier | undefined;

  // Location & Currency
  selectedSuburb: string;
  setSelectedSuburb: (suburb: string) => void;
  currencyMode: 'USD' | 'ZiG';
  toggleCurrencyMode: () => void;
  formatPrice: (amountInUSD: number) => string;

  // Cart Management
  cart: CartItem[];
  addToCart: (product: Product, selectedOption: QuantityOption, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  promoCode: string;
  setPromoCode: (code: string) => void;
  cartBreakdown: ReturnType<typeof marketplaceStore.calculateCartBreakdown>;

  // Modals & Navigation
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  selectedProductForDetail: Product | null;
  setSelectedProductForDetail: (product: Product | null) => void;
  activeTrackingOrderId: string | null;
  setActiveTrackingOrderId: (orderId: string | null) => void;
  isAccountModalOpen: boolean;
  setIsAccountModalOpen: (open: boolean) => void;
  isSupplierRegisterOpen: boolean;
  setIsSupplierRegisterOpen: (open: boolean) => void;
  activeTab: 'shop' | 'suppliers' | 'boxes' | 'orders' | 'portal' | 'admin';
  setActiveTab: (tab: 'shop' | 'suppliers' | 'boxes' | 'orders' | 'portal' | 'admin') => void;

  // Toasts
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;

  // Store action triggers
  createOrder: (orderData: Parameters<typeof marketplaceStore.createOrder>[0]) => Order;
  updateOrderStatus: (orderId: string, status: any, note?: string) => void;
  updateSupplierItemStatus: (orderId: string, supplierId: string, status: any) => void;
  addProduct: (productData: any) => Product;
  updateProduct: (id: string, updates: any) => void;
  deleteProduct: (id: string) => void;
  toggleProductAvailability: (id: string) => void;
  updateCategoryMargin: (categoryId: string, margin: number) => void;
  verifySupplier: (supplierId: string, status: 'verified' | 'rejected') => void;
  registerSupplier: (data: any) => Supplier;
  requestSupplierPayout: (supplierId: string, amount: number) => boolean;
  resetData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export const MarketplaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState(marketplaceStore.getState());
  const [currentRole, setCurrentRoleState] = useState<Role>(state.currentUser.role);
  const [activeSupplierId, setActiveSupplierId] = useState<string>(
    state.currentUser.supplierId || state.suppliers[0]?.id || ''
  );
  const [selectedSuburb, setSelectedSuburb] = useState<string>('Borrowdale');
  const [currencyMode, setCurrencyMode] = useState<'USD' | 'ZiG'>('USD');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('murimidirect_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState<string>('');

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string | null>(null);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState<boolean>(false);
  const [isSupplierRegisterOpen, setIsSupplierRegisterOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'shop' | 'suppliers' | 'boxes' | 'orders' | 'portal' | 'admin'>('shop');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sync store changes
  useEffect(() => {
    const unsubscribe = marketplaceStore.subscribe(() => {
      setState({ ...marketplaceStore.getState() });
    });
    return unsubscribe;
  }, []);

  // Save cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem('murimidirect_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('Could not save cart', e);
    }
  }, [cart]);

  const showToast = (message: string, type: Toast['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const setCurrentRole = (role: Role, supplierId?: string) => {
    marketplaceStore.switchRole(role, supplierId);
    setCurrentRoleState(role);
    if (role === 'supplier') {
      const sId = supplierId || marketplaceStore.getCurrentUser().supplierId || state.suppliers[0]?.id;
      if (sId) setActiveSupplierId(sId);
      setActiveTab('portal');
    } else if (role === 'admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('shop');
    }
    showToast(`Switched to ${role.toUpperCase()} View`, 'info');
  };

  const toggleCurrencyMode = () => {
    setCurrencyMode((prev) => (prev === 'USD' ? 'ZiG' : 'USD'));
  };

  const formatPrice = (amountInUSD: number): string => {
    if (currencyMode === 'ZiG') {
      const zig = amountInUSD * state.settings.zigExchangeRateEstimate;
      return `ZiG ${zig.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `$${amountInUSD.toFixed(2)}`;
  };

  // Cart operations
  const addToCart = (product: Product, selectedOption: QuantityOption, quantity = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.selectedOption.label === selectedOption.label
      );

      // Price calculation for this option
      const unitPrice = Number((product.retailPrice * selectedOption.multiplier).toFixed(2));
      const supplierPrice = Number((product.supplierPrice * selectedOption.multiplier).toFixed(2));

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            product,
            quantity,
            selectedOption,
            unitPrice,
            supplierPrice,
          },
        ];
      }
    });

    showToast(`Added ${quantity} × ${product.name} (${selectedOption.label}) to cart`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartBreakdown = marketplaceStore.calculateCartBreakdown(cart, selectedSuburb, promoCode);

  const activeSupplier = state.suppliers.find((s) => s.id === activeSupplierId);

  return (
    <MarketplaceContext.Provider
      value={{
        categories: state.categories,
        suppliers: state.suppliers,
        products: state.products,
        orders: state.orders,
        settings: state.settings,
        currentUser: state.currentUser,

        currentRole,
        setCurrentRole,
        activeSupplierId,
        setActiveSupplierId,
        activeSupplier,

        selectedSuburb,
        setSelectedSuburb,
        currencyMode,
        toggleCurrencyMode,
        formatPrice,

        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        promoCode,
        setPromoCode,
        cartBreakdown,

        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedProductForDetail,
        setSelectedProductForDetail,
        activeTrackingOrderId,
        setActiveTrackingOrderId,
        isAccountModalOpen,
        setIsAccountModalOpen,
        isSupplierRegisterOpen,
        setIsSupplierRegisterOpen,
        activeTab,
        setActiveTab,

        toasts,
        showToast,

        createOrder: (orderData) => {
          const newOrder = marketplaceStore.createOrder(orderData);
          clearCart();
          showToast(`Order ${newOrder.orderNumber} successfully placed!`, 'success');
          setActiveTrackingOrderId(newOrder.id);
          return newOrder;
        },
        updateOrderStatus: (id, status, note) => {
          marketplaceStore.updateOrderStatus(id, status, note);
          showToast(`Order status updated to ${status}`);
        },
        updateSupplierItemStatus: (orderId, supplierId, status) => {
          marketplaceStore.updateSupplierItemStatus(orderId, supplierId, status);
          showToast(`Item status updated to ${status}`);
        },
        addProduct: (data) => {
          const prod = marketplaceStore.addProduct(data);
          showToast(`Product "${prod.name}" listed successfully!`);
          return prod;
        },
        updateProduct: (id, updates) => {
          marketplaceStore.updateProduct(id, updates);
          showToast('Product updated');
        },
        deleteProduct: (id) => {
          marketplaceStore.deleteProduct(id);
          showToast('Product removed');
        },
        toggleProductAvailability: (id) => {
          marketplaceStore.toggleProductAvailability(id);
          showToast('Availability status toggled');
        },
        updateCategoryMargin: (categoryId, margin) => {
          marketplaceStore.updateCategoryMargin(categoryId, margin);
          showToast(`Category margin updated to ${margin}%`);
        },
        verifySupplier: (supplierId, status) => {
          marketplaceStore.verifySupplier(supplierId, status);
          showToast(`Supplier verification set to ${status}`);
        },
        registerSupplier: (data) => {
          const sup = marketplaceStore.registerSupplier(data);
          showToast(`Supplier application submitted for ${sup.businessName}`);
          return sup;
        },
        requestSupplierPayout: (supplierId, amount) => {
          const ok = marketplaceStore.requestSupplierPayout(supplierId, amount);
          if (ok) {
            showToast(`Payout request of $${amount.toFixed(2)} submitted to EcoCash`);
          } else {
            showToast('Insufficient balance for payout request', 'error');
          }
          return ok;
        },
        resetData: () => {
          marketplaceStore.resetToFactorySeeds();
          showToast('Database reset to fresh seeds');
        },
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
