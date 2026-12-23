export type UserRole = 'customer' | 'super_admin' | 'technical_admin' | 'accountant' | 'support_executive' | 'sales_executive' | 'website_admin';

export type BillingCycle = 'monthly' | 'quarterly' | 'half_yearly' | 'yearly';

export type OrderStatus =
  | 'Pending Payment'
  | 'Payment Received'
  | 'Processing'
  | 'Provisioning'
  | 'Completed'
  | 'Failed'
  | 'Cancelled';

export type ServerStatus = 'Active' | 'Stopped' | 'Pending' | 'Suspended' | 'Expired' | 'Terminated';

export type SubscriptionStatus = 'Active' | 'Expired' | 'Cancelled' | 'Grace Period';

export type TicketStatus = 'Open' | 'In Progress' | 'Awaiting Reply' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password?: string;
  company?: string;
  gstNumber?: string;
  billingAddress?: string;
  walletBalance: number;
  status: 'Active' | 'Suspended';
  verified: boolean;
  joinedAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  permissions: string[];
  active: boolean;
  lastLogin: string;
}

export interface HostingService {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  startingPrice: number;
  iconName: 'linux' | 'windows' | 'rdp' | 'dedicated' | 'cloud' | 'reseller' | 'premium_ip' | 'proxy_ip';
  imageUrl?: string;
  features: string[];
  displayOrder: number;
  active: boolean;
  published: boolean;
}

export interface HostingPackage {
  id: string;
  serviceId: string;
  serviceName: string;
  name: string;
  companyName?: string;
  ipSeries?: string;
  description: string;
  providerId: string;
  providerProductId: string;
  imageUrl?: string;
  cpuCores: number;
  ramGb: number;
  storageGb: number;
  storageType: 'NVMe SSD' | 'Enterprise SSD' | 'SAS HDD';
  bandwidth: string;
  networkSpeed: string;
  osOptions: string[];
  locations: string[];
  ipAllocation: string;
  providerCost: number;
  monthlyPrice: number;
  quarterlyPrice: number;
  halfYearlyPrice: number;
  yearlyPrice: number;
  renewalPrice: number;
  setupCharges: number;
  discountPercent: number;
  gstPercent: number;
  stock: number;
  provisioningMethod: 'Automatic' | 'Manual';
  active: boolean;
  popular?: boolean;
}

export interface ServerProvider {
  id: string;
  name: string;
  type: 'WHMCS' | 'SolusVM' | 'Proxmox' | 'Virtualizor' | 'Vultr' | 'DigitalOcean';
  apiUrl: string;
  apiKeyMasked: string;
  authMethod: 'Bearer Token' | 'API Key + Secret' | 'Basic Auth';
  locations: string[];
  osMappings: string[];
  webhookUrl: string;
  status: 'Connected' | 'Disconnected' | 'Error';
  enabled: boolean;
  totalServers: number;
  lastChecked: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  serviceId: string;
  serviceName: string;
  packageId: string;
  packageName: string;
  billingCycle: BillingCycle;
  os: string;
  location: string;
  hostname: string;
  amount: number;
  discountAmount: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: 'Razorpay' | 'Wallet' | 'Manual';
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  provisioningStatus: 'Provisioned' | 'Pending' | 'In Progress' | 'Failed';
  status: OrderStatus;
  couponCode?: string;
  addons?: string[];
  createdAt: string;
}

export interface ServerInstance {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  providerId: string;
  providerName: string;
  name: string;
  hostname: string;
  ipAddress: string;
  os: string;
  cpu: string;
  ram: string;
  storage: string;
  bandwidth: string;
  location: string;
  username: string;
  password?: string;
  activationDate: string;
  expiryDate: string;
  status: ServerStatus;
  cpuUsage: number;
  ramUsage: number;
  storageUsage: number;
  bandwidthUsage: number;
}

export interface Subscription {
  id: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  packageName: string;
  serverId: string;
  billingCycle: BillingCycle;
  renewalAmount: number;
  activationDate: string;
  expiryDate: string;
  autoRenew: boolean;
  status: SubscriptionStatus;
}

export interface WalletTransaction {
  id: string;
  customerId: string;
  customerName: string;
  type: 'Credit' | 'Debit' | 'Refund';
  amount: number;
  description: string;
  paymentGatewayId?: string;
  status: 'Success' | 'Pending' | 'Failed';
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  packageName: string;
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  totalAmount: number;
  status: 'Paid' | 'Unpaid' | 'Cancelled';
  issuedAt: string;
  dueDate: string;
}

export interface TicketReply {
  id: string;
  senderName: string;
  senderRole: 'customer' | 'admin';
  message: string;
  isInternalNote?: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  customerId: string;
  customerName: string;
  relatedService: string;
  category: string;
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  replies: TicketReply[];
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase: number;
  maxUses: number;
  usedCount: number;
  validUntil: string;
  serviceScope: string;
  active: boolean;
}

export interface NotificationItem {
  id: string;
  customerId: string | 'all';
  title: string;
  message: string;
  channel: 'In-Panel' | 'Email' | 'WhatsApp';
  read: boolean;
  createdAt: string;
}

export interface CmsSettings {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutDescription: string;
  vision: string;
  mission: string;
  companyName: string;
  logoUrl?: string;
  supportEmail: string;
  mobileNumber: string;
  whatsappNumber: string;
  whatsappContactLink: string;
  whatsappGroupLink: string;
  address: string;
  gstRate: number;
  currencySymbol: string;
  maintenanceMode: boolean;
  announcementBanner: string;
}
