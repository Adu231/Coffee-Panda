import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  User,
  UserRole,
  Category,
  Product,
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  Offer,
  KitchenStaffMember,
  CafeSettings,
  AppNotification,
  DeliveryLocation,
  ProductCustomization,
} from '../types';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  DEMO_USERS,
  INITIAL_OFFERS,
  INITIAL_STAFF,
  INITIAL_CAFE_SETTINGS,
  INITIAL_ORDERS,
} from '../data/initialData';
import {
  getCategoriesApi,
  createCategoryApi,
  updateCategoryApi,
  deleteCategoryApi,
  getProductsApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  toggleProductAvailabilityApi,
  getOffersApi,
  createOfferApi,
  getSettingsApi,
  updateSettingsApi,
  createOrderApi,
  updateOrderStatusApi,
  createStaffApi,
  registerCustomerApi,
  loginApi,
  setAuthToken,
} from '../services/api';

// Simple synthetic chime using Web Audio API
function playChime(type: 'placed' | 'accepted' | 'ready' | 'notification') {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'placed' || type === 'notification') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === 'accepted') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'ready') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, now); // E5
      osc.frequency.setValueAtTime(880, now + 0.12); // A5
      osc.frequency.setValueAtTime(1046.5, now + 0.24); // C6
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now);
      osc.stop(now + 0.55);
    }
  } catch {
    // Audio might be blocked until user gesture, safe to ignore
  }
}

interface CafeContextType {
  // Auth & Role
  currentUser: User | null;
  currentRole: UserRole;
  isLoggedIn: boolean;
  loginAs: (role: UserRole) => void;
  loginWithCredentials: (email: string, password?: string, role?: UserRole) => Promise<boolean>;
  registerCustomer: (name: string, email: string, phone: string, password?: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole) => void;

  // Data Collections
  categories: Category[];
  products: Product[];
  offers: Offer[];
  orders: Order[];
  staffList: KitchenStaffMember[];
  cafeSettings: CafeSettings;
  notifications: AppNotification[];

  // Customer Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, customization?: ProductCustomization) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, newQuantity: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartDiscount: number;
  cartDeliveryFee: number;
  cartTotal: number;

  // Delivery Location
  deliveryLocation: DeliveryLocation;
  setDeliveryLocation: (location: DeliveryLocation) => void;
  savedAddresses: DeliveryLocation[];
  addSavedAddress: (location: DeliveryLocation) => void;

  // Order Placement & Lifecycle
  activeTrackOrderId: string | null;
  setActiveTrackOrderId: (orderId: string | null) => void;
  placeOrder: (notes?: string) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  rejectOrder: (orderId: string, reason: string) => void;
  getOrderById: (orderId: string) => Order | undefined;

  // Product Pricing Helper with Offers applied
  getProductEffectivePrice: (product: Product) => { originalPrice: number; finalPrice: number; discountPercent: number; activeOffer?: Offer };

  // Admin Actions - Menu
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductAvailability: (id: string) => void;
  updateProductPrice: (id: string, newPrice: number) => void;

  // Admin Actions - Categories
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  toggleCategoryActive: (id: string) => void;

  // Admin Actions - Offers
  addOffer: (offer: Omit<Offer, 'id'>) => void;
  updateOffer: (id: string, updates: Partial<Offer>) => void;
  deleteOffer: (id: string) => void;
  toggleOfferActive: (id: string) => void;

  // Admin Actions - Staff
  addStaff: (staff: Omit<KitchenStaffMember, 'id'>) => void;
  toggleStaffActive: (id: string) => void;

  // Admin Actions - Settings
  updateCafeSettings: (settings: Partial<CafeSettings>) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  activeToast: AppNotification | null;
  dismissToast: () => void;

  // Reset demo state
  resetToInitialDemoState: () => void;
}

const CafeContext = createContext<CafeContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'coffee_panda_v1_';

export const CafeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Auth state
  const [currentRole, setCurrentRole] = useState<UserRole>('CUSTOMER');
  const [currentUser, setCurrentUser] = useState<User | null>(DEMO_USERS.customer);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}isLoggedIn`);
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}isLoggedIn`, JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  // Entities
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}categories`);
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}products`);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [offers, setOffers] = useState<Offer[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}offers`);
    return saved ? JSON.parse(saved) : INITIAL_OFFERS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}orders`);
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [staffList, setStaffList] = useState<KitchenStaffMember[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}staff`);
    return saved ? JSON.parse(saved) : INITIAL_STAFF;
  });

  const [cafeSettings, setCafeSettings] = useState<CafeSettings>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}settings`);
    return saved ? JSON.parse(saved) : INITIAL_CAFE_SETTINGS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  // Customer Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTrackOrderId, setActiveTrackOrderId] = useState<string | null>('CP-1000');

  // Customer Delivery Location
  const [deliveryLocation, setDeliveryLocation] = useState<DeliveryLocation>({
    address: 'Plot 12, Shantiniketan Colony, Main Road, Dharashiv, Maharashtra 413501',
    landmark: 'Near Civil Hospital',
    city: 'Dharashiv',
    latitude: 18.1885,
    longitude: 76.0430,
    type: 'Home',
  });

  const [savedAddresses, setSavedAddresses] = useState<DeliveryLocation[]>([
    {
      address: 'Plot 12, Shantiniketan Colony, Main Road, Dharashiv, Maharashtra 413501',
      landmark: 'Near Civil Hospital',
      city: 'Dharashiv',
      latitude: 18.1885,
      longitude: 76.0430,
      type: 'Home',
    },
  ]);

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}categories`, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}products`, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}offers`, JSON.stringify(offers));
  }, [offers]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}orders`, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}staff`, JSON.stringify(staffList));
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}settings`, JSON.stringify(cafeSettings));
  }, [cafeSettings]);

  // Initial fetch from backend REST API
  useEffect(() => {
    async function loadBackendData() {
      try {
        const [catRes, prodRes, setRes, offRes] = await Promise.allSettled([
          getCategoriesApi(),
          getProductsApi(),
          getSettingsApi(),
          getOffersApi(),
        ]);

        if (catRes.status === 'fulfilled' && catRes.value && catRes.value.success && catRes.value.categories?.length > 0) {
          setCategories(catRes.value.categories);
        }
        if (prodRes.status === 'fulfilled' && prodRes.value && prodRes.value.success && prodRes.value.products?.length > 0) {
          setProducts(prodRes.value.products);
        }
        if (setRes.status === 'fulfilled' && setRes.value && setRes.value.success && setRes.value.settings) {
          setCafeSettings(prev => ({ ...prev, ...setRes.value.settings }));
        }
        if (offRes.status === 'fulfilled' && offRes.value && offRes.value.success && offRes.value.offers?.length > 0) {
          setOffers(offRes.value.offers);
        }
      } catch (_) {
        // Fallback to local state / initial data
      }
    }
    loadBackendData();
  }, []);

  // Toast timeout
  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(() => {
      setActiveToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [activeToast]);

  // Push Notification Helper
  const triggerNotification = useCallback((
    recipientRole: UserRole | 'ALL',
    title: string,
    message: string,
    type: AppNotification['type'],
    orderId?: string
  ) => {
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      recipientRole,
      title,
      message,
      type,
      orderId,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setNotifications(prev => [newNotif, ...prev]);

    // Show toast if relevant to current user view or broadcast
    if (recipientRole === 'ALL' || recipientRole === currentRole) {
      setActiveToast(newNotif);
      if (type === 'ORDER_PLACED') playChime('placed');
      else if (type === 'ORDER_ACCEPTED') playChime('accepted');
      else if (type === 'ORDER_READY') playChime('ready');
      else playChime('notification');
    }
  }, [currentRole]);

  // Dynamic Product Price calculation taking active offers into account
  const getProductEffectivePrice = useCallback((product: Product) => {
    let discountPercent = product.discountPercent || 0;
    let matchingOffer: Offer | undefined;

    // Check if there is an active offer applicable
    const activeOffers = offers.filter(o => o.isActive);
    for (const offer of activeOffers) {
      if (offer.targetType === 'ALL') {
        if (offer.discountPercent > discountPercent) {
          discountPercent = offer.discountPercent;
          matchingOffer = offer;
        }
      } else if (offer.targetType === 'CATEGORY' && offer.targetCategoryId === product.categoryId) {
        if (offer.discountPercent > discountPercent) {
          discountPercent = offer.discountPercent;
          matchingOffer = offer;
        }
      } else if (offer.targetType === 'PRODUCT' && offer.targetProductId === product.id) {
        if (offer.discountPercent > discountPercent) {
          discountPercent = offer.discountPercent;
          matchingOffer = offer;
        }
      }
    }

    const originalPrice = product.price;
    const finalPrice = discountPercent > 0 
      ? Math.round(originalPrice * (1 - discountPercent / 100))
      : originalPrice;

    return {
      originalPrice,
      finalPrice,
      discountPercent,
      activeOffer: matchingOffer,
    };
  }, [offers]);

  // Cart Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      // Look up current product price from store so admin price changes immediately update cart!
      const currentProduct = products.find(p => p.id === item.productId) || item.product;
      const { finalPrice } = getProductEffectivePrice(currentProduct);
      return sum + finalPrice * item.quantity;
    }, 0);
  }, [cart, products, getProductEffectivePrice]);

  const cartDiscount = useMemo(() => {
    return cart.reduce((sum, item) => {
      const currentProduct = products.find(p => p.id === item.productId) || item.product;
      const { originalPrice, finalPrice } = getProductEffectivePrice(currentProduct);
      return sum + (originalPrice - finalPrice) * item.quantity;
    }, 0);
  }, [cart, products, getProductEffectivePrice]);

  const cartDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    if (cartSubtotal >= cafeSettings.freeDeliveryThreshold) return 0;
    return cafeSettings.standardDeliveryFee;
  }, [cart.length, cartSubtotal, cafeSettings.freeDeliveryThreshold, cafeSettings.standardDeliveryFee]);

  const cartTotal = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal + cartDeliveryFee;
  }, [cart.length, cartSubtotal, cartDeliveryFee]);

  // Cart Operations
  const addToCart = useCallback((product: Product, quantity: number = 1, customization?: ProductCustomization) => {
    // Check if product is available
    if (!product.isAvailable) {
      triggerNotification('CUSTOMER', 'Item Unavailable', `${product.name} is currently out of stock.`, 'SYSTEM');
      return;
    }

    const { finalPrice } = getProductEffectivePrice(product);
    const cartItemId = `${product.id}_${customization?.temperature || 'std'}_${customization?.milk || 'std'}_${customization?.sugar || 'std'}`;

    setCart(prev => {
      const existing = prev.find(item => item.id === cartItemId);
      if (existing) {
        return prev.map(item =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + quantity, selectedPrice: finalPrice }
            : item
        );
      }
      return [
        ...prev,
        {
          id: cartItemId,
          productId: product.id,
          product,
          quantity,
          selectedPrice: finalPrice,
          customization,
        },
      ];
    });

    triggerNotification(
      'CUSTOMER',
      'Added to Cart',
      `${quantity}x ${product.name} added to your bag.`,
      'SYSTEM'
    );
  }, [getProductEffectivePrice, triggerNotification]);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.id === cartItemId ? { ...item, quantity: newQuantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const addSavedAddress = useCallback((loc: DeliveryLocation) => {
    setSavedAddresses(prev => [loc, ...prev]);
  }, []);

  // Auth Operations
  const loginAs = useCallback((role: UserRole) => {
    setCurrentRole(role);
    setIsLoggedIn(true);
    if (role === 'CUSTOMER') setCurrentUser(DEMO_USERS.customer);
    else if (role === 'KITCHEN_STAFF') setCurrentUser(DEMO_USERS.kitchen);
    else if (role === 'ADMIN') setCurrentUser(DEMO_USERS.admin);
    triggerNotification(role, `Logged in as ${role}`, `Welcome back! You are now viewing the ${role} panel.`, 'SYSTEM');
  }, [triggerNotification]);

  const switchRole = useCallback((role: UserRole) => {
    setCurrentRole(role);
    setIsLoggedIn(true);
    if (role === 'CUSTOMER') setCurrentUser(DEMO_USERS.customer);
    else if (role === 'KITCHEN_STAFF') setCurrentUser(DEMO_USERS.kitchen);
    else if (role === 'ADMIN') setCurrentUser(DEMO_USERS.admin);
  }, []);

  const loginWithCredentials = useCallback(async (email: string, password?: string, role?: UserRole): Promise<boolean> => {
    try {
      const res = await loginApi(email, password);
      if (res.success && res.user) {
        setAuthToken(res.token);
        const userRole = (res.user.role as UserRole) || role || 'CUSTOMER';
        const loggedUser: User = {
          id: res.user.id || res.user._id || `user_${Date.now()}`,
          name: res.user.name,
          email: res.user.email,
          phone: res.user.phone || '',
          role: userRole,
          createdAt: res.user.createdAt || new Date().toISOString(),
          savedAddresses: [deliveryLocation],
        };
        setCurrentUser(loggedUser);
        setCurrentRole(userRole);
        setIsLoggedIn(true);
        triggerNotification(userRole, 'Login Successful', `Welcome back, ${res.user.name}!`, 'SYSTEM');
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('[Login API Error]:', err.message);
      throw err;
    }
  }, [deliveryLocation, triggerNotification]);

  const registerCustomer = useCallback(async (name: string, email: string, phone: string, password?: string) => {
    try {
      const res = await registerCustomerApi(name, email, phone, password);
      const newUser: User = {
        id: res.user?.id || `user_${Date.now()}`,
        name: res.user?.name || name,
        email: res.user?.email || email,
        phone: res.user?.phone || phone,
        role: 'CUSTOMER',
        createdAt: new Date().toISOString(),
        savedAddresses: [deliveryLocation],
      };
      setCurrentUser(newUser);
      setCurrentRole('CUSTOMER');
      setIsLoggedIn(true);
      triggerNotification('CUSTOMER', 'Welcome to Coffee Panda!', `Hello ${name}, your customer account has been created successfully.`, 'PROMO');
    } catch (err: any) {
      console.error('[Registration API Error]:', err.message);
      throw err;
    }
  }, [deliveryLocation, triggerNotification]);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    triggerNotification('ALL', 'Logged Out', 'You have been successfully logged out.', 'SYSTEM');
  }, [triggerNotification]);

  // Order Placement
  const placeOrder = useCallback(async (notes?: string): Promise<Order> => {
    // Generate next realistic order ID: CP-1001, CP-1002, etc.
    const lastOrderNum = orders.reduce((max, o) => {
      const match = o.id.match(/CP-(\d+)/);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 1000);
    const newOrderId = `CP-${lastOrderNum + 1}`;

    const orderItems: OrderItem[] = cart.map(item => {
      const liveProduct = products.find(p => p.id === item.productId) || item.product;
      const { finalPrice } = getProductEffectivePrice(liveProduct);
      return {
        productId: item.productId,
        name: liveProduct.name,
        price: finalPrice,
        quantity: item.quantity,
        imageUrl: liveProduct.imageUrl,
        isVegetarian: liveProduct.isVegetarian,
        customization: item.customization,
      };
    });

    const now = new Date().toISOString();
    const newOrder: Order = {
      id: newOrderId,
      customerId: currentUser?.id || 'user_cust_01',
      customerName: currentUser?.name || 'Aarav Sharma',
      customerPhone: currentUser?.phone || '+91 98765 43210',
      customerEmail: currentUser?.email || 'aarav.sharma@example.com',
      items: orderItems,
      subtotal: cartSubtotal,
      discount: cartDiscount,
      deliveryFee: cartDeliveryFee,
      total: cartTotal,
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'COD_On_Delivery',
      orderStatus: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          timestamp: now,
          note: 'Order placed by customer (Cash on Delivery)',
        },
      ],
      deliveryAddress: { ...deliveryLocation },
      specialInstructions: notes,
      createdAt: now,
      updatedAt: now,
    };

    // Update orders list
    setOrders(prev => [newOrder, ...prev]);
    setActiveTrackOrderId(newOrderId);
    clearCart();

    // Async sync to backend MongoDB REST API if server is live
    try {
      fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: orderItems,
          deliveryAddress: newOrder.deliveryAddress.address,
          landmark: newOrder.deliveryAddress.landmark || '',
          deliveryInstructions: newOrder.deliveryAddress.deliveryInstructions || '',
          latitude: newOrder.deliveryAddress.latitude,
          longitude: newOrder.deliveryAddress.longitude,
          specialInstructions: notes || '',
          discount: cartDiscount,
        }),
      }).catch(() => {});
    } catch (_) {}

    // Notify Kitchen Staff immediately
    triggerNotification(
      'KITCHEN_STAFF',
      `🔔 New Order ${newOrderId}!`,
      `${orderItems.length} items (₹${cartTotal}) from ${newOrder.customerName} via COD.`,
      'ORDER_PLACED',
      newOrderId
    );

    // Notify Customer
    triggerNotification(
      'CUSTOMER',
      `Order Placed (${newOrderId})`,
      `Your order has been sent to the Coffee Panda kitchen!`,
      'ORDER_PLACED',
      newOrderId
    );

    return newOrder;
  }, [
    orders,
    cart,
    products,
    getProductEffectivePrice,
    currentUser,
    cartSubtotal,
    cartDiscount,
    cartDeliveryFee,
    cartTotal,
    deliveryLocation,
    clearCart,
    triggerNotification,
  ]);

  // Order Lifecycle updates (Kitchen or Admin)
  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus, note?: string) => {
    const now = new Date().toISOString();

    setOrders(prev =>
      prev.map(ord => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          orderStatus: status,
          updatedAt: now,
          statusHistory: [
            ...ord.statusHistory,
            {
              status,
              timestamp: now,
              note: note || `Order marked as ${status}`,
            },
          ],
        };
      })
    );

    // Sync to backend API
    updateOrderStatusApi(orderId, status, note).catch(() => {});

    // Customer push notifications
    if (status === 'Accepted') {
      triggerNotification(
        'CUSTOMER',
        `Order Accepted (${orderId})`,
        `Coffee Panda kitchen accepted your order and is queuing ingredients.`,
        'ORDER_ACCEPTED',
        orderId
      );
    } else if (status === 'Preparing') {
      triggerNotification(
        'CUSTOMER',
        `Brewing & Cooking (${orderId})`,
        `Our barista and chefs are actively preparing your items!`,
        'ORDER_PREPARING',
        orderId
      );
    } else if (status === 'Ready') {
      triggerNotification(
        'CUSTOMER',
        `Order Ready for Dispatch (${orderId})`,
        `Your items are freshly packed and ready! Delivery is on the way.`,
        'ORDER_READY',
        orderId
      );
    } else if (status === 'Completed') {
      triggerNotification(
        'CUSTOMER',
        `Order Completed (${orderId})`,
        `Delivered safely! Thank you for ordering from Coffee Panda.`,
        'ORDER_COMPLETED',
        orderId
      );
    }
  }, [triggerNotification]);

  const rejectOrder = useCallback((orderId: string, reason: string) => {
    const now = new Date().toISOString();

    setOrders(prev =>
      prev.map(ord => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          orderStatus: 'Rejected',
          rejectionReason: reason,
          updatedAt: now,
          statusHistory: [
            ...ord.statusHistory,
            {
              status: 'Rejected',
              timestamp: now,
              note: `Rejected by kitchen: ${reason}`,
            },
          ],
        };
      })
    );

    updateOrderStatusApi(orderId, 'Rejected', reason).catch(() => {});

    triggerNotification(
      'CUSTOMER',
      `Order Rejected (${orderId})`,
      `Sorry, the kitchen could not fulfill order ${orderId}: ${reason}`,
      'ORDER_REJECTED',
      orderId
    );
  }, [triggerNotification]);

  const getOrderById = useCallback((orderId: string) => {
    return orders.find(o => o.id === orderId);
  }, [orders]);

  // Product Admin Operations
  const addProduct = useCallback((productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: `prod_${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setProducts(prev => [newProduct, ...prev]);
    createProductApi(productData).catch(() => {});
    triggerNotification('ALL', 'New Menu Item Added', `${newProduct.name} is now available on the menu!`, 'PROMO');
  }, [triggerNotification]);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    const now = new Date().toISOString();
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updates, updatedAt: now } : p))
    );
    updateProductApi(id, updates).catch(() => {});
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    deleteProductApi(id).catch(() => {});
  }, []);

  const toggleProductAvailability = useCallback((id: string) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const newAvailability = !p.isAvailable;
        return { ...p, isAvailable: newAvailability, updatedAt: new Date().toISOString() };
      })
    );
    toggleProductAvailabilityApi(id).catch(() => {});
  }, []);

  const updateProductPrice = useCallback((id: string, newPrice: number) => {
    setProducts(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        return { ...p, price: newPrice, updatedAt: new Date().toISOString() };
      })
    );
    updateProductApi(id, { price: newPrice }).catch(() => {});
  }, []);

  // Category Operations
  const addCategory = useCallback((categoryData: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...categoryData,
      id: `cat_${Date.now()}`,
    };
    setCategories(prev => [...prev, newCat]);
    createCategoryApi(categoryData).catch(() => {});
  }, []);

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates } : c))
    );
    updateCategoryApi(id, updates).catch(() => {});
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    deleteCategoryApi(id).catch(() => {});
  }, []);

  const toggleCategoryActive = useCallback((id: string) => {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
    updateCategoryApi(id, { isActive: true }).catch(() => {});
  }, []);

  // Offer Operations
  const addOffer = useCallback((offerData: Omit<Offer, 'id'>) => {
    const newOffer: Offer = {
      ...offerData,
      id: `off_${Date.now()}`,
    };
    setOffers(prev => [newOffer, ...prev]);
    triggerNotification('CUSTOMER', '🎉 New Cafe Offer!', `${newOffer.title}: ${newOffer.description}`, 'PROMO');
  }, [triggerNotification]);

  const updateOffer = useCallback((id: string, updates: Partial<Offer>) => {
    setOffers(prev =>
      prev.map(o => (o.id === id ? { ...o, ...updates } : o))
    );
  }, []);

  const deleteOffer = useCallback((id: string) => {
    setOffers(prev => prev.filter(o => o.id !== id));
  }, []);

  const toggleOfferActive = useCallback((id: string) => {
    setOffers(prev =>
      prev.map(o => {
        if (o.id !== id) return o;
        const newActive = !o.isActive;
        return { ...o, isActive: newActive };
      })
    );
  }, []);

  // Staff Operations
  const addStaff = useCallback((staffData: Omit<KitchenStaffMember, 'id'>) => {
    const newMember: KitchenStaffMember = {
      ...staffData,
      id: `staff_${Date.now()}`,
    };
    setStaffList(prev => [...prev, newMember]);
    createStaffApi(staffData).catch(() => {});
  }, []);

  const toggleStaffActive = useCallback((id: string) => {
    setStaffList(prev =>
      prev.map(s => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  }, []);

  // Settings
  const updateCafeSettings = useCallback((settings: Partial<CafeSettings>) => {
    setCafeSettings(prev => ({ ...prev, ...settings }));
    updateSettingsApi(settings).catch(() => {});
  }, []);

  // Notification methods
  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const dismissToast = useCallback(() => {
    setActiveToast(null);
  }, []);

  const resetToInitialDemoState = useCallback(() => {
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setOffers(INITIAL_OFFERS);
    setOrders(INITIAL_ORDERS);
    setStaffList(INITIAL_STAFF);
    setCafeSettings(INITIAL_CAFE_SETTINGS);
    setCart([]);
    setNotifications([]);
    setActiveTrackOrderId('CP-1000');
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}categories`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}products`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}offers`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}orders`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}staff`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}settings`);
    triggerNotification('ALL', 'Demo State Reset', 'Restored pristine initial demo data.', 'SYSTEM');
  }, [triggerNotification]);

  return (
    <CafeContext.Provider
      value={{
        currentUser,
        currentRole,
        isLoggedIn,
        loginAs,
        loginWithCredentials,
        registerCustomer,
        logout,
        switchRole,
        categories,
        products,
        offers,
        orders,
        staffList,
        cafeSettings,
        notifications,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        cartDiscount,
        cartDeliveryFee,
        cartTotal,
        deliveryLocation,
        setDeliveryLocation,
        savedAddresses,
        addSavedAddress,
        activeTrackOrderId,
        setActiveTrackOrderId,
        placeOrder,
        updateOrderStatus,
        rejectOrder,
        getOrderById,
        getProductEffectivePrice,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductAvailability,
        updateProductPrice,
        addCategory,
        updateCategory,
        deleteCategory,
        toggleCategoryActive,
        addOffer,
        updateOffer,
        deleteOffer,
        toggleOfferActive,
        addStaff,
        toggleStaffActive,
        updateCafeSettings,
        markNotificationRead,
        clearAllNotifications,
        activeToast,
        dismissToast,
        resetToInitialDemoState,
      }}
    >
      {children}
    </CafeContext.Provider>
  );
};

export const useCafe = () => {
  const context = useContext(CafeContext);
  if (!context) {
    throw new Error('useCafe must be used within a CafeProvider');
  }
  return context;
};
