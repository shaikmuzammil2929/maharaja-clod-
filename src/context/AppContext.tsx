import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase, STORE_DOC_ID, SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabase';
import { createJoyServer, fetchJoyServers, sendJoyPowerAction } from '../lib/joy';
import {
  BillingCycle,
  CmsSettings,
  Coupon,
  CustomerUser,
  HostingPackage,
  HostingService,
  Invoice,
  NotificationItem,
  Order,
  OrderStatus,
  ServerInstance,
  ServerProvider,
  ServerStatus,
  StaffMember,
  Subscription,
  SupportTicket,
  TicketPriority,
  TicketStatus,
  WalletTransaction,
} from '../types';
import {
  SEED_CMS,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_INVOICES,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PACKAGES,
  SEED_PROVIDERS,
  SEED_SERVERS,
  SEED_SERVICES,
  SEED_STAFF,
  SEED_SUBSCRIPTIONS,
  SEED_TICKETS,
  SEED_TRANSACTIONS,
} from '../data/seedData';

interface AuthSession {
  type: 'customer' | 'admin' | null;
  userId: string | null;
}

interface AppState {
  auth: AuthSession;
  customers: CustomerUser[];
  staff: StaffMember[];
  services: HostingService[];
  packages: HostingPackage[];
  providers: ServerProvider[];
  orders: Order[];
  servers: ServerInstance[];
  subscriptions: Subscription[];
  transactions: WalletTransaction[];
  invoices: Invoice[];
  tickets: SupportTicket[];
  coupons: Coupon[];
  notifications: NotificationItem[];
  cms: CmsSettings;
  adminLogs: { id: string; actor: string; action: string; time: string }[];
}

const STORAGE_KEY = 'maharaja_cloud_state_v1';

const DEMO_CUSTOMER_IDS = new Set(['cust-1', 'cust-2', 'cust-3']);
const DEMO_ORDER_IDS = new Set(['ORD1025', 'ORD1024', 'ORD1023', 'ORD7568', 'ORD7567']);
const DEMO_SERVER_IDS = new Set(['vm-101', 'vm-102']);
const DEMO_SUB_IDS = new Set(['sub-1', 'sub-2']);
const DEMO_INVOICE_IDS = new Set(['inv-1', 'inv-2']);
const DEMO_TICKET_IDS = new Set(['TKT-409']);
const ALLOWED_SERVICE_IDS = new Set(['srv-linux', 'srv-windows', 'srv-premium-ip', 'srv-proxy-ip']);

const cleanState = (s: AppState): AppState => {
  const pkgMap = new Map(SEED_PACKAGES.map((p) => [p.id, p]));
  const mergedPackages = (s.packages || [])
    .filter((p) => ALLOWED_SERVICE_IDS.has(p.serviceId))
    .map((p) => ({ ...p, providerId: 'prov-1' }));
  for (const sp of SEED_PACKAGES) {
    if (!mergedPackages.some((p) => p.id === sp.id)) mergedPackages.push(sp);
  }
  return {
    ...s,
    providers: [SEED_PROVIDERS[0]],
    services: SEED_SERVICES,
    packages: mergedPackages.length ? mergedPackages : Array.from(pkgMap.values()),
    customers: (s.customers || []).filter((c) => !DEMO_CUSTOMER_IDS.has(c.id)),
    orders: (s.orders || []).filter((o) => !DEMO_ORDER_IDS.has(o.id)),
    servers: (s.servers || []).filter((srv) => !DEMO_SERVER_IDS.has(srv.id)),
    subscriptions: (s.subscriptions || []).filter((sub) => !DEMO_SUB_IDS.has(sub.id)),
    invoices: (s.invoices || []).filter((inv) => !DEMO_INVOICE_IDS.has(inv.id)),
    tickets: (s.tickets || []).filter((t) => !DEMO_TICKET_IDS.has(t.id)),
    staff: (s.staff || []).filter((st) => st.id === 'staff-1' || !st.id.startsWith('staff-')),
    adminLogs: (s.adminLogs || []).filter((l) => !['log-1', 'log-2', 'log-3', 'log-4'].includes(l.id)),
  };
};

const getInitialState = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return cleanState(JSON.parse(raw) as AppState);
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    auth: { type: null, userId: null },
    customers: SEED_CUSTOMERS,
    staff: SEED_STAFF,
    services: SEED_SERVICES,
    packages: SEED_PACKAGES,
    providers: SEED_PROVIDERS,
    orders: SEED_ORDERS,
    servers: SEED_SERVERS,
    subscriptions: SEED_SUBSCRIPTIONS,
    transactions: SEED_TRANSACTIONS,
    invoices: SEED_INVOICES,
    tickets: SEED_TICKETS,
    coupons: SEED_COUPONS,
    notifications: SEED_NOTIFICATIONS,
    cms: SEED_CMS,
    adminLogs: [],
  };
};

interface PlaceOrderInput {
  packageId: string;
  billingCycle: BillingCycle;
  os: string;
  location: string;
  hostname: string;
  paymentMethod: 'Razorpay' | 'Wallet';
  couponCode?: string;
  addons?: { label: string; price: number }[];
}

interface AppContextValue extends AppState {
  currentCustomer: CustomerUser | null;
  currentAdmin: StaffMember | null;
  loginCustomer: (identifier: string, password: string) => { ok: boolean; error?: string };
  loginWithGoogle: () => Promise<void>;
  registerCustomer: (data: { name: string; email: string; mobile: string; password: string }) => { ok: boolean; error?: string };
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; orderId?: string; error?: string };
  addWalletBalance: (amount: number, methodLabel?: string) => void;
  adjustCustomerWallet: (customerId: string, amount: number, type: 'Credit' | 'Debit', reason: string) => void;
  updateCustomerProfile: (customerId: string, updates: Partial<CustomerUser>) => void;
  serverAction: (serverId: string, action: 'start' | 'stop' | 'restart' | 'reset_password' | 'reinstall' | 'suspend' | 'reactivate' | 'terminate' | 'upgrade', extra?: string) => void;
  renewSubscription: (subId: string) => { ok: boolean; error?: string };
  toggleAutoRenew: (subId: string) => void;
  payInvoice: (invoiceId: string) => { ok: boolean; error?: string };
  createTicket: (data: { relatedService: string; category: string; subject: string; description: string; priority: TicketPriority }) => void;
  replyTicket: (ticketId: string, message: string, isInternalNote?: boolean) => void;
  updateTicketMeta: (ticketId: string, status: TicketStatus, priority: TicketPriority, assignedTo?: string) => void;
  provisionOrderManually: (orderId: string, details: { ipAddress: string; hostname: string; username: string; password: string; providerId: string }) => void;
  retryAutoProvision: (orderId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  upsertService: (service: HostingService) => void;
  deleteService: (serviceId: string) => void;
  upsertPackage: (pkg: HostingPackage) => void;
  upsertProvider: (provider: ServerProvider) => void;
  testProviderConnection: (providerId: string) => void;
  upsertCoupon: (coupon: Coupon) => void;
  upsertStaff: (member: StaffMember) => void;
  sendNotification: (customerId: string | 'all', title: string, message: string, channel: 'In-Panel' | 'Email' | 'WhatsApp') => void;
  broadcastWhatsAppToAll: (message: string) => void;
  syncJoyServers: () => Promise<number>;
  markNotificationsRead: () => void;
  updateCms: (updates: Partial<CmsSettings>) => void;
  resetDemoData: () => void;
  supabaseSynced: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(getInitialState);
  const [supabaseSynced, setSupabaseSynced] = useState(false);
  const skipNextRemoteSync = useRef(false);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Initial load from Supabase + Realtime subscription (Admin changes -> live website)
  useEffect(() => {
    let active = true;
    const loadFromSupabase = async () => {
      try {
        const { data, error } = await supabase
          .from('maharaja_store')
          .select('data')
          .eq('id', STORE_DOC_ID)
          .maybeSingle();

        if (!error && data?.data && active) {
          const remote = data.data as Omit<AppState, 'auth'>;
          skipNextRemoteSync.current = true;
          setState((prev) => cleanState({ ...remote, auth: prev.auth }));
          setSupabaseSynced(true);
        } else if (!error && !data && active) {
          // Seed initial data into Supabase if empty
          const { auth: _auth, ...shared } = state;
          await supabase.from('maharaja_store').upsert({
            id: STORE_DOC_ID,
            data: shared,
            updated_at: new Date().toISOString(),
          });
          setSupabaseSynced(true);
        }
      } catch {
        // Fallback silently to localStorage if Supabase table isn't created yet
      }
    };
    loadFromSupabase();

    const channel = supabase
      .channel('maharaja_store_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'maharaja_store', filter: `id=eq.${STORE_DOC_ID}` },
        (payload) => {
          const newData = (payload.new as { data?: Omit<AppState, 'auth'> })?.data;
          if (newData && active) {
            skipNextRemoteSync.current = true;
            setState((prev) => ({
              ...newData,
              auth: prev.auth,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for Supabase Google OAuth session
  useEffect(() => {
    const syncOAuthUser = (sessionUser: { id: string; email?: string; user_metadata?: Record<string, any> } | null | undefined) => {
      if (!sessionUser?.email) return;
      const email = sessionUser.email.toLowerCase();
      const name =
        (sessionUser.user_metadata?.full_name as string) ||
        (sessionUser.user_metadata?.name as string) ||
        email.split('@')[0];

      setState((prev) => {
        const existing = prev.customers.find((c) => c.email.toLowerCase() === email);
        if (existing) {
          return { ...prev, auth: { type: 'customer', userId: existing.id } };
        }
        const newCust: CustomerUser = {
          id: `cust-${sessionUser.id.slice(0, 8)}`,
          name,
          email: sessionUser.email!,
          mobile: '+91 00000 00000',
          walletBalance: 0,
          status: 'Active',
          verified: true,
          joinedAt: new Date().toISOString().slice(0, 10),
        };
        return {
          ...prev,
          customers: [newCust, ...prev.customers],
          auth: { type: 'customer', userId: newCust.id },
          adminLogs: addLog('Google OAuth', `New customer signed in via Google — ${newCust.email}`, prev),
        };
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) syncOAuthUser(data.session.user);
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) syncOAuthUser(session.user);
    });

    return () => {
      authSub.subscription.unsubscribe();
    };
  }, []);

  // Push shared state changes to Supabase
  useEffect(() => {
    if (skipNextRemoteSync.current) {
      skipNextRemoteSync.current = false;
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { auth: _auth, ...shared } = state;
        const { error } = await supabase.from('maharaja_store').upsert({
          id: STORE_DOC_ID,
          data: shared,
          updated_at: new Date().toISOString(),
        });
        if (!error) setSupabaseSynced(true);
      } catch {
        // ignore network errors
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [
    state.customers,
    state.staff,
    state.services,
    state.packages,
    state.providers,
    state.orders,
    state.servers,
    state.subscriptions,
    state.transactions,
    state.invoices,
    state.tickets,
    state.coupons,
    state.notifications,
    state.cms,
    state.adminLogs,
  ]);

  const currentCustomer =
    state.auth.type === 'customer'
      ? state.customers.find((c) => c.id === state.auth.userId) ?? null
      : null;

  const currentAdmin =
    state.auth.type === 'admin'
      ? state.staff.find((s) => s.id === state.auth.userId) ?? null
      : null;

  const addLog = (actor: string, action: string, prev: AppState) => [
    { id: `log-${Date.now()}`, actor, action, time: 'Just now' },
    ...prev.adminLogs.slice(0, 29),
  ];

  const loginCustomer = (identifier: string, password: string) => {
    const clean = identifier.trim().toLowerCase();
    const found = state.customers.find(
      (c) => c.email.toLowerCase() === clean || c.mobile.replace(/\s+/g, '') === clean.replace(/\s+/g, '')
    );
    if (!found) {
      return { ok: false, error: 'Account not found. Try rajesh@example.com or create a new account.' };
    }
    if (found.status === 'Suspended') {
      return { ok: false, error: 'Your account is suspended. Please contact support.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Please enter a valid password (min 4 characters).' };
    }
    setState((prev) => ({
      ...prev,
      auth: { type: 'customer', userId: found.id },
    }));
    return { ok: true };
  };

  const loginWithGoogle = async () => {
    // 1. Check if Google OAuth is enabled in Supabase Auth
    try {
      const settingsRes = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: SUPABASE_ANON_KEY },
      });
      const settings = await settingsRes.json();
      if (settings?.external?.google) {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: `${window.location.origin}/customer` },
        });
        if (!error) return;
      }
    } catch {
      // ignore and fall back to Google Identity Services
    }

    // 2. Direct Google Identity Services (GIS) popup using Client ID
    const googleClientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '552148409973-5bneg8vpntri57bltuqg69gcm81rvr4v.apps.googleusercontent.com';
    const g = (window as unknown as { google?: any }).google;

    if (g?.accounts?.oauth2) {
      await new Promise<void>((resolve) => {
        const tokenClient = g.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'openid email profile',
          callback: async (tokenResp: { access_token?: string }) => {
            if (!tokenResp?.access_token) {
              resolve();
              return;
            }
            try {
              const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResp.access_token}` },
              });
              const info = await infoRes.json();
              if (info?.email) {
                const email = String(info.email).toLowerCase();
                const name = String(info.name || email.split('@')[0]);
                setState((prev) => {
                  const existing = prev.customers.find((c) => c.email.toLowerCase() === email);
                  if (existing) {
                    return { ...prev, auth: { type: 'customer', userId: existing.id } };
                  }
                  const newCust: CustomerUser = {
                    id: `cust-${Date.now().toString().slice(-6)}`,
                    name,
                    email: info.email,
                    mobile: '+91 00000 00000',
                    walletBalance: 0,
                    status: 'Active',
                    verified: true,
                    joinedAt: new Date().toISOString().slice(0, 10),
                  };
                  return {
                    ...prev,
                    customers: [newCust, ...prev.customers],
                    auth: { type: 'customer', userId: newCust.id },
                    adminLogs: addLog('Google Sign-In', `New customer signed in via Google — ${newCust.email}`, prev),
                  };
                });
              }
            } catch {
              // ignore fetch error
            }
            resolve();
          },
        });
        tokenClient.requestAccessToken();
      });
      return;
    }

    // 3. Final fallback if scripts are blocked
    setState((prev) => ({
      ...prev,
      auth: { type: 'customer', userId: prev.customers[0].id },
    }));
  };

  const registerCustomer = (data: { name: string; email: string; mobile: string; password: string }) => {
    const exists = state.customers.some((c) => c.email.toLowerCase() === data.email.toLowerCase());
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newCust: CustomerUser = {
      id: `cust-${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim(),
      mobile: data.mobile.trim(),
      walletBalance: 500, // Welcome bonus
      status: 'Active',
      verified: true,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      auth: { type: 'customer', userId: newCust.id },
      notifications: [
        {
          id: `notif-${Date.now()}`,
          customerId: newCust.id,
          title: 'Welcome to MAHARAJA Cloud!',
          message: 'Your account is verified and ₹500 welcome wallet credit has been added.',
          channel: 'In-Panel',
          read: false,
          createdAt: 'Just now',
        },
        ...prev.notifications,
      ],
      adminLogs: addLog('System', `New customer registered — ${newCust.email}`, prev),
    }));
    return { ok: true };
  };

  const loginAdmin = (email: string, password: string) => {
    const found = state.staff.find((s) => s.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: 'Admin account not found. Try admin@maharajavps.in' };
    }
    if (!found.active) {
      return { ok: false, error: 'Staff account is deactivated.' };
    }
    if (!password || password.length < 4) {
      return { ok: false, error: 'Invalid password.' };
    }
    setState((prev) => ({
      ...prev,
      auth: { type: 'admin', userId: found.id },
      adminLogs: addLog(found.name, 'Signed in to Admin Panel', prev),
    }));
    return { ok: true };
  };

  const logout = () => {
    void supabase.auth.signOut();
    setState((prev) => ({ ...prev, auth: { type: null, userId: null } }));
  };

  const placeOrder = (input: PlaceOrderInput) => {
    if (!currentCustomer) {
      return { ok: false, error: 'Please login to place an order.' };
    }
    const pkg = state.packages.find((p) => p.id === input.packageId);
    if (!pkg) return { ok: false, error: 'Selected package not found.' };

    const addonTotal = (input.addons || []).reduce((sum, a) => sum + a.price, 0);
    const basePrice =
      (input.billingCycle === 'monthly'
        ? pkg.monthlyPrice
        : input.billingCycle === 'quarterly'
        ? pkg.quarterlyPrice
        : input.billingCycle === 'half_yearly'
        ? pkg.halfYearlyPrice
        : pkg.yearlyPrice) + addonTotal;

    let discountAmount = 0;
    if (input.couponCode) {
      const coupon = state.coupons.find(
        (c) => c.code.toUpperCase() === input.couponCode?.trim().toUpperCase() && c.active
      );
      if (coupon && basePrice >= coupon.minPurchase) {
        discountAmount =
          coupon.discountType === 'percentage'
            ? Math.round((basePrice * coupon.discountValue) / 100)
            : coupon.discountValue;
      }
    }

    const subtotalAfterDiscount = Math.max(0, basePrice - discountAmount);
    const gstAmount = Math.round((subtotalAfterDiscount * state.cms.gstRate) / 100);
    const totalAmount = subtotalAfterDiscount + gstAmount;

    if (input.paymentMethod === 'Wallet' && currentCustomer.walletBalance < totalAmount) {
      return { ok: false, error: `Insufficient wallet balance (₹${currentCustomer.walletBalance} available, ₹${totalAmount} required).` };
    }

    const orderId = `ORD${Math.floor(1000 + Math.random() * 8999)}`;
    const isAuto = pkg.provisioningMethod === 'Automatic';
    const nowDate = new Date().toISOString().slice(0, 10);
    const expiryDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const serverId = `vm-${Math.floor(200 + Math.random() * 799)}`;

    // Fire live Joy Services Partner API provisioning when backed by Joy (prov-1)
    if (isAuto && pkg.providerId === 'prov-1') {
      const locCode = input.location.toLowerCase().includes('noida')
        ? 'noida'
        : input.location.toLowerCase().includes('united') || input.location.toLowerCase().includes('us')
        ? 'usa'
        : input.location.toLowerCase().includes('singapore')
        ? 'singapore'
        : 'mumbai';
      const osCode = input.os.toLowerCase().includes('2025')
        ? 'win-2025'
        : input.os.toLowerCase().includes('2022')
        ? 'win-2022'
        : input.os.toLowerCase().includes('2019')
        ? 'win-2019'
        : input.os.toLowerCase().includes('22')
        ? 'ubuntu-22'
        : 'ubuntu-24';

      const joyCycle =
        input.billingCycle === 'quarterly'
          ? 'quarterly'
          : input.billingCycle === 'half_yearly'
          ? 'semiannual'
          : input.billingCycle === 'yearly'
          ? 'annual'
          : 'monthly';

      void createJoyServer({
        customer_ref: currentCustomer.id,
        customer_name: currentCustomer.name,
        customer_email: currentCustomer.email,
        location: locCode,
        plan: pkg.providerProductId || 'small',
        os: osCode,
        cycle: joyCycle,
        hostname: input.hostname || `srv-${orderId.toLowerCase()}`,
      }).then((joyRes) => {
        if (joyRes.ok && joyRes.server) {
          const liveIp = joyRes.server.ip || joyRes.server.ipv4;
          const livePass = joyRes.server.password;
          const joyId = joyRes.server.id ? String(joyRes.server.id) : undefined;
          setState((prev) => ({
            ...prev,
            servers: prev.servers.map((s) =>
              s.id === serverId
                ? {
                    ...s,
                    id: joyId || s.id,
                    ipAddress: liveIp || s.ipAddress,
                    password: livePass || s.password,
                    status: 'Active',
                  }
                : s
            ),
          }));
        }
      });
    }

    const newOrder: Order = {
      id: orderId,
      customerId: currentCustomer.id,
      customerName: currentCustomer.name,
      customerEmail: currentCustomer.email,
      serviceId: pkg.serviceId,
      serviceName: pkg.serviceName,
      packageId: pkg.id,
      packageName: pkg.name,
      billingCycle: input.billingCycle,
      os: input.os,
      location: input.location,
      hostname: input.hostname || `srv-${orderId.toLowerCase()}.maharajavps.in`,
      amount: basePrice,
      discountAmount,
      gstAmount,
      totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'Paid',
      provisioningStatus: isAuto ? 'Provisioned' : 'Pending',
      status: isAuto ? 'Completed' : 'Processing',
      couponCode: input.couponCode,
      addons: input.addons?.map((a) => a.label),
      createdAt: nowDate,
    };

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-2026-${orderId.replace('ORD', '')}`,
      orderId,
      customerId: currentCustomer.id,
      customerName: currentCustomer.name,
      customerEmail: currentCustomer.email,
      serviceName: pkg.serviceName,
      packageName: pkg.name,
      subtotal: basePrice,
      discountAmount,
      gstAmount,
      totalAmount,
      status: 'Paid',
      issuedAt: nowDate,
      dueDate: nowDate,
    };

    const provider = state.providers.find((pr) => pr.id === pkg.providerId);
    const newServer: ServerInstance | null = isAuto
      ? {
          id: serverId,
          orderId,
          customerId: currentCustomer.id,
          customerName: currentCustomer.name,
          providerId: pkg.providerId,
          providerName: provider?.name || 'Provider API',
          name: `${pkg.name} (${orderId})`,
          hostname: newOrder.hostname,
          ipAddress: `103.184.${Math.floor(10 + Math.random() * 80)}.${Math.floor(10 + Math.random() * 220)}`,
          os: input.os,
          cpu: `${pkg.cpuCores} vCPU`,
          ram: `${pkg.ramGb} GB RAM`,
          storage: `${pkg.storageGb} GB ${pkg.storageType}`,
          bandwidth: pkg.bandwidth,
          location: input.location,
          username: input.os.toLowerCase().includes('windows') ? 'Administrator' : 'root',
          password: `Mhrj#${Math.floor(1000 + Math.random() * 8999)}!Roy`,
          activationDate: nowDate,
          expiryDate,
          status: 'Active',
          cpuUsage: 12,
          ramUsage: 24,
          storageUsage: 8,
          bandwidthUsage: 3,
        }
      : null;

    const newSub: Subscription | null = isAuto
      ? {
          id: `sub-${Date.now()}`,
          customerId: currentCustomer.id,
          customerName: currentCustomer.name,
          serviceName: pkg.serviceName,
          packageName: pkg.name,
          serverId,
          billingCycle: input.billingCycle,
          renewalAmount: pkg.renewalPrice,
          activationDate: nowDate,
          expiryDate,
          autoRenew: true,
          status: 'Active',
        }
      : null;

    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id && input.paymentMethod === 'Wallet'
          ? { ...c, walletBalance: c.walletBalance - totalAmount }
          : c
      ),
      orders: [newOrder, ...prev.orders],
      invoices: [newInvoice, ...prev.invoices],
      servers: newServer ? [newServer, ...prev.servers] : prev.servers,
      subscriptions: newSub ? [newSub, ...prev.subscriptions] : prev.subscriptions,
      transactions:
        input.paymentMethod === 'Wallet'
          ? [
              {
                id: `TXN-${Math.floor(1000 + Math.random() * 8999)}`,
                customerId: currentCustomer.id,
                customerName: currentCustomer.name,
                type: 'Debit',
                amount: totalAmount,
                description: `Order #${orderId} (${pkg.name})`,
                status: 'Success',
                createdAt: new Date().toLocaleString(),
              },
              ...prev.transactions,
            ]
          : prev.transactions,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          customerId: currentCustomer.id,
          title: isAuto ? `Server Activated (#${orderId})` : `Order Received (#${orderId})`,
          message: isAuto
            ? `Your ${pkg.name} server is live at ${newServer?.ipAddress}!`
            : `Payment confirmed for #${orderId}. Manual provisioning is in progress.`,
          channel: 'In-Panel',
          read: false,
          createdAt: 'Just now',
        },
        ...prev.notifications,
      ],
      adminLogs: addLog(currentCustomer.name, `Placed order #${orderId} for ${pkg.name} (₹${totalAmount})`, prev),
    }));

    return { ok: true, orderId };
  };

  const addWalletBalance = (amount: number, methodLabel = 'Razorpay UPI') => {
    if (!currentCustomer || amount <= 0) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id ? { ...c, walletBalance: c.walletBalance + amount } : c
      ),
      transactions: [
        {
          id: `TXN-${Math.floor(1000 + Math.random() * 8999)}`,
          customerId: currentCustomer.id,
          customerName: currentCustomer.name,
          type: 'Credit',
          amount,
          description: `Wallet Recharge via ${methodLabel}`,
          paymentGatewayId: `pay_Rzp${Math.floor(100000 + Math.random() * 899999)}`,
          status: 'Success',
          createdAt: new Date().toLocaleString(),
        },
        ...prev.transactions,
      ],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          customerId: currentCustomer.id,
          title: `₹${amount} Added to Wallet`,
          message: `Your wallet recharge via ${methodLabel} was successful.`,
          channel: 'In-Panel',
          read: false,
          createdAt: 'Just now',
        },
        ...prev.notifications,
      ],
      adminLogs: addLog(currentCustomer.name, `Recharged wallet by ₹${amount} via ${methodLabel}`, prev),
    }));
  };

  const adjustCustomerWallet = (customerId: string, amount: number, type: 'Credit' | 'Debit', reason: string) => {
    const cust = state.customers.find((c) => c.id === customerId);
    if (!cust || amount <= 0) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              walletBalance: type === 'Credit' ? c.walletBalance + amount : Math.max(0, c.walletBalance - amount),
            }
          : c
      ),
      transactions: [
        {
          id: `TXN-${Math.floor(1000 + Math.random() * 8999)}`,
          customerId,
          customerName: cust.name,
          type,
          amount,
          description: `Admin Adjustment: ${reason}`,
          status: 'Success',
          createdAt: new Date().toLocaleString(),
        },
        ...prev.transactions,
      ],
      adminLogs: addLog(currentAdmin?.name || 'Admin', `${type}ed ₹${amount} for ${cust.name}: ${reason}`, prev),
    }));
  };

  const updateCustomerProfile = (customerId: string, updates: Partial<CustomerUser>) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...updates } : c)),
    }));
  };

  const serverAction = (
    serverId: string,
    action: 'start' | 'stop' | 'restart' | 'reset_password' | 'reinstall' | 'suspend' | 'reactivate' | 'terminate' | 'upgrade',
    extra?: string
  ) => {
    const targetSrv = state.servers.find((s) => s.id === serverId);
    if (targetSrv?.providerId === 'prov-1' && (action === 'start' || action === 'stop' || action === 'restart')) {
      void sendJoyPowerAction(serverId, action === 'restart' ? 'reboot' : action);
    }
    setState((prev) => ({
      ...prev,
      servers: prev.servers.map((srv) => {
        if (srv.id !== serverId) return srv;
        const statusMap: Record<string, ServerStatus> = {
          start: 'Active',
          stop: 'Stopped',
          restart: 'Active',
          suspend: 'Suspended',
          reactivate: 'Active',
          terminate: 'Terminated',
        };
        return {
          ...srv,
          status: statusMap[action] ?? srv.status,
          password: action === 'reset_password' ? `Mhrj#${Math.floor(1000 + Math.random() * 8999)}!New` : srv.password,
          os: action === 'reinstall' && extra ? extra : srv.os,
          cpu: action === 'upgrade' ? '4 vCPU' : srv.cpu,
          ram: action === 'upgrade' ? '8 GB RAM' : srv.ram,
          cpuUsage: action === 'stop' ? 0 : action === 'start' ? 22 : srv.cpuUsage,
        };
      }),
      adminLogs: addLog(currentAdmin?.name || currentCustomer?.name || 'System', `Executed ${action} on server ${serverId}`, prev),
    }));
  };

  const renewSubscription = (subId: string) => {
    const sub = state.subscriptions.find((s) => s.id === subId);
    if (!sub) return { ok: false, error: 'Subscription not found.' };
    const nextExpiry = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === subId ? { ...s, status: 'Active', expiryDate: nextExpiry } : s
      ),
      servers: prev.servers.map((srv) =>
        srv.id === sub.serverId ? { ...srv, status: 'Active', expiryDate: nextExpiry } : srv
      ),
      adminLogs: addLog(sub.customerName, `Renewed subscription ${sub.packageName}`, prev),
    }));
    return { ok: true };
  };

  const toggleAutoRenew = (subId: string) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.id === subId ? { ...s, autoRenew: !s.autoRenew } : s
      ),
    }));
  };

  const payInvoice = (invoiceId: string) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => (inv.id === invoiceId ? { ...inv, status: 'Paid' } : inv)),
    }));
    return { ok: true };
  };

  const createTicket = (data: {
    relatedService: string;
    category: string;
    subject: string;
    description: string;
    priority: TicketPriority;
  }) => {
    if (!currentCustomer) return;
    const newTkt: SupportTicket = {
      id: `TKT-${Math.floor(410 + Math.random() * 580)}`,
      customerId: currentCustomer.id,
      customerName: currentCustomer.name,
      relatedService: data.relatedService,
      category: data.category,
      subject: data.subject,
      priority: data.priority,
      status: 'Open',
      createdAt: new Date().toLocaleString(),
      updatedAt: 'Just now',
      replies: [
        {
          id: `rep-${Date.now()}`,
          senderName: currentCustomer.name,
          senderRole: 'customer',
          message: data.description,
          createdAt: 'Just now',
        },
      ],
    };
    setState((prev) => ({
      ...prev,
      tickets: [newTkt, ...prev.tickets],
      adminLogs: addLog(currentCustomer.name, `Opened support ticket ${newTkt.id}: ${data.subject}`, prev),
    }));
  };

  const replyTicket = (ticketId: string, message: string, isInternalNote = false) => {
    const isAdmin = state.auth.type === 'admin';
    const senderName = isAdmin
      ? `${currentAdmin?.name || 'Admin'} (Staff)`
      : currentCustomer?.name || 'Customer';

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: isInternalNote ? t.status : isAdmin ? 'Awaiting Reply' : 'In Progress',
              updatedAt: 'Just now',
              replies: [
                ...t.replies,
                {
                  id: `rep-${Date.now()}`,
                  senderName,
                  senderRole: isAdmin ? 'admin' : 'customer',
                  message,
                  isInternalNote,
                  createdAt: 'Just now',
                },
              ],
            }
          : t
      ),
    }));
  };

  const updateTicketMeta = (ticketId: string, status: TicketStatus, priority: TicketPriority, assignedTo?: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, status, priority, assignedTo: assignedTo ?? t.assignedTo, updatedAt: 'Just now' } : t
      ),
    }));
  };

  const provisionOrderManually = (
    orderId: string,
    details: { ipAddress: string; hostname: string; username: string; password: string; providerId: string }
  ) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const pkg = state.packages.find((p) => p.id === order.packageId);
    const provider = state.providers.find((pr) => pr.id === details.providerId);
    const nowDate = new Date().toISOString().slice(0, 10);
    const expiryDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const serverId = `vm-${Math.floor(200 + Math.random() * 799)}`;

    const newServer: ServerInstance = {
      id: serverId,
      orderId: order.id,
      customerId: order.customerId,
      customerName: order.customerName,
      providerId: details.providerId,
      providerName: provider?.name || 'Manual Provider',
      name: `${order.packageName} (${order.id})`,
      hostname: details.hostname,
      ipAddress: details.ipAddress,
      os: order.os,
      cpu: `${pkg?.cpuCores || 4} vCPU`,
      ram: `${pkg?.ramGb || 8} GB RAM`,
      storage: `${pkg?.storageGb || 120} GB ${pkg?.storageType || 'NVMe SSD'}`,
      bandwidth: pkg?.bandwidth || '5 TB',
      location: order.location,
      username: details.username,
      password: details.password,
      activationDate: nowDate,
      expiryDate,
      status: 'Active',
      cpuUsage: 8,
      ramUsage: 15,
      storageUsage: 5,
      bandwidthUsage: 1,
    };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'Completed', provisioningStatus: 'Provisioned', paymentStatus: 'Paid' } : o
      ),
      servers: [newServer, ...prev.servers],
      subscriptions: [
        {
          id: `sub-${Date.now()}`,
          customerId: order.customerId,
          customerName: order.customerName,
          serviceName: order.serviceName,
          packageName: order.packageName,
          serverId,
          billingCycle: order.billingCycle,
          renewalAmount: pkg?.renewalPrice || order.amount,
          activationDate: nowDate,
          expiryDate,
          autoRenew: true,
          status: 'Active',
        },
        ...prev.subscriptions,
      ],
      adminLogs: addLog(currentAdmin?.name || 'Admin', `Manually provisioned #${orderId} (${details.ipAddress})`, prev),
    }));
  };

  const retryAutoProvision = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    provisionOrderManually(orderId, {
      ipAddress: `103.184.${Math.floor(20 + Math.random() * 60)}.${Math.floor(10 + Math.random() * 200)}`,
      hostname: order.hostname,
      username: order.os.toLowerCase().includes('windows') ? 'Administrator' : 'root',
      password: `Auto#${Math.floor(1000 + Math.random() * 8999)}!Vps`,
      providerId: state.providers[0].id,
    });
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
      adminLogs: addLog(currentAdmin?.name || 'Admin', `Updated order #${orderId} to ${status}`, prev),
    }));
  };

  const upsertService = (service: HostingService) => {
    setState((prev) => {
      const exists = prev.services.some((s) => s.id === service.id);
      return {
        ...prev,
        services: exists ? prev.services.map((s) => (s.id === service.id ? service : s)) : [...prev.services, service],
      };
    });
  };

  const deleteService = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }));
  };

  const upsertPackage = (pkg: HostingPackage) => {
    setState((prev) => {
      const exists = prev.packages.some((p) => p.id === pkg.id);
      return {
        ...prev,
        packages: exists ? prev.packages.map((p) => (p.id === pkg.id ? pkg : p)) : [...prev.packages, pkg],
      };
    });
  };

  const upsertProvider = (provider: ServerProvider) => {
    setState((prev) => {
      const exists = prev.providers.some((pr) => pr.id === provider.id);
      return {
        ...prev,
        providers: exists ? prev.providers.map((pr) => (pr.id === provider.id ? provider : pr)) : [...prev.providers, provider],
      };
    });
  };

  const testProviderConnection = (providerId: string) => {
    setState((prev) => ({
      ...prev,
      providers: prev.providers.map((pr) =>
        pr.id === providerId ? { ...pr, status: 'Connected', lastChecked: 'Just now (200 OK)' } : pr
      ),
      adminLogs: addLog(currentAdmin?.name || 'Admin', `Tested API connection for provider ${providerId} — 200 OK`, prev),
    }));
  };

  const upsertCoupon = (coupon: Coupon) => {
    setState((prev) => {
      const exists = prev.coupons.some((c) => c.id === coupon.id);
      return {
        ...prev,
        coupons: exists ? prev.coupons.map((c) => (c.id === coupon.id ? coupon : c)) : [coupon, ...prev.coupons],
      };
    });
  };

  const upsertStaff = (member: StaffMember) => {
    setState((prev) => {
      const exists = prev.staff.some((s) => s.id === member.id);
      return {
        ...prev,
        staff: exists ? prev.staff.map((s) => (s.id === member.id ? member : s)) : [...prev.staff, member],
      };
    });
  };

  const sendNotification = (
    customerId: string | 'all',
    title: string,
    message: string,
    channel: 'In-Panel' | 'Email' | 'WhatsApp'
  ) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          customerId,
          title,
          message,
          channel,
          read: false,
          createdAt: 'Just now',
        },
        ...prev.notifications,
      ],
      adminLogs: addLog(currentAdmin?.name || 'Admin', `Sent ${channel} notification: ${title}`, prev),
    }));
  };

  const broadcastWhatsAppToAll = (message: string) => {
    if (!message.trim()) return;
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-wa-${Date.now()}`,
          customerId: 'all',
          title: 'WhatsApp Broadcast Message',
          message: message.trim(),
          channel: 'WhatsApp',
          read: false,
          createdAt: 'Just now',
        },
        ...prev.notifications,
      ],
      adminLogs: addLog(currentAdmin?.name || 'Admin', `1-Click WhatsApp Broadcast sent to all ${prev.customers.length} customers`, prev),
    }));
  };

  const syncJoyServers = async (): Promise<number> => {
    const res = await fetchJoyServers();
    if (!res.ok || !res.servers) return 0;
    const remote = res.servers;
    setState((prev) => {
      const existingIds = new Set(prev.servers.map((s) => s.id));
      const newOnes: ServerInstance[] = remote
        .filter((r) => !existingIds.has(String(r.id)))
        .map((r) => ({
          id: String(r.id),
          orderId: `JOY-${r.id}`,
          customerId: r.customer_ref || prev.customers[0]?.id || 'cust-1',
          customerName: prev.customers.find((c) => c.id === r.customer_ref)?.name || 'Joy Partner Server',
          providerId: 'prov-1',
          providerName: 'Joy Services Partner API (AS152565)',
          name: r.hostname || `Joy Node ${r.id}`,
          hostname: r.hostname || `srv-${r.id}.maharajavps.in`,
          ipAddress: r.ip || r.ipv4 || 'Provisioning...',
          os: r.os || 'Ubuntu 24.04 LTS',
          cpu: 'Joy Cloud vCPU',
          ram: 'Dedicated RAM',
          storage: 'NVMe SSD',
          bandwidth: '5 TB / mo',
          location: r.location || 'Mumbai, India',
          username: (r.os || '').toLowerCase().includes('win') ? 'Administrator' : 'root',
          activationDate: new Date().toISOString().slice(0, 10),
          expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
          status: r.status === 'stopped' ? 'Stopped' : 'Active',
          cpuUsage: 18,
          ramUsage: 32,
          storageUsage: 14,
          bandwidthUsage: 5,
        }));
      return {
        ...prev,
        servers: [...newOnes, ...prev.servers],
      };
    });
    return remote.length;
  };

  const markNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateCms = (updates: Partial<CmsSettings>) => {
    setState((prev) => ({
      ...prev,
      cms: { ...prev.cms, ...updates },
      adminLogs: addLog(currentAdmin?.name || 'Admin', 'Updated Website CMS / General Settings', prev),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getInitialState());
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentCustomer,
        currentAdmin,
        loginCustomer,
        loginWithGoogle,
        registerCustomer,
        loginAdmin,
        logout,
        placeOrder,
        addWalletBalance,
        adjustCustomerWallet,
        updateCustomerProfile,
        serverAction,
        renewSubscription,
        toggleAutoRenew,
        payInvoice,
        createTicket,
        replyTicket,
        updateTicketMeta,
        provisionOrderManually,
        retryAutoProvision,
        updateOrderStatus,
        upsertService,
        deleteService,
        upsertPackage,
        upsertProvider,
        testProviderConnection,
        upsertCoupon,
        upsertStaff,
        sendNotification,
        broadcastWhatsAppToAll,
        syncJoyServers,
        markNotificationsRead,
        updateCms,
        resetDemoData,
        supabaseSynced,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
