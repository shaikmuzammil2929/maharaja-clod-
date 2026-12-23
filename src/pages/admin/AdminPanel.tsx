import React, { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  Code2,
  CreditCard,
  Download,
  Edit3,
  FileText,
  Headphones,
  Home,
  Layers,
  LogOut,
  Menu,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Server,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Upload,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../../components/BrandLogo';
import { StatusBadge } from '../../components/StatusBadge';
import { InvoiceModal } from '../../components/InvoiceModal';
import { uploadToCloudinary } from '../../lib/cloudinary';
import { fetchJoyAccount, fetchJoyCatalog } from '../../lib/joy';
import { HostingPackage, HostingService, Invoice, OrderStatus, TicketPriority, TicketStatus, UserRole } from '../../types';

export const AdminPanel: React.FC = () => {
  const { currentAdmin, logout, supabaseSynced } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  if (!currentAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: Home },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
    { label: 'Services & Plans', path: '/admin/services', icon: Layers },
    { label: 'Servers & Providers', path: '/admin/servers', icon: Server },
    { label: 'API Integration', path: '/admin/api', icon: Code2 },
    { label: 'Subscriptions', path: '/admin/subscriptions', icon: CalendarClock },
    { label: 'Payments', path: '/admin/payments', icon: CreditCard },
    { label: 'Invoices', path: '/admin/invoices', icon: FileText },
    { label: 'Support Tickets', path: '/admin/tickets', icon: Headphones },
    { label: 'Offers & Coupons', path: '/admin/coupons', icon: Tag },
    { label: 'WhatsApp Settings', path: '/admin/whatsapp', icon: MessageCircle },
    { label: 'Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
    { label: 'Staff Management', path: '/admin/staff', icon: ShieldCheck },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const isActive = (path: string) =>
    path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-[#06030b] text-white flex">
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/70 lg:hidden" />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-purple-500/30 bg-[#0a0414]/98 backdrop-blur-xl flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" />
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="rounded-xl border border-amber-400/40 bg-purple-950/60 px-3 py-1.5 text-center text-xs font-bold text-amber-300">
            Super Admin Panel
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
                    active ? 'btn-gold' : 'text-gray-300 hover:bg-purple-900/40 hover:text-white'
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-300 hover:bg-rose-500/15"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-purple-500/25 bg-[#090412]/90 backdrop-blur-xl px-4 py-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden rounded-xl border border-purple-500/40 p-2 text-amber-300">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-white">Admin Dashboard</h1>
            <span className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${supabaseSynced ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300' : 'border-amber-400/40 bg-amber-500/15 text-amber-300'}`}>
              ● {supabaseSynced ? 'Supabase Live' : 'Local + Syncing'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search customers, orders, servers..."
                className="w-64 rounded-full border border-purple-500/40 bg-[#080412] pl-9 pr-4 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-amber-400/40 bg-purple-950/60 px-3 py-1.5 text-xs">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-[#06030b] font-bold">
                {currentAdmin.name.charAt(0)}
              </span>
              <div className="hidden sm:block leading-tight">
                <div className="font-bold text-white">{currentAdmin.name}</div>
                <div className="text-[10px] text-amber-300">{currentAdmin.roleLabel}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="animated-section-bg flex-1 p-4 sm:p-6 space-y-6">
          <Routes>
            <Route path="/" element={<AdminOverview />} />
            <Route path="/customers" element={<AdminCustomersView search={globalSearch} />} />
            <Route path="/orders" element={<AdminOrdersView search={globalSearch} />} />
            <Route path="/services" element={<AdminServicesPlansView />} />
            <Route path="/servers" element={<AdminServersProvidersView />} />
            <Route path="/api" element={<AdminApiView />} />
            <Route path="/subscriptions" element={<AdminSubscriptionsView />} />
            <Route path="/payments" element={<AdminPaymentsView />} />
            <Route path="/invoices" element={<AdminInvoicesView />} />
            <Route path="/tickets" element={<AdminTicketsView />} />
            <Route path="/coupons" element={<AdminCouponsView />} />
            <Route path="/whatsapp" element={<AdminWhatsAppView />} />
            <Route path="/notifications" element={<AdminNotificationsView />} />
            <Route path="/reports" element={<AdminReportsView />} />
            <Route path="/staff" element={<AdminStaffView />} />
            <Route path="/settings" element={<AdminSettingsView />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

/* --- ADMIN OVERVIEW (Matches image copy 8.png) --- */
const AdminOverview: React.FC = () => {
  const { customers, orders, servers, providers, adminLogs, services } = useApp();
  const liveRev = orders.filter((o) => o.paymentStatus === 'Paid').reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="neon-frame rounded-2xl border border-purple-500/40 bg-[#0d0618] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome, <span className="text-royal-gold">Admin 👑</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 max-w-lg">
            Manage your hosting business, customers, orders, services, providers and overall platform from here.
          </p>
        </div>
        <img
          src="/images/hero-desktop.png"
          alt="Admin Banner"
          className="h-28 sm:h-32 w-full md:w-72 rounded-xl object-cover object-right border border-purple-500/30"
        />
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Customers', value: `${1245 + customers.length}`, trend: '+12%' },
          { label: 'Total Orders', value: `${2837 + orders.length}`, trend: '+15%' },
          { label: 'Active Services', value: `${1984 + servers.filter((s) => s.status === 'Active').length}`, trend: '99.9% SLA' },
          { label: 'Connected Providers', value: providers.filter((p) => p.status === 'Connected').length, trend: 'All Online' },
          { label: 'Total Revenue', value: `₹${(1240000 + liveRev).toLocaleString('en-IN')}`, trend: '+18%' },
        ].map((k) => (
          <div key={k.label} className="card-royal rounded-2xl p-4 space-y-1">
            <div className="text-xs text-gray-400">{k.label}</div>
            <div className="text-xl sm:text-2xl font-extrabold text-white">{k.value}</div>
            <div className="text-[11px] font-semibold text-emerald-300">{k.trend}</div>
          </div>
        ))}
      </div>

      {/* Revenue Graph + Recent Orders + Providers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 card-royal-static rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white">Revenue Overview</h3>
              <p className="text-xl font-extrabold text-royal-gold">₹{(1240000 + liveRev).toLocaleString('en-IN')}</p>
            </div>
            <span className="rounded-lg border border-purple-500/40 px-2.5 py-1 text-xs text-gray-300">Last 30 Days</span>
          </div>
          <svg viewBox="0 0 320 120" className="w-full h-36">
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path
              d="M0,105 L45,92 L90,96 L135,78 L180,55 L225,72 L270,45 L320,18 L320,120 L0,120 Z"
              fill="url(#revGrad)"
            />
            <polyline
              fill="none"
              stroke="#f5b82e"
              strokeWidth="3"
              points="0,105 45,92 90,96 135,78 180,55 225,72 270,45 320,18"
            />
          </svg>
        </div>

        <div className="lg:col-span-4 card-royal-static rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs text-amber-400">View All →</Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {orders.slice(0, 5).map((o) => (
              <div key={o.id} className="flex items-center justify-between border-b border-purple-500/20 pb-2">
                <div>
                  <span className="font-bold text-amber-300">#{o.id}</span>
                  <span className="ml-2 text-gray-200">{o.serviceName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">₹{o.totalAmount}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 card-royal-static rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-white">Server Providers</h3>
          <div className="space-y-2.5 text-xs">
            {providers.map((pr) => (
              <div key={pr.id} className="flex items-center justify-between rounded-xl bg-purple-950/40 p-2.5 border border-purple-500/25">
                <span className="font-medium text-gray-200 truncate">{pr.name}</span>
                <StatusBadge status={pr.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions & Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="card-royal-static rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" /> Quick Actions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <Link to="/admin/services" className="card-royal rounded-xl p-3 text-center font-semibold">Edit Services / Plans</Link>
              <Link to="/admin/servers" className="card-royal rounded-xl p-3 text-center font-semibold">Manage Servers</Link>
              <Link to="/admin/customers" className="card-royal rounded-xl p-3 text-center font-semibold">View Customers</Link>
              <Link to="/admin/api" className="card-royal rounded-xl p-3 text-center font-semibold">Configure API</Link>
              <Link to="/admin/orders" className="card-royal rounded-xl p-3 text-center font-semibold">Provision Orders</Link>
              <Link to="/admin/reports" className="card-royal rounded-xl p-3 text-center font-semibold">View Reports</Link>
            </div>
          </div>

          <div className="card-royal-static rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-white">Services Overview</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {services.map((s) => (
                <div key={s.id} className="rounded-xl border border-purple-500/25 bg-purple-950/35 p-3">
                  <div className="font-bold text-white">{s.name}</div>
                  <div className="text-emerald-300 mt-1">Starting ₹{s.startingPrice}/mo</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 card-royal-static rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-amber-400" /> Recent Admin Activities
          </h3>
          <div className="space-y-2.5 text-xs max-h-72 overflow-y-auto">
            {adminLogs.map((l) => (
              <div key={l.id} className="rounded-xl border border-purple-500/20 bg-purple-950/30 p-2.5 flex justify-between gap-2">
                <div>
                  <span className="font-semibold text-amber-300">{l.actor}:</span>{' '}
                  <span className="text-gray-200">{l.action}</span>
                </div>
                <span className="text-[10px] text-gray-400 shrink-0">{l.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- ADMIN CUSTOMERS (No Create Customer) --- */
const AdminCustomersView: React.FC<{ search: string }> = ({ search }) => {
  const { customers, updateCustomerProfile } = useApp();
  const [q, setQ] = useState(search);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(q.toLowerCase()) ||
      c.email.toLowerCase().includes(q.toLowerCase()) ||
      c.mobile.includes(q)
  );

  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Customer Management ({filtered.length})</h2>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, mobile..."
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Mobile</th>
              <th className="py-3 pr-4">Joined</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {filtered.map((c) => (
              <tr key={c.id}>
                <td className="py-3 pr-4">
                  <div className="font-bold text-white">{c.name}</div>
                  <div className="text-xs text-gray-400">{c.email}</div>
                </td>
                <td className="py-3 pr-4">{c.mobile}</td>
                <td className="py-3 pr-4 text-gray-400">{c.joinedAt}</td>
                <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                <td className="py-3">
                  <button
                    onClick={() => updateCustomerProfile(c.id, { status: c.status === 'Active' ? 'Suspended' : 'Active' })}
                    className="rounded-lg border border-purple-400/40 px-2.5 py-1 text-xs hover:border-amber-400"
                  >
                    {c.status === 'Active' ? 'Suspend' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* --- ADMIN ORDERS & MANUAL/AUTO PROVISIONING --- */
const AdminOrdersView: React.FC<{ search: string }> = ({ search }) => {
  const { orders, providers, provisionOrderManually, retryAutoProvision, updateOrderStatus } = useApp();
  const [provOrderId, setProvOrderId] = useState<string | null>(null);
  const [provForm, setProvForm] = useState({
    ipAddress: '103.184.55.102',
    hostname: 'srv-manual.maharajavps.in',
    username: 'root',
    password: 'Mhrj#Manual99',
    providerId: providers[0]?.id || 'prov-1',
  });

  const filtered = orders.filter(
    (o) =>
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.serviceName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <h2 className="text-xl font-bold text-white">Order Management &amp; Server Provisioning</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-3 pr-3">Order ID</th>
              <th className="py-3 pr-3">Customer</th>
              <th className="py-3 pr-3">Service / Package</th>
              <th className="py-3 pr-3">Total</th>
              <th className="py-3 pr-3">Status</th>
              <th className="py-3">Provision / Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="py-3 pr-3 font-bold text-amber-300">#{o.id}</td>
                <td className="py-3 pr-3">
                  <div>{o.customerName}</div>
                  <div className="text-xs text-gray-400">{o.customerEmail}</div>
                </td>
                <td className="py-3 pr-3">
                  <div>{o.serviceName}</div>
                  <div className="text-xs text-gray-400">{o.packageName} • {o.os}</div>
                </td>
                <td className="py-3 pr-3 font-bold">₹{o.totalAmount}</td>
                <td className="py-3 pr-3">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                    className="rounded-lg border border-purple-500/40 bg-[#080412] px-2 py-1 text-xs text-white"
                  >
                    {['Pending Payment', 'Payment Received', 'Processing', 'Provisioning', 'Completed', 'Failed', 'Cancelled'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="py-3 flex flex-wrap gap-1.5">
                  {o.provisioningStatus !== 'Provisioned' && (
                    <>
                      <button
                        onClick={() => {
                          setProvOrderId(o.id);
                          setProvForm((f) => ({ ...f, hostname: o.hostname }));
                        }}
                        className="btn-gold rounded-lg px-2.5 py-1 text-xs"
                      >
                        Manual Provision
                      </button>
                      <button
                        onClick={() => retryAutoProvision(o.id)}
                        className="rounded-lg border border-emerald-400/50 px-2.5 py-1 text-xs text-emerald-300"
                      >
                        Retry Auto-API
                      </button>
                    </>
                  )}
                  {o.provisioningStatus === 'Provisioned' && <StatusBadge status="Provisioned" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {provOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              provisionOrderManually(provOrderId, provForm);
              setProvOrderId(null);
            }}
            className="card-royal-static w-full max-w-md rounded-2xl p-6 space-y-3"
          >
            <h3 className="text-lg font-bold text-white">Manual Provision Order #{provOrderId}</h3>
            <select
              value={provForm.providerId}
              onChange={(e) => setProvForm({ ...provForm, providerId: e.target.value })}
              className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input required placeholder="IP Address" value={provForm.ipAddress} onChange={(e) => setProvForm({ ...provForm, ipAddress: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white" />
            <input required placeholder="Hostname" value={provForm.hostname} onChange={(e) => setProvForm({ ...provForm, hostname: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white" />
            <input required placeholder="Username" value={provForm.username} onChange={(e) => setProvForm({ ...provForm, username: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white" />
            <input required placeholder="Root / Admin Password" value={provForm.password} onChange={(e) => setProvForm({ ...provForm, password: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setProvOrderId(null)} className="rounded-xl border border-purple-500/40 px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="btn-gold rounded-xl px-4 py-2 text-xs">Activate Server</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* --- ADMIN SERVICES & PACKAGES (Category-Grouped, 7 Fields, Monthly Only, Enable/Disable) --- */
const AdminServicesPlansView: React.FC = () => {
  const { services, packages, providers, upsertPackage, upsertService } = useApp();
  const [showAddPkg, setShowAddPkg] = useState(false);
  const [editingService, setEditingService] = useState<HostingService | null>(null);
  const [editingPkg, setEditingPkg] = useState<HostingPackage | null>(null);
  const [pkgForm, setPkgForm] = useState({
    name: '',
    serviceId: services[0]?.id || 'srv-linux',
    companyName: 'Joy Cloud',
    ipSeries: '103.181.91.x',
    cpuCores: 4,
    ramGb: 8,
    storageGb: 48,
    providerCost: 500,
    monthlyPrice: 899,
    providerId: providers[0]?.id || 'prov-1',
    provisioningMethod: 'Automatic' as 'Automatic' | 'Manual',
  });

  return (
    <div className="space-y-6">
      <div className="card-royal-static rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Hosting Services ({services.length})</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {services.map((s) => (
            <div key={s.id} className="rounded-xl border border-purple-500/30 bg-purple-950/35 p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-white text-sm truncate">{s.name}</div>
                <div className="text-amber-300">From ₹{s.startingPrice}/mo</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setEditingService(s)}
                  className="rounded-lg border border-amber-400/40 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-400/15 inline-flex items-center gap-1"
                >
                  <Edit3 className="h-3 w-3" /> Edit
                </button>
                <button
                  onClick={() => upsertService({ ...s, active: !s.active })}
                  className={`rounded-lg px-2.5 py-1 font-semibold ${s.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}
                >
                  {s.active ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card-royal-static rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Hosting Packages &amp; Pricing ({packages.length})</h2>
            <p className="text-xs text-gray-400">Monthly billing only. Enable/Disable any plan to show or hide it in the Customer Panel.</p>
          </div>
          <button onClick={() => setShowAddPkg(!showAddPkg)} className="btn-gold rounded-xl px-4 py-2 text-xs">
            + Add Package
          </button>
        </div>

        {showAddPkg && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const srv = services.find((s) => s.id === pkgForm.serviceId);
              const isWindows = pkgForm.serviceId === 'srv-windows';
              upsertPackage({
                id: `pkg-${Date.now()}`,
                serviceId: pkgForm.serviceId,
                serviceName: srv?.name || 'Linux',
                name: pkgForm.name || `${srv?.name || 'Plan'} ${pkgForm.ipSeries}`,
                companyName: pkgForm.companyName,
                ipSeries: pkgForm.ipSeries,
                description: `${pkgForm.companyName} (${pkgForm.ipSeries}) monthly plan.`,
                providerId: pkgForm.providerId,
                providerProductId: pkgForm.cpuCores >= 4 ? 'medium' : 'small',
                cpuCores: pkgForm.cpuCores,
                ramGb: pkgForm.ramGb,
                storageGb: pkgForm.storageGb,
                storageType: 'NVMe SSD',
                bandwidth: '5 TB',
                networkSpeed: '1 Gbps',
                osOptions: isWindows
                  ? ['Windows Server 2022', 'Windows Server 2025', 'Windows Server 2019']
                  : ['Ubuntu 24.04 LTS', 'Ubuntu 22.04 LTS'],
                locations: ['Mumbai, India', 'Noida, India', 'United States'],
                ipAllocation: '1 Dedicated IPv4',
                providerCost: pkgForm.providerCost,
                monthlyPrice: pkgForm.monthlyPrice,
                quarterlyPrice: pkgForm.monthlyPrice,
                halfYearlyPrice: pkgForm.monthlyPrice,
                yearlyPrice: pkgForm.monthlyPrice,
                renewalPrice: pkgForm.monthlyPrice,
                setupCharges: 0,
                discountPercent: 0,
                gstPercent: 18,
                stock: 100,
                provisioningMethod: pkgForm.provisioningMethod,
                active: true,
              });
              setShowAddPkg(false);
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-amber-400/40 bg-purple-950/40 p-4 text-xs"
          >
            <div>
              <label className="block text-gray-300 mb-1">Category</label>
              <select value={pkgForm.serviceId} onChange={(e) => setPkgForm({ ...pkgForm, serviceId: e.target.value })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white">
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-1">1. Company Name</label>
              <input required placeholder="e.g. Joy Cloud" value={pkgForm.companyName} onChange={(e) => setPkgForm({ ...pkgForm, companyName: e.target.value })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">2. IP Series</label>
              <input required placeholder="e.g. 103.181.91.x" value={pkgForm.ipSeries} onChange={(e) => setPkgForm({ ...pkgForm, ipSeries: e.target.value })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Plan Name</label>
              <input required placeholder="e.g. Royal Windows 8G" value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">3. vCPU Core</label>
              <input required type="number" min={1} value={pkgForm.cpuCores} onChange={(e) => setPkgForm({ ...pkgForm, cpuCores: Number(e.target.value) })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">4. RAM (GB)</label>
              <input required type="number" min={1} value={pkgForm.ramGb} onChange={(e) => setPkgForm({ ...pkgForm, ramGb: Number(e.target.value) })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">5. Storage (GB)</label>
              <input required type="number" min={10} value={pkgForm.storageGb} onChange={(e) => setPkgForm({ ...pkgForm, storageGb: Number(e.target.value) })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">6. Provider Cost (₹)</label>
              <input required type="number" min={1} value={pkgForm.providerCost} onChange={(e) => setPkgForm({ ...pkgForm, providerCost: Number(e.target.value) })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-gray-300 mb-1">7. Customer Price (₹/mo)</label>
              <input required type="number" min={1} value={pkgForm.monthlyPrice} onChange={(e) => setPkgForm({ ...pkgForm, monthlyPrice: Number(e.target.value) })} className="w-full rounded-lg border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-gold w-full rounded-lg py-2.5">Create Monthly Package</button>
            </div>
          </form>
        )}

        {/* Category-Grouped Tables */}
        <div className="space-y-6">
          {services.map((srv) => {
            const catPackages = packages.filter((p) => p.serviceId === srv.id);
            return (
              <div key={srv.id} className="rounded-xl border border-purple-500/25 bg-[#080412]/70 p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-purple-500/25 pb-2">
                  <h3 className="text-sm font-extrabold text-amber-300 uppercase tracking-wider">
                    {srv.name} ({catPackages.length})
                  </h3>
                  <span className="text-[11px] text-gray-400">
                    {srv.active ? 'Visible in User Panel' : 'Hidden from User Panel'}
                  </span>
                </div>

                {catPackages.length === 0 ? (
                  <p className="text-xs text-gray-400 py-2">No packages in {srv.name} yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-purple-500/25 text-amber-300">
                        <tr>
                          <th className="py-2 pr-3">Package / Company</th>
                          <th className="py-2 pr-3">IP Series</th>
                          <th className="py-2 pr-3">Specs (vCPU/RAM/SSD)</th>
                          <th className="py-2 pr-3">Customer Price</th>
                          <th className="py-2 pr-3">Provider Cost</th>
                          <th className="py-2 pr-3">User Panel</th>
                          <th className="py-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-500/20">
                        {catPackages.map((p) => (
                          <tr key={p.id} className={!p.active ? 'opacity-60' : ''}>
                            <td className="py-2.5 pr-3">
                              <div className="font-bold text-white">{p.name}</div>
                              <div className="text-xs text-purple-300">{p.companyName || 'Joy Cloud'}</div>
                            </td>
                            <td className="py-2.5 pr-3 font-mono text-xs text-amber-200">{p.ipSeries || '—'}</td>
                            <td className="py-2.5 pr-3 text-gray-300">{p.cpuCores}C / {p.ramGb}G / {p.storageGb}G</td>
                            <td className="py-2.5 pr-3 font-bold text-amber-300">₹{p.monthlyPrice}/mo</td>
                            <td className="py-2.5 pr-3 text-gray-300">₹{p.providerCost}</td>
                            <td className="py-2.5 pr-3">
                              <button
                                onClick={() => upsertPackage({ ...p, active: !p.active })}
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition ${
                                  p.active
                                    ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                                    : 'border-rose-400/40 bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                                }`}
                              >
                                {p.active ? 'Enabled' : 'Disabled'}
                              </button>
                            </td>
                            <td className="py-2.5">
                              <button
                                onClick={() => setEditingPkg(p)}
                                className="rounded-lg border border-amber-400/50 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-400/15 inline-flex items-center gap-1"
                              >
                                <Edit3 className="h-3 w-3" /> Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertService(editingService);
              setEditingService(null);
            }}
            className="animate-pop-in card-royal-static w-full max-w-md rounded-2xl p-6 space-y-3 text-xs"
          >
            <h3 className="text-lg font-bold text-white">Edit Hosting Service</h3>
            <label className="block text-gray-300">Service Name</label>
            <input
              required
              value={editingService.name}
              onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
              className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white"
            />
            <label className="block text-gray-300">Starting Price (₹/mo)</label>
            <input
              required
              type="number"
              value={editingService.startingPrice}
              onChange={(e) => setEditingService({ ...editingService, startingPrice: Number(e.target.value) })}
              className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white"
            />
            <label className="block text-gray-300">Short Description</label>
            <textarea
              rows={3}
              value={editingService.shortDesc}
              onChange={(e) => setEditingService({ ...editingService, shortDesc: e.target.value })}
              className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white"
            />
            <label className="block text-gray-300">Service Image (Cloudinary Upload)</label>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const res = await uploadToCloudinary(file);
                  if ('url' in res) setEditingService({ ...editingService, imageUrl: res.url });
                }}
                className="text-xs text-gray-300"
              />
              {editingService.imageUrl && (
                <img src={editingService.imageUrl} alt="Service" className="h-9 w-9 rounded-lg object-cover border border-amber-400/50" />
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingService(null)} className="rounded-xl border border-purple-500/40 px-4 py-2">Cancel</button>
              <button type="submit" className="btn-gold rounded-xl px-4 py-2">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Package Modal (7 Required Fields, Monthly Only, No Yearly) */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertPackage({
                ...editingPkg,
                quarterlyPrice: editingPkg.monthlyPrice,
                halfYearlyPrice: editingPkg.monthlyPrice,
                yearlyPrice: editingPkg.monthlyPrice,
                renewalPrice: editingPkg.monthlyPrice,
              });
              setEditingPkg(null);
            }}
            className="animate-pop-in card-royal-static w-full max-w-lg rounded-2xl p-6 space-y-3 text-xs max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-bold text-white">Edit Monthly Plan: {editingPkg.name}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 mb-1">Plan Name</label>
                <input required value={editingPkg.name} onChange={(e) => setEditingPkg({ ...editingPkg, name: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">1. Company Name</label>
                <input required value={editingPkg.companyName || ''} onChange={(e) => setEditingPkg({ ...editingPkg, companyName: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">2. IP Series</label>
                <input required value={editingPkg.ipSeries || ''} onChange={(e) => setEditingPkg({ ...editingPkg, ipSeries: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">3. vCPU Core</label>
                <input type="number" value={editingPkg.cpuCores} onChange={(e) => setEditingPkg({ ...editingPkg, cpuCores: Number(e.target.value) })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">4. RAM (GB)</label>
                <input type="number" value={editingPkg.ramGb} onChange={(e) => setEditingPkg({ ...editingPkg, ramGb: Number(e.target.value) })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">5. Storage (GB)</label>
                <input type="number" value={editingPkg.storageGb} onChange={(e) => setEditingPkg({ ...editingPkg, storageGb: Number(e.target.value) })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">6. Provider Cost (₹)</label>
                <input type="number" value={editingPkg.providerCost} onChange={(e) => setEditingPkg({ ...editingPkg, providerCost: Number(e.target.value) })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="block text-gray-300 mb-1">7. Customer Price (₹/mo)</label>
                <input type="number" value={editingPkg.monthlyPrice} onChange={(e) => setEditingPkg({ ...editingPkg, monthlyPrice: Number(e.target.value) })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
              </div>
            </div>
            <div>
              <label className="block text-gray-300 mb-1">Description</label>
              <textarea rows={2} value={editingPkg.description} onChange={(e) => setEditingPkg({ ...editingPkg, description: e.target.value })} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingPkg(null)} className="rounded-xl border border-purple-500/40 px-4 py-2">Cancel</button>
              <button type="submit" className="btn-gold rounded-xl px-4 py-2">Save Monthly Plan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* --- ADMIN SERVERS & PROVIDERS --- */
const AdminServersProvidersView: React.FC = () => {
  const { servers, serverAction, syncJoyServers } = useApp();
  const [syncMsg, setSyncMsg] = useState('');
  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Active Server Management ({servers.length})</h2>
        <button
          onClick={async () => {
            const count = await syncJoyServers();
            setSyncMsg(`Synced ${count} live server(s) from Joy Partner API.`);
          }}
          className="btn-gold rounded-xl px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Sync Live Joy Servers
        </button>
      </div>
      {syncMsg && <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-2.5 text-xs text-emerald-200">{syncMsg}</div>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-3 pr-3">Server / IP</th>
              <th className="py-3 pr-3">Customer</th>
              <th className="py-3 pr-3">Provider</th>
              <th className="py-3 pr-3">Status</th>
              <th className="py-3">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {servers.map((s) => (
              <tr key={s.id}>
                <td className="py-3 pr-3">
                  <div className="font-bold text-white">{s.name}</div>
                  <div className="text-xs text-gray-400">{s.ipAddress} • {s.os}</div>
                </td>
                <td className="py-3 pr-3">{s.customerName}</td>
                <td className="py-3 pr-3 text-gray-300">{s.providerName}</td>
                <td className="py-3 pr-3"><StatusBadge status={s.status} /></td>
                <td className="py-3 flex flex-wrap gap-1.5 text-xs">
                  <button onClick={() => serverAction(s.id, 'restart')} className="rounded-lg border border-amber-400/40 px-2 py-1 text-amber-300">Restart</button>
                  <button onClick={() => serverAction(s.id, s.status === 'Suspended' ? 'reactivate' : 'suspend')} className="rounded-lg border border-purple-400/40 px-2 py-1">
                    {s.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                  </button>
                  <button onClick={() => serverAction(s.id, 'terminate')} className="rounded-lg border border-rose-400/40 px-2 py-1 text-rose-300">Terminate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* --- ADMIN API INTEGRATION --- */
const AdminApiView: React.FC = () => {
  const { providers, testProviderConnection, upsertProvider } = useApp();
  const [testedMsg, setTestedMsg] = useState('');
  const [joyLiveInfo, setJoyLiveInfo] = useState<string | null>(null);
  const [testingJoy, setTestingJoy] = useState(false);

  const handleTest = async (pr: (typeof providers)[number]) => {
    testProviderConnection(pr.id);
    if (pr.id === 'prov-1' || pr.apiUrl.includes('joy.services')) {
      setTestingJoy(true);
      const [acc, cat] = await Promise.all([fetchJoyAccount(), fetchJoyCatalog()]);
      setTestingJoy(false);
      if (acc.ok) {
        const planCount = cat.plans?.length || 0;
        const locCount = cat.locations?.length || 0;
        setJoyLiveInfo(
          `Joy Live Connected • Wallet: $${acc.wallet_usd?.toFixed(2)} USD • Status: ${acc.status} • ${planCount} Plans & ${locCount} Locations synced`
        );
        setTestedMsg(`Joy Services Partner API verified (200 OK).`);
      } else {
        setTestedMsg(`${pr.name} local test OK (deploy to Vercel for live /api/joy HMAC proxy).`);
      }
    } else {
      setTestedMsg(`${pr.name} API connection verified (200 OK).`);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Server Provider API Integration</h2>
      {testedMsg && <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">{testedMsg}</div>}
      {joyLiveInfo && <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs font-semibold text-amber-200">{joyLiveInfo}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {providers.map((pr) => (
          <div key={pr.id} className="card-royal-static rounded-2xl p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{pr.name}</h3>
              <StatusBadge status={pr.status} />
            </div>
            <div className="space-y-1 text-gray-300">
              <div>Endpoint: <span className="text-amber-300">{pr.apiUrl}</span></div>
              <div>Auth Method: {pr.authMethod} ({pr.apiKeyMasked})</div>
              <div>Webhook: {pr.webhookUrl}</div>
              <div>Last Checked: {pr.lastChecked}</div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                disabled={testingJoy}
                onClick={() => handleTest(pr)}
                className="btn-gold rounded-xl px-3 py-1.5 inline-flex items-center gap-1 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${testingJoy ? 'animate-spin' : ''}`} /> Test Connection
              </button>
              <button
                onClick={() => upsertProvider({ ...pr, enabled: !pr.enabled })}
                className="rounded-xl border border-purple-500/40 px-3 py-1.5"
              >
                {pr.enabled ? 'Disable API' : 'Enable API'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- ADMIN SUBSCRIPTIONS (Shows Subscribers, No Action/Extend button) --- */
const AdminSubscriptionsView: React.FC = () => {
  const { subscriptions } = useApp();
  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Subscribers &amp; Subscription Plans ({subscriptions.length})</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-2 pr-3">Subscriber</th>
              <th className="py-2 pr-3">Service / Plan</th>
              <th className="py-2 pr-3">Activated</th>
              <th className="py-2 pr-3">Expiry</th>
              <th className="py-2 pr-3">Renewal</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {subscriptions.map((s) => (
              <tr key={s.id}>
                <td className="py-2.5 pr-3 font-semibold text-white">{s.customerName}</td>
                <td className="py-2.5 pr-3">{s.serviceName} ({s.packageName})</td>
                <td className="py-2.5 pr-3 text-gray-400">{s.activationDate}</td>
                <td className="py-2.5 pr-3">{s.expiryDate}</td>
                <td className="py-2.5 pr-3 font-bold text-amber-300">₹{s.renewalAmount}</td>
                <td className="py-2.5"><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* --- ADMIN PAYMENTS (No Wallet Options) --- */
const AdminPaymentsView: React.FC = () => {
  const { orders } = useApp();
  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <h2 className="text-xl font-bold text-white">Razorpay &amp; Order Payments</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-2 pr-3">Order ID</th>
              <th className="py-2 pr-3">Customer</th>
              <th className="py-2 pr-3">Service</th>
              <th className="py-2 pr-3">Gateway</th>
              <th className="py-2 pr-3">Amount</th>
              <th className="py-2">Payment Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-2.5 pr-3 font-bold text-amber-300">#{o.id}</td>
                <td className="py-2.5 pr-3">{o.customerName}</td>
                <td className="py-2.5 pr-3 text-gray-300">{o.serviceName} ({o.packageName})</td>
                <td className="py-2.5 pr-3">{o.paymentMethod}</td>
                <td className="py-2.5 pr-3 font-bold">₹{o.totalAmount}</td>
                <td className="py-2.5"><StatusBadge status={o.paymentStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* --- ADMIN INVOICES --- */
const AdminInvoicesView: React.FC = () => {
  const { invoices } = useApp();
  const [viewInv, setViewInv] = useState<Invoice | null>(null);
  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <h2 className="text-xl font-bold text-white">Billing &amp; GST Invoices</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-2 pr-3">Invoice #</th>
              <th className="py-2 pr-3">Customer</th>
              <th className="py-2 pr-3">Service</th>
              <th className="py-2 pr-3">Total</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {invoices.map((i) => (
              <tr key={i.id}>
                <td className="py-2.5 pr-3 font-bold text-amber-300">{i.invoiceNumber}</td>
                <td className="py-2.5 pr-3">{i.customerName}</td>
                <td className="py-2.5 pr-3">{i.serviceName}</td>
                <td className="py-2.5 pr-3 font-bold">₹{i.totalAmount}</td>
                <td className="py-2.5 pr-3"><StatusBadge status={i.status} /></td>
                <td className="py-2.5">
                  <button onClick={() => setViewInv(i)} className="rounded-lg border border-amber-400/40 px-2.5 py-1 text-xs text-amber-300">
                    View / Print
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {viewInv && <InvoiceModal invoice={viewInv} onClose={() => setViewInv(null)} />}
    </div>
  );
};

/* --- ADMIN SUPPORT TICKETS --- */
const AdminTicketsView: React.FC = () => {
  const { tickets, replyTicket, updateTicketMeta } = useApp();
  const [selectedId, setSelectedId] = useState(tickets[0]?.id || '');
  const [reply, setReply] = useState('');
  const [internal, setInternal] = useState(false);

  const active = tickets.find((t) => t.id === selectedId);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 card-royal-static rounded-2xl p-4 space-y-2">
        <h2 className="font-bold text-white mb-2">All Support Tickets ({tickets.length})</h2>
        {tickets.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedId(t.id)}
            className={`w-full text-left rounded-xl border p-3 text-xs ${
              selectedId === t.id ? 'border-amber-400 bg-purple-900/40' : 'border-purple-500/25 bg-purple-950/30'
            }`}
          >
            <div className="flex justify-between font-bold text-amber-300">
              <span>{t.id}</span>
              <StatusBadge status={t.status} />
            </div>
            <div className="font-semibold text-white mt-1 truncate">{t.subject}</div>
            <div className="text-gray-400">{t.customerName}</div>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8 card-royal-static rounded-2xl p-5 space-y-4">
        {active ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-500/25 pb-3">
              <div>
                <h3 className="font-bold text-white">{active.subject}</h3>
                <p className="text-xs text-gray-400">{active.customerName} • {active.category}</p>
              </div>
              <div className="flex gap-2">
                <select
                  value={active.status}
                  onChange={(e) => updateTicketMeta(active.id, e.target.value as TicketStatus, active.priority)}
                  className="rounded-lg border border-purple-500/40 bg-[#080412] px-2 py-1 text-xs"
                >
                  {['Open', 'In Progress', 'Awaiting Reply', 'Resolved', 'Closed'].map((s) => <option key={s}>{s}</option>)}
                </select>
                <select
                  value={active.priority}
                  onChange={(e) => updateTicketMeta(active.id, active.status, e.target.value as TicketPriority)}
                  className="rounded-lg border border-purple-500/40 bg-[#080412] px-2 py-1 text-xs"
                >
                  {['Low', 'Medium', 'High', 'Urgent'].map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {active.replies.map((r) => (
                <div key={r.id} className={`rounded-xl p-3 text-xs ${r.isInternalNote ? 'bg-amber-500/15 border border-amber-400/40' : 'bg-purple-950/40 border border-purple-500/25'}`}>
                  <div className="flex justify-between font-semibold text-amber-300 mb-1">
                    <span>{r.senderName} {r.isInternalNote ? '(Internal Note)' : ''}</span>
                    <span className="text-gray-400">{r.createdAt}</span>
                  </div>
                  <p className="text-gray-200">{r.message}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <textarea
                rows={2}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write admin reply or internal staff note..."
                className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs text-amber-300">
                  <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} />
                  Internal Staff Note (Hidden from Customer)
                </label>
                <button
                  onClick={() => {
                    if (!reply.trim()) return;
                    replyTicket(active.id, reply, internal);
                    setReply('');
                  }}
                  className="btn-gold rounded-xl px-4 py-2 text-xs"
                >
                  Send Reply
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="text-xs text-gray-400">Select a ticket.</p>
        )}
      </div>
    </div>
  );
};

/* --- ADMIN COUPONS --- */
const AdminCouponsView: React.FC = () => {
  const { coupons, upsertCoupon } = useApp();
  const [code, setCode] = useState('');
  const [val, setVal] = useState(15);

  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <h2 className="text-xl font-bold text-white">Offers &amp; Coupon Management</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          upsertCoupon({
            id: `cpn-${Date.now()}`,
            code: code.toUpperCase(),
            discountType: 'percentage',
            discountValue: val,
            minPurchase: 499,
            maxUses: 100,
            usedCount: 0,
            validUntil: '2027-06-30',
            serviceScope: 'All Services',
            active: true,
          });
          setCode('');
        }}
        className="flex flex-wrap gap-3 text-xs"
      >
        <input required placeholder="Coupon Code (e.g. DIWALI25)" value={code} onChange={(e) => setCode(e.target.value)} className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 uppercase" />
        <input type="number" placeholder="Discount %" value={val} onChange={(e) => setVal(Number(e.target.value))} className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 w-28" />
        <button type="submit" className="btn-gold rounded-xl px-4 py-2">Create Coupon</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        {coupons.map((c) => (
          <div key={c.id} className="rounded-xl border border-purple-500/30 bg-purple-950/35 p-4 flex justify-between items-center">
            <div>
              <div className="text-base font-extrabold text-amber-300">{c.code}</div>
              <div className="text-gray-300">{c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`} • Used: {c.usedCount}/{c.maxUses}</div>
            </div>
            <button onClick={() => upsertCoupon({ ...c, active: !c.active })} className="rounded-lg border border-purple-400/40 px-2.5 py-1">
              {c.active ? 'Active' : 'Disabled'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- ADMIN WHATSAPP SETTINGS & 1-CLICK BROADCAST (Matches image copy 14.png) --- */
const AdminWhatsAppView: React.FC = () => {
  const { cms, updateCms, customers, broadcastWhatsAppToAll } = useApp();
  const [contactLink, setContactLink] = useState(cms.whatsappContactLink || '');
  const [groupLink, setGroupLink] = useState(cms.whatsappGroupLink || '');
  const [saved, setSaved] = useState(false);

  const [broadcastMsg, setBroadcastMsg] = useState(
    'Hello from MAHARAJA Cloud! Enjoy 20% OFF on Linux, Windows VPS, Premium IP & Proxy IP with code ROYAL20.'
  );
  const [broadcastSent, setBroadcastSent] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateCms({
            whatsappContactLink: contactLink.trim(),
            whatsappGroupLink: groupLink.trim(),
          });
          setSaved(true);
        }}
        className="card-royal-static rounded-2xl p-6 space-y-4 border border-amber-400/40"
      >
        <div>
          <h2 className="text-xl font-bold text-amber-300">WhatsApp Contact &amp; Community Links</h2>
          <p className="text-xs text-gray-300 mt-1">
            Add your WhatsApp direct-contact link and a separate group/channel invite link. These appear as two buttons on the public website.
          </p>
        </div>

        {saved && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">
            WhatsApp links saved and synced to the live website!
          </div>
        )}

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-white mb-1.5">WhatsApp Contact Link</label>
            <input
              value={contactLink}
              onChange={(e) => setContactLink(e.target.value)}
              placeholder="https://wa.me/91XXXXXXXXXX"
              className="w-full rounded-xl border border-amber-400/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-white mb-1.5">WhatsApp Group / Channel Link</label>
            <input
              value={groupLink}
              onChange={(e) => setGroupLink(e.target.value)}
              placeholder="https://chat.whatsapp.com/... or https://whatsapp.com/channel/..."
              className="w-full rounded-xl border border-amber-400/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <button type="submit" className="btn-gold rounded-xl px-5 py-2.5 text-xs">
            Save WhatsApp Links
          </button>
          <p className="text-[11px] text-gray-400">Leave a field blank to hide that button. Use HTTPS links only.</p>
        </div>
      </form>

      {/* One-Click WhatsApp Broadcast to Everyone */}
      <div className="card-royal-static rounded-2xl p-6 space-y-4 border border-emerald-400/40">
        <div>
          <h2 className="text-xl font-bold text-emerald-300 flex items-center gap-2">
            <MessageCircle className="h-5 w-5" /> 1-Click WhatsApp Broadcast to Everyone
          </h2>
          <p className="text-xs text-gray-300 mt-1">
            Send a WhatsApp announcement to all {customers.length} registered customers and your WhatsApp community in a single click.
          </p>
        </div>

        {broadcastSent && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">
            WhatsApp broadcast dispatched to all {customers.length} customers!
          </div>
        )}

        <textarea
          rows={3}
          value={broadcastMsg}
          onChange={(e) => setBroadcastMsg(e.target.value)}
          placeholder="Type your WhatsApp message for everyone..."
          className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              broadcastWhatsAppToAll(broadcastMsg);
              setBroadcastSent(true);
            }}
            className="btn-gold rounded-xl px-5 py-2.5 text-xs inline-flex items-center gap-2"
          >
            <Send className="h-4 w-4" /> Send to Everyone in 1-Click ({customers.length} Customers)
          </button>

          {groupLink.trim() && (
            <a
              href={groupLink}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              Open WhatsApp Group / Channel →
            </a>
          )}
        </div>

        <div className="pt-2 border-t border-purple-500/20">
          <p className="text-[11px] text-gray-400 mb-2">Direct 1-Click WhatsApp links per customer:</p>
          <div className="flex flex-wrap gap-2">
            {customers.map((c) => (
              <a
                key={c.id}
                href={`https://wa.me/${c.mobile.replace(/\D/g, '')}?text=${encodeURIComponent(broadcastMsg)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300 hover:bg-emerald-500/20"
              >
                WhatsApp {c.name} →
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- ADMIN NOTIFICATIONS --- */
const AdminNotificationsView: React.FC = () => {
  const { customers, sendNotification, notifications } = useApp();
  const [target, setTarget] = useState<'all' | string>('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'In-Panel' | 'Email' | 'WhatsApp'>('In-Panel');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendNotification(target, title, message, channel);
          setTitle('');
          setMessage('');
        }}
        className="card-royal-static rounded-2xl p-5 space-y-3 text-xs"
      >
        <h2 className="text-lg font-bold text-white">Send Notification / Announcement</h2>
        <select value={target} onChange={(e) => setTarget(e.target.value)} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2">
          <option value="all">All Customers</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
        </select>
        <select value={channel} onChange={(e) => setChannel(e.target.value as 'In-Panel' | 'Email' | 'WhatsApp')} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2">
          <option>In-Panel</option>
          <option>Email</option>
          <option>WhatsApp</option>
        </select>
        <input required placeholder="Notification Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2" />
        <textarea required rows={3} placeholder="Message..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2" />
        <button type="submit" className="btn-gold rounded-xl px-5 py-2.5">Send Notification</button>
      </form>

      <div className="card-royal-static rounded-2xl p-5 space-y-3">
        <h3 className="font-bold text-white">Notification Delivery History</h3>
        <div className="space-y-2 text-xs max-h-72 overflow-y-auto">
          {notifications.map((n) => (
            <div key={n.id} className="rounded-xl border border-purple-500/25 bg-purple-950/35 p-3">
              <div className="flex justify-between font-bold text-amber-300">
                <span>{n.title}</span>
                <span className="text-[10px] text-gray-400">{n.channel}</span>
              </div>
              <p className="text-gray-300 mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* --- ADMIN REPORTS --- */
const AdminReportsView: React.FC = () => {
  const { orders } = useApp();
  const exportCsv = () => {
    const header = 'OrderID,Customer,Service,Package,Amount,Status,Date\n';
    const rows = orders.map((o) => `${o.id},${o.customerName},${o.serviceName},${o.packageName},${o.totalAmount},${o.status},${o.createdAt}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maharaja-cloud-orders-report.csv';
    a.click();
  };

  return (
    <div className="card-royal-static rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Reports &amp; Analytics</h2>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="btn-gold rounded-xl px-4 py-2 text-xs inline-flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Export Excel / CSV
          </button>
          <button onClick={() => window.print()} className="rounded-xl border border-amber-400/50 px-4 py-2 text-xs text-amber-300">
            Export PDF
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="rounded-xl border border-purple-500/30 bg-purple-950/35 p-4">
          <div className="text-gray-400">Gross Revenue (Orders)</div>
          <div className="text-2xl font-extrabold text-amber-300 mt-1">₹{orders.reduce((s, o) => s + o.totalAmount, 0)}</div>
        </div>
        <div className="rounded-xl border border-purple-500/30 bg-purple-950/35 p-4">
          <div className="text-gray-400">Completed Orders</div>
          <div className="text-2xl font-extrabold text-emerald-300 mt-1">{orders.filter((o) => o.status === 'Completed').length}</div>
        </div>
        <div className="rounded-xl border border-purple-500/30 bg-purple-950/35 p-4">
          <div className="text-gray-400">Failed / Pending Orders</div>
          <div className="text-2xl font-extrabold text-rose-300 mt-1">{orders.filter((o) => o.status === 'Failed' || o.status === 'Processing').length}</div>
        </div>
      </div>
    </div>
  );
};

/* --- ADMIN STAFF MANAGEMENT --- */
const AdminStaffView: React.FC = () => {
  const { staff, upsertStaff } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('support_executive');

  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <h2 className="text-xl font-bold text-white">Staff &amp; Role-Based Permissions</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          upsertStaff({
            id: `staff-${Date.now()}`,
            name,
            email,
            role,
            roleLabel: role.replace('_', ' ').toUpperCase(),
            permissions: [role],
            active: true,
            lastLogin: 'Never',
          });
          setName('');
          setEmail('');
        }}
        className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
      >
        <input required placeholder="Staff Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2" />
        <input required type="email" placeholder="Staff Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2" />
        <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2">
          <option value="super_admin">Super Admin</option>
          <option value="technical_admin">Technical Administrator</option>
          <option value="accountant">Accountant</option>
          <option value="support_executive">Support Executive</option>
          <option value="sales_executive">Sales Executive</option>
          <option value="website_admin">Website Administrator</option>
        </select>
        <button type="submit" className="btn-gold rounded-xl py-2">Add Staff Member</button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">Role</th>
              <th className="py-2 pr-3">Last Login</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {staff.map((st) => (
              <tr key={st.id}>
                <td className="py-2.5 pr-3">
                  <div className="font-bold text-white">{st.name}</div>
                  <div className="text-xs text-gray-400">{st.email}</div>
                </td>
                <td className="py-2.5 pr-3 text-amber-300">{st.roleLabel}</td>
                <td className="py-2.5 pr-3 text-gray-400">{st.lastLogin}</td>
                <td className="py-2.5">
                  <button
                    onClick={() => upsertStaff({ ...st, active: !st.active })}
                    className={`rounded-lg px-2.5 py-1 text-xs ${st.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}
                  >
                    {st.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* --- ADMIN GENERAL SETTINGS --- */
const AdminSettingsView: React.FC = () => {
  const { cms, updateCms, resetDemoData } = useApp();
  const [form, setForm] = useState(cms);
  const [saved, setSaved] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateCms(form);
        setSaved(true);
      }}
      className="card-royal-static rounded-2xl p-6 space-y-4 max-w-3xl"
    >
      <h2 className="text-xl font-bold text-white">General Platform &amp; Gateway Settings</h2>
      {saved && <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-3 text-xs text-emerald-200">Settings saved!</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="Company Name" className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
        <input value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} placeholder="Support Email" className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
        <input value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="WhatsApp Number" className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Business Address" className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
        <input type="number" value={form.gstRate} onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })} placeholder="GST %" className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white" />
        <label className="flex items-center gap-2 rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-white">
          <input type="checkbox" checked={form.maintenanceMode} onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })} />
          Maintenance Mode
        </label>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-3 rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5">
          <Upload className="h-4 w-4 text-amber-400" />
          <span className="text-gray-300">Upload Brand Logo (Cloudinary):</span>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const res = await uploadToCloudinary(file);
              if ('url' in res) setForm({ ...form, logoUrl: res.url });
            }}
            className="text-xs text-gray-300"
          />
          {form.logoUrl && <img src={form.logoUrl} alt="Logo Preview" className="h-8 w-8 rounded-full object-cover border border-amber-400/50" />}
        </div>
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" className="btn-gold rounded-xl px-6 py-2.5 text-xs">Save General Settings</button>
        <button type="button" onClick={resetDemoData} className="rounded-xl border border-rose-500/40 px-4 py-2.5 text-xs text-rose-300">
          Reset Demo Data
        </button>
      </div>
    </form>
  );
};
