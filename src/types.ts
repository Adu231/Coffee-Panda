export type UserRole = 'CUSTOMER' | 'KITCHEN_STAFF' | 'ADMIN' | 'DELIVERY_PARTNER';

export type OrderStatus = 'Pending' | 'Accepted' | 'Preparing' | 'Ready' | 'Completed' | 'Rejected';

export type PaymentMethod = 'CASH_ON_DELIVERY';
export type PaymentStatus = 'Pending' | 'Paid' | 'COD_On_Delivery';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  savedAddresses?: DeliveryLocation[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  description: string;
  isActive: boolean;
  itemCount?: number;
}

export interface ProductCustomization {
  temperature?: 'Hot' | 'Iced';
  size?: 'Regular' | 'Large';
  sugar?: 'Standard' | 'Less Sugar' | 'No Sugar' | 'Extra Sweet';
  milk?: 'Regular Milk' | 'Oat Milk' | 'Almond Milk' | 'Soy Milk';
  extraNotes?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: number; // in INR
  discountPercent?: number; // active discount
  imageUrl: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isPopular?: boolean;
  isFeatured?: boolean;
  prepTimeMinutes: number;
  calories?: number;
  rating?: number;
  ratingCount?: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string; // unique item cart id (handles customization duplicates)
  productId: string;
  product: Product;
  quantity: number;
  selectedPrice: number; // price at time added (discounted if applicable)
  customization?: ProductCustomization;
}

export interface DeliveryLocation {
  address: string;
  landmark?: string;
  city?: string;
  latitude: number;
  longitude: number;
  deliveryInstructions?: string;
  type?: 'Home' | 'Work' | 'Other';
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  isVegetarian: boolean;
  customization?: ProductCustomization;
}

export interface Order {
  id: string; // e.g. "CP-1001"
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  statusHistory: {
    status: OrderStatus;
    timestamp: string;
    note?: string;
  }[];
  deliveryAddress: DeliveryLocation;
  specialInstructions?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Offer {
  id: string;
  title: string;
  code: string;
  description: string;
  discountPercent: number;
  validUntil: string;
  isActive: boolean;
  targetType: 'ALL' | 'CATEGORY' | 'PRODUCT';
  targetCategoryId?: string;
  targetProductId?: string;
  bannerColor?: string;
}

export interface KitchenStaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'KITCHEN_STAFF';
  isActive: boolean;
  shift: 'Morning' | 'Evening' | 'Full Day';
  assignedOrdersCount?: number;
}

export interface CafeSettings {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  latitude: number;
  longitude: number;
  openingTime: string;
  closingTime: string;
  isOpen: boolean;
  deliveryRadiusKm: number;
  minimumOrderAmount: number;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  currencySymbol: string;
  gstRatePercent?: number;
  deliveryFeeFlat?: number;
  cafeName?: string;
}

export interface AppNotification {
  id: string;
  recipientRole: UserRole | 'ALL';
  recipientUserId?: string;
  title: string;
  message: string;
  orderId?: string;
  type: 'ORDER_PLACED' | 'ORDER_ACCEPTED' | 'ORDER_PREPARING' | 'ORDER_READY' | 'ORDER_COMPLETED' | 'ORDER_REJECTED' | 'PROMO' | 'SYSTEM';
  read: boolean;
  createdAt: string;
}

// Future Extensions Architecture Interfaces (Delivery Partner & Tracking Ready)
export interface DeliveryPartnerAssignment {
  partnerId: string;
  partnerName: string;
  partnerPhone: string;
  vehicleNumber?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  status: 'ASSIGNED' | 'PICKED_UP' | 'EN_ROUTE' | 'DELIVERED';
  updatedAt: string;
}
