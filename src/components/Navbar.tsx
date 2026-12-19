import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogIn, Menu, ShieldCheck, UserPlus, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { currentCustomer, currentAdmin, cms, services } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesDrop, setServicesDrop] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 text-sm font-medium transition relative ${
      isActive
        ? 'text-amber-400 after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:bg-gradient-to-r after:from-amber-400 after:to-purple-400'
        : 'text-gray-200 hover:text-amber-300'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-purple-500/25 bg-[#07030e]/88 backdrop-blur-xl">
      {cms.announcementBanner && (
        <div className="bg-gradient-to-r from-purple-950 via-purple-900/80 to-amber-900/50 border-b border-amber-400/25 px-4 py-1.5 text-center text-xs sm:text-sm text-amber-200">
          <span className="font-semibold text-amber-400">✦ </span>
          {cms.announcementBanner}
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <BrandLogo size="md" />

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setServicesDrop(true)}
            onMouseLeave={() => setServicesDrop(false)}
          >
            <NavLink to="/services" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                Buy Plan <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </NavLink>
            {servicesDrop && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div className="card-royal-static rounded-xl p-2 shadow-2xl">
                  <button
                    onClick={() => {
                      setServicesDrop(false);
                      navigate('/services');
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold text-amber-300 hover:bg-purple-500/20 transition"
                  >
                    <span>All Plans</span>
                    <span className="text-xs">View All</span>
                  </button>
                  {services
                    .filter((s) => s.active && s.published)
                    .map((srv) => (
                      <button
                        key={srv.id}
                        onClick={() => {
                          setServicesDrop(false);
                          navigate(`/services?category=${srv.slug}`);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-gray-200 hover:bg-purple-500/20 hover:text-amber-300 transition"
                      >
                        <span>{srv.name}</span>
                        <span className="text-xs text-amber-400">₹{srv.startingPrice}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/features" className={navLinkClass}>
            Features
          </NavLink>
          <NavLink to="/services?category=vps-reseller" className="px-3 py-2 text-sm font-medium text-gray-200 hover:text-amber-300 transition">
            Reseller
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {currentCustomer ? (
            <Link
              to="/customer"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm"
            >
              <LayoutDashboard className="h-4 w-4" />
              Customer Panel
            </Link>
          ) : currentAdmin ? (
            <Link
              to="/admin"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-purple-950/40 px-4 py-2 text-sm font-semibold text-white hover:border-amber-400 hover:bg-purple-900/50 transition"
              >
                <LogIn className="h-4 w-4 text-amber-400" />
                Login
              </Link>
              <Link
                to="/register"
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm"
              >
                <UserPlus className="h-4 w-4" />
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden rounded-xl border border-purple-500/40 bg-purple-950/50 p-2.5 text-amber-300"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-purple-500/30 bg-[#0a0414]/98 px-4 py-4 space-y-2">
          {[
            { label: 'Home', to: '/' },
            { label: 'Buy Plan', to: '/services' },
            { label: 'About Us', to: '/about' },
            { label: 'Features', to: '/features' },
            { label: 'Contact Us', to: '/contact' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-4 py-2.5 text-sm font-medium text-gray-100 hover:bg-purple-900/40 hover:text-amber-300"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            {currentCustomer ? (
              <Link
                to="/customer"
                onClick={() => setMobileOpen(false)}
                className="btn-gold text-center rounded-xl py-2.5 text-sm"
              >
                Open Customer Dashboard
              </Link>
            ) : currentAdmin ? (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="btn-gold text-center rounded-xl py-2.5 text-sm"
              >
                Open Admin Panel
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-amber-400/50 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-gold rounded-xl py-2.5 text-center text-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
