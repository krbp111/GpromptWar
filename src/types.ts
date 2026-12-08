export type PortalId =
  | 'customer'
  | 'owner'
  | 'mall'
  | 'routex'
  | 'marketing'
  | 'staff'
  | 'admin'
  | 'bi';

export type UserRole = 'customer' | 'owner' | 'mall_manager' | 'staff' | 'admin';

export type IndustryThemeId =
  | 'barber'
  | 'restaurant'
  | 'clothing'
  | 'automobile'
  | 'grocery'
  | 'electronics'
  | 'pharmacy'
  | 'camera';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId?: string;
  mallId?: string;
  staffRole?: string;
  plan?: string;
  aiCredits?: number;
  preferredLanguage?: string;
  status: string;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  industryTheme: IndustryThemeId;
  tagline: string;
  description: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  openingHours: string;
  image: string;
  verified: boolean;
  status: 'approved' | 'pending' | 'suspended';
  plan: string;
  aiCredits: number;
  profileViews: number;
  isSample: boolean;
  mallShopId: string | null;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  type: 'product' | 'service';
  category: string;
  price: number;
  stock: number;
  views: number;
  description: string;
  image: string;
  featured?: boolean;
}

export interface MallShop {
  id: string;
  shopNumber: string;
  name: string;
  category: string;
  floor: string;
  hours: string;
  businessId: string | null;
  image: string;
  offer: string;
  x: number;
  y: number;
}

export interface Mall {
  id: string;
  name: string;
  city: string;
  address: string;
  floors: string[];
  dailyFootfallEstimate: number;
  isSample: boolean;
  shops: MallShop[];
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  businessId?: string;
}

export interface Order {
  id: string;
  businessId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  total: number;
  status: 'confirmed' | 'preparing' | 'ready' | 'delivered';
  paymentMethod: string;
  paymentStatus: string;
  refundStatus: 'none' | 'requested' | 'refunded';
  createdAt: string;
}

export interface Booking {
  id: string;
  businessId: string;
  businessName: string;
  serviceName: string;
  customerName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export interface Enquiry {
  id: string;
  businessId: string;
  customerName: string;
  subject: string;
  message: string;
  status: 'open' | 'replied';
  reply: string;
  createdAt: string;
}

export interface Review {
  id: string;
  businessId: string;
  author: string;
  rating: number;
  comment: string;
  status: 'approved' | 'pending_moderation' | 'flagged';
  ownerReply: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  businessId: string;
  title: string;
  audience: string;
  discount: string;
  channel: string;
  status: 'active' | 'scheduled' | 'paused';
  impressions: number;
  clicks: number;
  conversions: number;
  roiEstimate: string;
  scheduledDate: string;
}

export interface MarketingHistoryItem {
  id: string;
  businessName: string;
  productName: string;
  audience: string;
  mode: string;
  headline: string;
  caption: string;
  whatsapp: string;
  createdAt: string;
}

export interface StaffTask {
  id: string;
  assignee: string;
  role: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  schedule: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  time: string;
}

export interface PaymentRecord {
  txnId: string;
  orderId: string;
  amount: number;
  currency: string;
  provider: string;
  mode: string;
  status: string;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceMonthlyINR: number;
  aiCredits: number;
  popular?: boolean;
  features: string[];
}

export interface EcosystemState {
  meta: {
    brand: string;
    tagline: string;
    founder: string;
    ecosystemProjects: { name: string; role: string; team: string }[];
    sampleDataNotice: string;
  };
  users: User[];
  businesses: Business[];
  products: Product[];
  malls: Mall[];
  orders: Order[];
  bookings: Booking[];
  enquiries: Enquiry[];
  reviews: Review[];
  campaigns: Campaign[];
  marketingHistory: MarketingHistoryItem[];
  staffTasks: StaffTask[];
  activityLogs: ActivityLog[];
  payments: PaymentRecord[];
  plans: SubscriptionPlan[];
}
