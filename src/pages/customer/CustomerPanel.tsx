import React, { useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Home,
  Layers,
  LogOut,
  Menu,
  Play,
  PlusCircle,
  Power,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  Settings,
  ShoppingCart,
  Terminal,
  Ticket,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../../components/BrandLogo';
import { StatusBadge } from '../../components/StatusBadge';
import { ServiceIcon } from '../../components/ServiceIcon';
import { InvoiceModal } from '../../components/InvoiceModal';
import { Invoice, SupportTicket, TicketPriority } from '../../types';

export const CustomerPanel: React.FC = () => {
  const {
    currentCustomer,
    logout,
    orders,
    servers,
    subscriptions,
    transactions,
    invoices,
    tickets,
    services,
    notifications,
    markNotificationsRead,
    addWalletBalance,
    serverAction,
    renewSubscription,
    toggleAutoRenew,
    payInvoice,
    createTicket,
    replyTicket,
    updateCustomerProfile,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  if (!currentCustomer) {
    return <Navigate to="/login" replace />;
  }

  const myOrders = useMemo(() => orders.filter((o) => o.customerId === currentCustomer.id), [orders, currentCustomer.id]);
  const myServers = useMemo(() => servers.filter((s) => s.customerId === currentCustomer.id), [servers, currentCustomer.id]);
  const mySubs = useMemo(() => subscriptions.filter((s) => s.customerId === currentCustomer.id), [subscriptions, currentCustomer.id]);
  const myTxns = useMemo(() => transactions.filter((t) => t.customerId === currentCustomer.id), [transactions, currentCustomer.id]);
  const myInvoices = useMemo(() => invoices.filter((i) => i.customerId === currentCustomer.id), [invoices, currentCustomer.id]);
  const myTickets = useMemo(() => tickets.filter((t) => t.customerId === currentCustomer.id), [tickets, currentCustomer.id]);
  const myNotifs = useMemo(
    () => notifications.filter((n) => n.customerId === 'all' || n.customerId === currentCustomer.id),
    [notifications, currentCustomer.id]
  );
  const unreadCount = myNotifs.filter((n) => !n.read).length;

  const navItems = [
    { label: 'Dashboard', path: '/customer', icon: Home },
    { label: 'Recent Orders', path: '/customer/orders', icon: ShoppingCart },
    { label: 'Services', path: '/customer/services', icon: Layers },
    { label: 'My Servers', path: '/customer/servers', icon: Server },
    { label: 'Subscriptions', path: '/customer/subscriptions', icon: CalendarClock },
    { label: 'Billing & Invoices', path: '/customer/billing', icon: FileText },
    { label: 'Wallet & Transactions', path: '/customer/wallet', icon: Wallet },
    { label: 'Support Tickets', path: '/customer/tickets', icon: Headphones },
    { label: 'Account Settings', path: '/customer/settings', icon: Settings },
  ];

  const isActive = (path: string) =>
    path === '/customer' ? location.pathname === '/customer' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-[#06030b] text-white flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/70 lg:hidden" />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-purple-500/30 bg-[#0a0414]/98 backdrop-blur-xl flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" />
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="rounded-xl border border-amber-400/30 bg-purple-950/40 px-3 py-1.5 text-center text-xs font-semibold text-amber-300">
            Customer Panel
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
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
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/15 transition"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
        <div className="p-4 border-t border-purple-500/20 text-xs text-gray-400">
          Wallet: <span className="font-bold text-amber-300">₹{currentCustomer.walletBalance}</span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-purple-500/25 bg-[#090412]/90 backdrop-blur-xl px-4 py-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-purple-500/40 p-2 text-amber-300"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-white truncate">Customer Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  markNotificationsRead();
                }}
                className="relative rounded-xl border border-purple-500/40 bg-purple-950/50 p-2 text-gray-200 hover:border-amber-400"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 card-royal-static rounded-2xl p-3 shadow-2xl z-50 space-y-2">
                  <div className="text-xs font-bold text-amber-300 uppercase">Notifications</div>
                  {myNotifs.slice(0, 4).map((n) => (
                    <div key={n.id} className="rounded-xl border border-purple-500/20 bg-purple-950/40 p-2.5 text-xs">
                      <div className="font-semibold text-white">{n.title}</div>
                      <div className="text-gray-300 mt-0.5">{n.message}</div>
                      <div className="text-[10px] text-gray-400 mt-1">{n.createdAt}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-full border border-purple-500/40 bg-purple-950/60 px-3 py-1.5 text-xs sm:text-sm">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-[#06030b] font-bold text-xs">
                {currentCustomer.name.charAt(0)}
              </span>
              <span className="hidden sm:inline font-medium">Hi, {currentCustomer.name}</span>
            </div>
          </div>
        </header>

        {/* Sub-Routes */}
        <main className="animated-section-bg flex-1 p-4 sm:p-6 space-y-6">
          <Routes>
            <Route
              path="/"
              element={
                <CustomerOverview
                  name={currentCustomer.name}
                  walletBalance={currentCustomer.walletBalance}
                  orders={myOrders}
                  servers={myServers}
                  subs={mySubs}
                  tickets={myTickets}
                  services={services}
                />
              }
            />
            <Route path="/orders" element={<CustomerOrdersView orders={myOrders} invoices={myInvoices} />} />
            <Route path="/services" element={<CustomerServicesView />} />
            <Route path="/servers" element={<CustomerServersView servers={myServers} onAction={serverAction} />} />
            <Route
              path="/subscriptions"
              element={<CustomerSubscriptionsView subs={mySubs} onRenew={renewSubscription} onToggle={toggleAutoRenew} />}
            />
            <Route path="/billing" element={<CustomerBillingView invoices={myInvoices} onPay={payInvoice} />} />
            <Route
              path="/wallet"
              element={
                <CustomerWalletView
                  balance={currentCustomer.walletBalance}
                  txns={myTxns}
                  onAddMoney={addWalletBalance}
                />
              }
            />
            <Route
              path="/tickets"
              element={
                <CustomerTicketsView
                  tickets={myTickets}
                  servers={myServers}
                  onCreate={createTicket}
                  onReply={replyTicket}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <CustomerSettingsView
                  customer={currentCustomer}
                  onUpdate={(u) => updateCustomerProfile(currentCustomer.id, u)}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
};

/* --- SUB-VIEWS --- */

const CustomerOverview: React.FC<{
  name: string;
  walletBalance: number;
  orders: ReturnType<typeof useApp>['orders'];
  servers: ReturnType<typeof useApp>['servers'];
  subs: ReturnType<typeof useApp>['subscriptions'];
  tickets: ReturnType<typeof useApp>['tickets'];
  services: ReturnType<typeof useApp>['services'];
}> = ({ name, walletBalance, orders, servers, subs, tickets, services }) => {
  const activeServices = servers.filter((s) => s.status === 'Active').length;
  const activeSubs = subs.filter((s) => s.status === 'Active').length;
  const openTickets = tickets.filter((t) => t.status !== 'Closed' && t.status !== 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Matches image copy 7.png) */}
      <div className="neon-frame relative overflow-hidden rounded-2xl border border-purple-500/40 bg-[#0d0618] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome Back, <span className="text-royal-gold">{name} 👑</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 max-w-lg">
            Manage your VPS, servers, subscriptions and support from a single royal dashboard.
          </p>
        </div>
        <img
          src="/images/hero-desktop.png"
          alt="Servers"
          className="h-28 sm:h-32 w-full md:w-72 rounded-xl object-cover object-right border border-purple-500/30"
        />
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Orders', value: orders.length, icon: ShoppingCart, color: 'text-purple-300' },
          { label: 'Active Services', value: activeServices, icon: Server, color: 'text-emerald-300' },
          { label: 'Active Subscriptions', value: activeSubs, icon: CalendarClock, color: 'text-amber-300' },
          { label: 'Wallet Balance', value: `₹${walletBalance}`, icon: Wallet, color: 'text-amber-400' },
          { label: 'Pending Orders', value: orders.filter((o) => o.status === 'Processing' || o.status === 'Provisioning').length, icon: Zap, color: 'text-sky-300' },
          { label: 'Expired Subscriptions', value: subs.filter((s) => s.status === 'Expired').length, icon: RotateCcw, color: 'text-rose-300' },
          { label: 'Upcoming Renewals', value: activeSubs, icon: RefreshCw, color: 'text-purple-300' },
          { label: 'Open Tickets', value: openTickets, icon: Ticket, color: 'text-sky-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-royal rounded-2xl p-4 flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-950/70 border border-purple-500/30">
              <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-gray-400 truncate">{kpi.label}</div>
              <div className="text-xl font-extrabold text-white">{kpi.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
          <Zap className="h-4 w-4" /> Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link to="/services" className="btn-gold rounded-xl p-3.5 text-center text-xs font-bold flex flex-col items-center gap-2">
            <ShoppingCart className="h-5 w-5" /> Order New Service
          </Link>
          <Link to="/customer/servers" className="card-royal rounded-xl p-3.5 text-center text-xs font-semibold flex flex-col items-center gap-2">
            <Server className="h-5 w-5 text-amber-400" /> Manage Services
          </Link>
          <Link to="/customer/subscriptions" className="card-royal rounded-xl p-3.5 text-center text-xs font-semibold flex flex-col items-center gap-2">
            <CalendarClock className="h-5 w-5 text-amber-400" /> View Subscriptions
          </Link>
          <Link to="/customer/subscriptions" className="card-royal rounded-xl p-3.5 text-center text-xs font-semibold flex flex-col items-center gap-2">
            <RefreshCw className="h-5 w-5 text-amber-400" /> Renew Subscription
          </Link>
          <Link to="/customer/tickets" className="card-royal rounded-xl p-3.5 text-center text-xs font-semibold flex flex-col items-center gap-2">
            <Headphones className="h-5 w-5 text-amber-400" /> Create Ticket
          </Link>
          <Link to="/customer/wallet" className="card-royal rounded-xl p-3.5 text-center text-xs font-semibold flex flex-col items-center gap-2">
            <PlusCircle className="h-5 w-5 text-amber-400" /> Add Wallet Balance
          </Link>
        </div>
      </div>

      {/* Recent Orders & Subscriptions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-royal-static rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">Recent Orders</h3>
            <Link to="/customer/orders" className="text-xs text-amber-400 hover:underline">View All →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-purple-500/30 text-gray-400">
                <tr>
                  <th className="py-2 pr-3">Order ID</th>
                  <th className="py-2 pr-3">Service</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/20">
                {orders.slice(0, 4).map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-3 font-semibold text-amber-300">#{o.id}</td>
                    <td className="py-2.5 pr-3">{o.serviceName}</td>
                    <td className="py-2.5 pr-3">₹{o.totalAmount}</td>
                    <td className="py-2.5"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 card-royal-static rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">Your Subscriptions</h3>
            <Link to="/customer/subscriptions" className="text-xs text-amber-400 hover:underline">View All →</Link>
          </div>
          <div className="space-y-3">
            {subs.slice(0, 3).map((s) => (
              <div key={s.id} className="rounded-xl border border-purple-500/30 bg-purple-950/35 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-white">{s.serviceName}</div>
                  <div className="text-xs text-gray-400">Plan: {s.packageName} • Expires: {s.expiryDate}</div>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Our Services Quick Strip */}
      <div className="card-royal-static rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white">Our Services</h3>
          <Link to="/services" className="text-xs text-amber-400 hover:underline">View All Services →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {services.map((srv) => (
            <Link
              key={srv.id}
              to={`/services?category=${srv.slug}`}
              className="card-royal rounded-xl p-3 text-center flex flex-col items-center gap-2"
            >
              <ServiceIcon name={srv.iconName} className="h-6 w-6 text-amber-400" />
              <div className="text-xs font-semibold text-white">{srv.name}</div>
              <span className="btn-gold rounded-lg px-2.5 py-1 text-[10px]">Order Now →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

const CustomerOrdersView: React.FC<{
  orders: ReturnType<typeof useApp>['orders'];
  invoices: ReturnType<typeof useApp>['invoices'];
}> = ({ orders, invoices }) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewInv, setViewInv] = useState<Invoice | null>(null);

  const filtered = orders.filter((o) => {
    const matchQ = o.id.toLowerCase().includes(query.toLowerCase()) || o.serviceName.toLowerCase().includes(query.toLowerCase());
    const matchS = statusFilter === 'All' || o.status === statusFilter;
    return matchQ && matchS;
  });

  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Recent Orders &amp; Order History</h2>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order ID..."
              className="rounded-xl border border-purple-500/40 bg-[#080412] pl-9 pr-3 py-2 text-xs text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
          >
            <option>All</option>
            <option>Completed</option>
            <option>Provisioning</option>
            <option>Processing</option>
            <option>Pending Payment</option>
            <option>Failed</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-3 pr-4">Order ID</th>
              <th className="py-3 pr-4">Date</th>
              <th className="py-3 pr-4">Service &amp; Package</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Payment</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {filtered.map((o) => {
              const inv = invoices.find((i) => i.orderId === o.id);
              return (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-bold text-amber-300">#{o.id}</td>
                  <td className="py-3 pr-4 text-gray-300">{o.createdAt}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-white">{o.serviceName}</div>
                    <div className="text-xs text-gray-400">{o.packageName} ({o.os})</div>
                  </td>
                  <td className="py-3 pr-4 font-semibold">₹{o.totalAmount}</td>
                  <td className="py-3 pr-4"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                  <td className="py-3">
                    {inv ? (
                      <button
                        onClick={() => setViewInv(inv)}
                        className="rounded-lg border border-amber-400/40 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-400/15"
                      >
                        Download PDF
                      </button>
                    ) : (
                      <span className="text-xs text-gray-500">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {viewInv && <InvoiceModal invoice={viewInv} onClose={() => setViewInv(null)} />}
    </div>
  );
};

const CustomerServicesView: React.FC = () => {
  const { services } = useApp();
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Browse &amp; Order Hosting Services</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((srv) => (
          <div key={srv.id} className="card-royal rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <ServiceIcon name={srv.iconName} />
                <div>
                  <h3 className="font-bold text-white">{srv.name}</h3>
                  <p className="text-xs text-amber-400">From ₹{srv.startingPrice}/mo</p>
                </div>
              </div>
              <p className="text-xs text-gray-300">{srv.shortDesc}</p>
            </div>
            <Link to={`/services?category=${srv.slug}`} className="btn-gold rounded-xl py-2.5 text-center text-xs">
              Configure &amp; Order →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomerServersView: React.FC<{
  servers: ReturnType<typeof useApp>['servers'];
  onAction: ReturnType<typeof useApp>['serverAction'];
}> = ({ servers, onAction }) => {
  const [showPassId, setShowPassId] = useState<string | null>(null);
  const [reinstallId, setReinstallId] = useState<string | null>(null);
  const [newOs, setNewOs] = useState('Ubuntu 24.04 LTS');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">My Servers &amp; Management</h2>
        <Link to="/services" className="btn-gold rounded-xl px-4 py-2 text-xs">+ Deploy New Server</Link>
      </div>

      {servers.length === 0 ? (
        <div className="card-royal-static rounded-2xl p-8 text-center text-sm text-gray-300">
          No servers provisioned yet. Order a VPS or RDP package to get started!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {servers.map((srv) => (
            <div key={srv.id} className="card-royal-static rounded-2xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-500/25 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-950/70 border border-amber-400/40">
                    <Terminal className="h-6 w-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{srv.name}</h3>
                    <p className="text-xs text-gray-400">{srv.hostname} • {srv.ipAddress} • {srv.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={srv.status} />
                  <span className="text-xs text-gray-400">Exp: {srv.expiryDate}</span>
                </div>
              </div>

              {/* Specs & Credentials */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="rounded-xl bg-purple-950/40 p-3 border border-purple-500/20">
                  <div className="text-gray-400">Specs</div>
                  <div className="font-semibold text-white mt-0.5">{srv.cpu} / {srv.ram}</div>
                  <div className="text-gray-300">{srv.storage}</div>
                </div>
                <div className="rounded-xl bg-purple-950/40 p-3 border border-purple-500/20">
                  <div className="text-gray-400">OS &amp; Bandwidth</div>
                  <div className="font-semibold text-white mt-0.5">{srv.os}</div>
                  <div className="text-gray-300">{srv.bandwidth}</div>
                </div>
                <div className="rounded-xl bg-purple-950/40 p-3 border border-purple-500/20">
                  <div className="text-gray-400">Access Credentials</div>
                  <div className="font-semibold text-amber-300 mt-0.5">User: {srv.username}</div>
                  <div className="flex items-center gap-1.5 text-gray-200">
                    <span>{showPassId === srv.id ? srv.password : '••••••••••••'}</span>
                    <button onClick={() => setShowPassId(showPassId === srv.id ? null : srv.id)}>
                      {showPassId === srv.id ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="rounded-xl bg-purple-950/40 p-3 border border-purple-500/20">
                  <div className="text-gray-400">Provider</div>
                  <div className="font-semibold text-white mt-0.5">{srv.providerName}</div>
                  <div className="text-gray-300">Active: {srv.activationDate}</div>
                </div>
              </div>

              {/* Resource Usage Bars */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  { label: 'CPU Usage', val: srv.cpuUsage },
                  { label: 'RAM Usage', val: srv.ramUsage },
                  { label: 'Storage', val: srv.storageUsage },
                  { label: 'Bandwidth', val: srv.bandwidthUsage },
                ].map((m) => (
                  <div key={m.label} className="space-y-1">
                    <div className="flex justify-between text-gray-300">
                      <span>{m.label}</span>
                      <span className="font-semibold text-amber-300">{m.val}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-purple-950 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-amber-400"
                        style={{ width: `${m.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Server Controls */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => onAction(srv.id, 'start')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Play className="h-3.5 w-3.5" /> Start
                </button>
                <button
                  onClick={() => onAction(srv.id, 'stop')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                >
                  <Power className="h-3.5 w-3.5" /> Stop
                </button>
                <button
                  onClick={() => onAction(srv.id, 'restart')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Restart
                </button>
                <button
                  onClick={() => onAction(srv.id, 'reset_password')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
                >
                  Reset Password
                </button>
                <button
                  onClick={() => setReinstallId(srv.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
                >
                  Reinstall OS
                </button>
                <button
                  onClick={() => onAction(srv.id, 'upgrade')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-300"
                >
                  <TrendingUp className="h-3.5 w-3.5" /> Upgrade Spec
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {reinstallId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="card-royal-static w-full max-w-sm rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Reinstall Operating System</h3>
            <select
              value={newOs}
              onChange={(e) => setNewOs(e.target.value)}
              className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-sm text-white"
            >
              <option>Ubuntu 24.04 LTS</option>
              <option>Ubuntu 22.04 LTS</option>
              <option>Debian 12</option>
              <option>AlmaLinux 9</option>
              <option>Windows Server 2022</option>
            </select>
            <div className="flex justify-end gap-2">
              <button onClick={() => setReinstallId(null)} className="rounded-xl border border-purple-500/40 px-4 py-2 text-xs">
                Cancel
              </button>
              <button
                onClick={() => {
                  onAction(reinstallId, 'reinstall', newOs);
                  setReinstallId(null);
                }}
                className="btn-gold rounded-xl px-4 py-2 text-xs"
              >
                Confirm Reinstall
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CustomerSubscriptionsView: React.FC<{
  subs: ReturnType<typeof useApp>['subscriptions'];
  onRenew: ReturnType<typeof useApp>['renewSubscription'];
  onToggle: ReturnType<typeof useApp>['toggleAutoRenew'];
}> = ({ subs, onRenew, onToggle }) => {
  const [msg, setMsg] = useState('');
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-white">Subscription Management</h2>
      {msg && <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">{msg}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subs.map((s) => (
          <div key={s.id} className="card-royal-static rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-white">{s.serviceName}</h3>
                <p className="text-xs text-amber-300">{s.packageName} ({s.billingCycle})</p>
              </div>
              <StatusBadge status={s.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-300">
              <div>Activated: <span className="text-white">{s.activationDate}</span></div>
              <div>Expires: <span className="text-white">{s.expiryDate}</span></div>
              <div>Renewal Amount: <span className="text-amber-300 font-bold">₹{s.renewalAmount}</span></div>
              <div>
                Auto-Renew:{' '}
                <button onClick={() => onToggle(s.id)} className="font-semibold text-amber-300 underline">
                  {s.autoRenew ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>
            <button
              onClick={() => {
                onRenew(s.id);
                setMsg(`Subscription ${s.packageName} renewed for 30 days!`);
              }}
              className="btn-gold w-full rounded-xl py-2.5 text-xs"
            >
              Renew Now (₹{s.renewalAmount})
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const CustomerBillingView: React.FC<{
  invoices: ReturnType<typeof useApp>['invoices'];
  onPay: ReturnType<typeof useApp>['payInvoice'];
}> = ({ invoices, onPay }) => {
  const [selected, setSelected] = useState<Invoice | null>(null);
  return (
    <div className="card-royal-static rounded-2xl p-5 space-y-4">
      <h2 className="text-xl font-bold text-white">Billing &amp; GST Invoices</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-purple-500/30 text-amber-300">
            <tr>
              <th className="py-3 pr-4">Invoice #</th>
              <th className="py-3 pr-4">Service</th>
              <th className="py-3 pr-4">Issued</th>
              <th className="py-3 pr-4">Total (incl. GST)</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-500/20">
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="py-3 pr-4 font-bold text-amber-300">{inv.invoiceNumber}</td>
                <td className="py-3 pr-4">{inv.serviceName} ({inv.packageName})</td>
                <td className="py-3 pr-4 text-gray-300">{inv.issuedAt}</td>
                <td className="py-3 pr-4 font-semibold">₹{inv.totalAmount}</td>
                <td className="py-3 pr-4"><StatusBadge status={inv.status} /></td>
                <td className="py-3 flex gap-2">
                  <button
                    onClick={() => setSelected(inv)}
                    className="rounded-lg border border-amber-400/40 px-2.5 py-1 text-xs text-amber-300"
                  >
                    View / PDF
                  </button>
                  {inv.status === 'Unpaid' && (
                    <button onClick={() => onPay(inv.id)} className="btn-gold rounded-lg px-2.5 py-1 text-xs">
                      Pay Now
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && <InvoiceModal invoice={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

const CustomerWalletView: React.FC<{
  balance: number;
  txns: ReturnType<typeof useApp>['transactions'];
  onAddMoney: (amount: number, method: string) => void;
}> = ({ balance, txns, onAddMoney }) => {
  const [amount, setAmount] = useState(1000);
  const [method, setMethod] = useState('Razorpay UPI');
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="neon-frame card-royal-static rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase text-gray-400">Available Wallet Balance</p>
            <div className="text-4xl font-extrabold text-royal-gold mt-2">₹{balance}</div>
            <p className="text-xs text-gray-300 mt-2">Use wallet balance for instant VPS orders and auto-renewals.</p>
          </div>
        </div>

        <div className="card-royal-static rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-white flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-amber-400" /> Add Money via Razorpay
          </h3>
          <div className="flex flex-wrap gap-2">
            {[500, 1000, 2000, 5000].map((v) => (
              <button
                key={v}
                onClick={() => setAmount(v)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  amount === v ? 'border-amber-400 bg-amber-400/20 text-amber-300' : 'border-purple-500/40 text-gray-300'
                }`}
              >
                ₹{v}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-sm text-white"
            />
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-sm text-white"
            >
              <option>Razorpay UPI</option>
              <option>Credit / Debit Card</option>
              <option>Net Banking</option>
            </select>
          </div>
          <button onClick={() => onAddMoney(amount, method)} className="btn-gold w-full rounded-xl py-2.5 text-sm">
            Add ₹{amount} to Wallet
          </button>
        </div>
      </div>

      <div className="card-royal-static rounded-2xl p-5 space-y-3">
        <h3 className="font-bold text-white">Wallet Transaction History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-purple-500/30 text-amber-300">
              <tr>
                <th className="py-2 pr-4">Txn ID</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Description</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              {txns.map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5 pr-4 font-semibold text-amber-300">{t.id}</td>
                  <td className="py-2.5 pr-4">{t.type}</td>
                  <td className="py-2.5 pr-4 text-gray-300">{t.description}</td>
                  <td className={`py-2.5 pr-4 font-bold ${t.type === 'Credit' || t.type === 'Refund' ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {t.type === 'Debit' ? '-' : '+'}₹{t.amount}
                  </td>
                  <td className="py-2.5 pr-4 text-gray-400">{t.createdAt}</td>
                  <td className="py-2.5"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const CustomerTicketsView: React.FC<{
  tickets: SupportTicket[];
  servers: ReturnType<typeof useApp>['servers'];
  onCreate: ReturnType<typeof useApp>['createTicket'];
  onReply: ReturnType<typeof useApp>['replyTicket'];
}> = ({ tickets, servers, onCreate, onReply }) => {
  const [form, setForm] = useState({
    relatedService: servers[0]?.name || 'General Account',
    category: 'Technical Support',
    subject: '',
    description: '',
    priority: 'Medium' as TicketPriority,
  });
  const [activeTktId, setActiveTktId] = useState<string | null>(tickets[0]?.id || null);
  const [replyText, setReplyText] = useState('');

  const activeTkt = tickets.find((t) => t.id === activeTktId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onCreate(form);
          setForm({ ...form, subject: '', description: '' });
        }}
        className="lg:col-span-5 card-royal-static rounded-2xl p-5 space-y-3"
      >
        <h2 className="text-lg font-bold text-white">Create Support Ticket</h2>
        <select
          value={form.relatedService}
          onChange={(e) => setForm({ ...form, relatedService: e.target.value })}
          className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
        >
          <option>General Account</option>
          {servers.map((s) => (
            <option key={s.id}>{s.name} ({s.ipAddress})</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
          >
            <option>Technical Support</option>
            <option>Server Not Working</option>
            <option>Server Configuration</option>
            <option>Payment Issues</option>
            <option>Billing &amp; Invoice Issues</option>
            <option>Subscription Renewal</option>
          </select>
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as TicketPriority })}
            className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
        </div>
        <input
          required
          placeholder="Ticket Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
        />
        <textarea
          required
          rows={3}
          placeholder="Describe your issue..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
        />
        <button type="submit" className="btn-gold w-full rounded-xl py-2.5 text-xs">
          Submit Support Ticket
        </button>
      </form>

      <div className="lg:col-span-7 card-royal-static rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {tickets.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTktId(t.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                activeTktId === t.id ? 'border-amber-400 bg-amber-400/20 text-amber-300' : 'border-purple-500/30 text-gray-300'
              }`}
            >
              {t.id} • {t.status}
            </button>
          ))}
        </div>

        {activeTkt ? (
          <div className="space-y-4">
            <div className="border-b border-purple-500/25 pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white">{activeTkt.subject}</h3>
                <p className="text-xs text-gray-400">{activeTkt.category} • {activeTkt.relatedService}</p>
              </div>
              <StatusBadge status={activeTkt.status} />
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {activeTkt.replies
                .filter((r) => !r.isInternalNote)
                .map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-xl p-3 text-xs ${
                      r.senderRole === 'admin'
                        ? 'bg-purple-900/50 border border-amber-400/30'
                        : 'bg-[#080412] border border-purple-500/25'
                    }`}
                  >
                    <div className="flex justify-between text-[11px] text-amber-300 font-semibold mb-1">
                      <span>{r.senderName}</span>
                      <span className="text-gray-400">{r.createdAt}</span>
                    </div>
                    <p className="text-gray-200">{r.message}</p>
                  </div>
                ))}
            </div>

            <div className="flex gap-2">
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-xs text-white"
              />
              <button
                onClick={() => {
                  if (!replyText.trim()) return;
                  onReply(activeTkt.id, replyText);
                  setReplyText('');
                }}
                className="btn-gold rounded-xl px-4 py-2 text-xs"
              >
                Send
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-400">Select or create a ticket to view conversation.</p>
        )}
      </div>
    </div>
  );
};

const CustomerSettingsView: React.FC<{
  customer: NonNullable<ReturnType<typeof useApp>['currentCustomer']>;
  onUpdate: (updates: Partial<NonNullable<ReturnType<typeof useApp>['currentCustomer']>>) => void;
}> = ({ customer, onUpdate }) => {
  const [form, setForm] = useState({
    name: customer.name,
    email: customer.email,
    mobile: customer.mobile,
    company: customer.company || '',
    gstNumber: customer.gstNumber || '',
    billingAddress: customer.billingAddress || '',
  });
  const [saved, setSaved] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onUpdate(form);
        setSaved(true);
      }}
      className="card-royal-static rounded-2xl p-6 max-w-2xl space-y-4"
    >
      <h2 className="text-xl font-bold text-white">Account Profile &amp; GST Settings</h2>
      {saved && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> Profile updated successfully!
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Full Name"
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-white"
        />
        <input
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="Email Address"
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-white"
        />
        <input
          value={form.mobile}
          onChange={(e) => setForm({ ...form, mobile: e.target.value })}
          placeholder="Mobile Number"
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-white"
        />
        <input
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
          placeholder="Company Name"
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-white"
        />
        <input
          value={form.gstNumber}
          onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
          placeholder="GST Number"
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-white sm:col-span-2"
        />
        <textarea
          rows={2}
          value={form.billingAddress}
          onChange={(e) => setForm({ ...form, billingAddress: e.target.value })}
          placeholder="Billing Address"
          className="rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2.5 text-white sm:col-span-2"
        />
      </div>
      <button type="submit" className="btn-gold rounded-xl px-6 py-2.5 text-sm">
        Save Profile Settings
      </button>
    </form>
  );
};
