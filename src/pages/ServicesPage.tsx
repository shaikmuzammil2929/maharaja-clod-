import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  CreditCard,
  Globe,
  HardDrive,
  MapPin,
  Network,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Reveal } from '../components/ScrollReveal';
import { openRazorpayCheckout } from '../lib/razorpay';
import { useApp } from '../context/AppContext';
import { ServiceIcon } from '../components/ServiceIcon';
import { HostingPackage } from '../types';

export const ServicesPage: React.FC = () => {
  const { services, packages, currentCustomer, cms, placeOrder } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeCategory = searchParams.get('category') || 'all';

  // Order Placement Modal (8-step flow)
  const [selectedPkg, setSelectedPkg] = useState<HostingPackage | null>(null);
  const [orderOs, setOrderOs] = useState('');
  const [orderLoc, setOrderLoc] = useState('');
  const [orderHost, setOrderHost] = useState('');
  const [coupon, setCoupon] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<{ label: string; price: number }[]>([]);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const BUY_PLAN_CATEGORIES = [
    { slug: 'all', label: 'All Plans' },
    { slug: 'linux', label: 'Linux' },
    { slug: 'windows-vps', label: 'Windows VPS Hosting' },
    { slug: 'premium-ip', label: 'Premium IPs' },
    { slug: 'proxy-ip', label: 'Proxy IPs' },
  ];

  const ADDON_OPTIONS = [
    { label: 'Extra Premium IPv4', price: 199 },
    { label: 'Private Proxy IP Add-on', price: 149 },
    { label: 'Managed Backups & DDoS Shield', price: 249 },
  ];

  const visibleServices = services.filter((s) => s.active && s.published).sort((a, b) => a.displayOrder - b.displayOrder);

  const activeServiceIds = useMemo(
    () => new Set(visibleServices.map((s) => s.id)),
    [visibleServices]
  );

  const filteredPackages = useMemo(() => {
    const activeOnly = packages.filter((p) => p.active && activeServiceIds.has(p.serviceId));
    if (activeCategory === 'all') return activeOnly;
    const srv = services.find((s) => s.slug === activeCategory);
    if (!srv) return activeOnly;
    return activeOnly.filter((p) => p.serviceId === srv.id);
  }, [activeCategory, packages, services, activeServiceIds]);

  const getPrice = (pkg: HostingPackage) => pkg.monthlyPrice;

  const openCheckout = (pkg: HostingPackage) => {
    if (!currentCustomer) {
      navigate('/login');
      return;
    }
    setSelectedPkg(pkg);
    setOrderOs(pkg.osOptions[0] || 'Ubuntu 24.04 LTS');
    setOrderLoc(pkg.locations[0] || 'Mumbai, India');
    setOrderHost(`srv-${Math.floor(100 + Math.random() * 899)}.maharajavps.in`);
    setCoupon('');
    setSelectedAddons([]);
    setOrderError('');
    setOrderSuccess(null);
  };

  const toggleAddon = (addon: { label: string; price: number }) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.label === addon.label)
        ? prev.filter((a) => a.label !== addon.label)
        : [...prev, addon]
    );
  };

  const handleConfirmOrder = async () => {
    if (!selectedPkg || !currentCustomer) return;
    setOrderError('');
    setPaying(true);

    const base = getPrice(selectedPkg);
    const addonTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
    const subtotal = base + addonTotal;
    const gst = Math.round((subtotal * cms.gstRate) / 100);
    const totalPayable = subtotal + gst;

    await openRazorpayCheckout({
      amountInInr: totalPayable,
      title: selectedPkg.name,
      description: `${selectedPkg.serviceName} (Monthly)`,
      customerName: currentCustomer.name,
      customerEmail: currentCustomer.email,
      customerMobile: currentCustomer.mobile,
      onSuccess: () => {
        const res = placeOrder({
          packageId: selectedPkg.id,
          billingCycle: 'monthly',
          os: orderOs,
          location: orderLoc,
          hostname: orderHost,
          paymentMethod: 'Razorpay',
          couponCode: coupon || undefined,
          addons: selectedAddons,
        });
        setPaying(false);
        if (!res.ok) {
          setOrderError(res.error || 'Could not complete order');
        } else {
          setOrderSuccess(res.orderId || 'ORD');
        }
      },
      onError: (msg) => {
        setPaying(false);
        setOrderError(msg);
      },
    });
  };

  return (
    <div className="animated-section-bg min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-amber-300 uppercase tracking-widest">Home &gt; Buy Plan</p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
              Buy Your <span className="text-royal-gold">Cloud Plan</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-xl">
              Powerful, secure and scalable Linux, Windows VPS, Premium IP &amp; Proxy IP solutions with Add-ons.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {['High Performance', 'Secure & Reliable', 'Scalable Infrastructure', '24/7 Support'].map((b) => (
                <span key={b} className="rounded-full border border-purple-400/40 bg-purple-950/60 px-3 py-1 text-xs text-amber-200">
                  ✦ {b}
                </span>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="neon-frame rounded-2xl overflow-hidden">
              <img src="/images/hero-desktop.png" alt="Services Banner" className="w-full h-52 sm:h-60 object-cover object-right" />
            </div>
          </div>
        </div>

        {/* Service Categories Grid (Matches image copy 2.png) */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((srv) => (
            <div key={srv.id} className="card-royal rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-950/70 border border-amber-400/40">
                    <ServiceIcon name={srv.iconName} />
                  </div>
                  <h2 className="text-xl font-bold text-white">{srv.name}</h2>
                </div>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{srv.shortDesc}</p>
                <ul className="space-y-1.5 pt-1">
                  {srv.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-xs text-gray-200">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between border-t border-purple-500/25 pt-4">
                <div>
                  <div className="text-[11px] text-gray-400">Starting at</div>
                  <div className="text-xl font-extrabold text-white">
                    ₹{srv.startingPrice}
                    <span className="text-xs font-normal text-gray-300">/month</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSearchParams({ category: srv.slug });
                    document.getElementById('packages-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-gold rounded-xl px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  View Plans <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Packages Comparison & Order Section */}
        <div id="packages-section" className="space-y-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Hosting Plans &amp; <span className="text-royal-gold">Packages</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-300">Monthly plans with instant provisioning and transparent pricing.</p>
            </div>
            <span className="inline-flex items-center self-start rounded-full border border-amber-400/50 bg-amber-400/15 px-4 py-1.5 text-xs font-bold text-amber-300">
              Monthly Billing Only
            </span>
          </div>

          {/* Category Filter Pills (All Plans, Linux, Windows VPS, Premium IP, Proxy IP) */}
          <div className="flex flex-wrap gap-2">
            {BUY_PLAN_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSearchParams(cat.slug === 'all' ? {} : { category: cat.slug })}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition ${
                  activeCategory === cat.slug
                    ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                    : 'border-purple-500/30 bg-purple-950/40 text-gray-300 hover:border-purple-400'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Category-Grouped Package Cards */}
          <div className="space-y-10">
            {visibleServices
              .filter((srv) => activeCategory === 'all' || srv.slug === activeCategory)
              .map((srv) => {
                const catPkgs = filteredPackages.filter((p) => p.serviceId === srv.id);
                if (catPkgs.length === 0) return null;
                return (
                  <div key={srv.id} className="space-y-4">
                    <div className="flex items-center gap-3 border-b border-purple-500/30 pb-2">
                      <ServiceIcon name={srv.iconName} className="h-6 w-6 text-amber-400" />
                      <h3 className="text-xl font-extrabold text-white">
                        {srv.name} <span className="text-xs font-semibold text-amber-300 ml-1">({catPkgs.length})</span>
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {catPkgs.map((pkg) => (
                        <div
                          key={pkg.id}
                          className={`card-royal rounded-2xl p-6 flex flex-col justify-between ${
                            pkg.popular ? 'neon-frame' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-3">
                              <div>
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                                  {pkg.companyName || srv.name}
                                </span>
                                <h4 className="text-xl font-bold text-white mt-0.5">{pkg.name}</h4>
                                {pkg.ipSeries && (
                                  <span className="inline-block mt-1 rounded-md bg-purple-950/80 border border-purple-400/30 px-2 py-0.5 text-[11px] font-mono text-amber-300">
                                    IP Series: {pkg.ipSeries}
                                  </span>
                                )}
                              </div>
                              {pkg.popular && (
                                <span className="rounded-full bg-amber-400/20 border border-amber-400/60 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 uppercase">
                                  Popular
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-300 mb-4">{pkg.description}</p>

                            <div className="mb-5 flex items-baseline gap-1.5">
                              <span className="text-3xl font-extrabold text-royal-gold">₹{getPrice(pkg)}</span>
                              <span className="text-xs text-gray-400">/ month</span>
                              {pkg.discountPercent > 0 && (
                                <span className="ml-auto rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                  Save {pkg.discountPercent}%
                                </span>
                              )}
                            </div>

                            <div className="space-y-2 text-xs text-gray-200 border-t border-purple-500/25 pt-4 mb-6">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-gray-400"><Cpu className="h-3.5 w-3.5 text-amber-400" /> vCPU Core</span>
                                <span className="font-semibold">{pkg.cpuCores} vCPU Cores</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-gray-400"><Server className="h-3.5 w-3.5 text-amber-400" /> RAM</span>
                                <span className="font-semibold">{pkg.ramGb} GB Dedicated</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-gray-400"><HardDrive className="h-3.5 w-3.5 text-amber-400" /> Storage</span>
                                <span className="font-semibold">{pkg.storageGb} GB {pkg.storageType}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-gray-400"><Network className="h-3.5 w-3.5 text-amber-400" /> Bandwidth</span>
                                <span className="font-semibold">{pkg.bandwidth} @ {pkg.networkSpeed}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-gray-400"><Globe className="h-3.5 w-3.5 text-amber-400" /> IP Allocation</span>
                                <span className="font-semibold">{pkg.ipAllocation}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2 text-gray-400"><MapPin className="h-3.5 w-3.5 text-amber-400" /> Provisioning</span>
                                <span className="font-semibold text-emerald-300">{pkg.provisioningMethod}</span>
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => openCheckout(pkg)}
                            className="btn-gold w-full rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2"
                          >
                            Buy Now <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* 8-Step Order & Razorpay Checkout Modal */}
      {selectedPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="animate-pop-in card-royal-static w-full max-w-xl rounded-2xl p-6 text-white max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Configure &amp; Order Server</h3>
                <p className="text-xs text-amber-300">{selectedPkg.serviceName} — {selectedPkg.name}</p>
              </div>
              <button onClick={() => setSelectedPkg(null)} className="rounded-lg p-1.5 text-gray-400 hover:bg-purple-900/40">
                <X className="h-5 w-5" />
              </button>
            </div>

            {orderSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/50">
                  <Check className="h-8 w-8 text-emerald-400" />
                </div>
                <h4 className="text-2xl font-extrabold text-white">Order Confirmed!</h4>
                <p className="text-sm text-gray-300">
                  Order <span className="font-bold text-amber-300">#{orderSuccess}</span> has been placed and your invoice is generated.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSelectedPkg(null);
                      navigate('/customer/servers');
                    }}
                    className="btn-gold rounded-xl px-5 py-2.5 text-sm"
                  >
                    Access My Servers
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPkg(null);
                      navigate('/customer/orders');
                    }}
                    className="rounded-xl border border-purple-500/40 px-5 py-2.5 text-sm"
                  >
                    View Order History
                  </button>
                </div>
              </div>
            ) : (
              <>
                {orderError && (
                  <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-200">
                    {orderError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">Operating System</label>
                    <select
                      value={orderOs}
                      onChange={(e) => setOrderOs(e.target.value)}
                      className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-sm text-white"
                    >
                      {selectedPkg.osOptions.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">Server Location</label>
                    <select
                      value={orderLoc}
                      onChange={(e) => setOrderLoc(e.target.value)}
                      className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-sm text-white"
                    >
                      {selectedPkg.locations.map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1">Server Hostname</label>
                  <input
                    value={orderHost}
                    onChange={(e) => setOrderHost(e.target.value)}
                    className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">Coupon Code (Optional: ROYAL20)</label>
                    <input
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      placeholder="Enter coupon"
                      className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3 py-2 text-sm text-white uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-300 mb-1">Payment Gateway</label>
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-amber-400 bg-amber-400/20 py-2 text-xs font-semibold text-amber-300">
                      <CreditCard className="h-3.5 w-3.5" /> Razorpay (UPI / Card / NetBanking)
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-300 mb-1.5">Optional Add-ons</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {ADDON_OPTIONS.map((addon) => {
                      const active = selectedAddons.some((a) => a.label === addon.label);
                      return (
                        <button
                          key={addon.label}
                          type="button"
                          onClick={() => toggleAddon(addon)}
                          className={`rounded-xl border p-2 text-left text-xs transition ${
                            active
                              ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                              : 'border-purple-500/35 bg-[#080412] text-gray-300 hover:border-purple-400'
                          }`}
                        >
                          <div className="font-semibold">{addon.label}</div>
                          <div className="text-[11px] text-amber-300">+₹{addon.price}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-purple-500/30 bg-purple-950/40 p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-gray-300">
                    <span>Package (Monthly)</span>
                    <span>₹{getPrice(selectedPkg)}</span>
                  </div>
                  {selectedAddons.length > 0 && (
                    <div className="flex justify-between text-gray-300">
                      <span>Add-ons ({selectedAddons.length})</span>
                      <span>+₹{selectedAddons.reduce((s, a) => s + a.price, 0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-300">
                    <span>GST ({cms.gstRate}%)</span>
                    <span>
                      ₹
                      {Math.round(
                        ((getPrice(selectedPkg) + selectedAddons.reduce((s, a) => s + a.price, 0)) * cms.gstRate) / 100
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-purple-500/30 pt-2 font-bold text-amber-300 text-base">
                    <span>Total Payable</span>
                    <span>
                      ₹
                      {getPrice(selectedPkg) +
                        selectedAddons.reduce((s, a) => s + a.price, 0) +
                        Math.round(
                          ((getPrice(selectedPkg) + selectedAddons.reduce((s, a) => s + a.price, 0)) * cms.gstRate) / 100
                        )}
                    </span>
                  </div>
                </div>

                <button
                  disabled={paying}
                  onClick={handleConfirmOrder}
                  className="btn-gold w-full rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {paying ? 'Opening Razorpay Checkout...' : 'Pay with Razorpay & Provision Server'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
