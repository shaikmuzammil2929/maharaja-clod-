import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Cpu,
  Crown,
  Database,
  Headphones,
  Layers,
  LayoutDashboard,
  Rocket,
  Server,
  ShieldCheck,
  Sliders,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { Reveal } from '../components/ScrollReveal';

const FEATURES = [
  { icon: Zap, title: 'High Performance', desc: 'Powerful SSD/NVMe servers with enterprise-grade hardware for blazing speed.' },
  { icon: ShieldCheck, title: 'Advanced Security', desc: 'DDoS protection, firewall and regular security updates to keep your data safe.' },
  { icon: Sliders, title: 'Flexible Plans', desc: 'Wide range of configurations to suit individuals, businesses and resellers.' },
  { icon: Rocket, title: 'Instant Provisioning', desc: 'Get your VPS or server up and running within minutes automatically.' },
  { icon: Cloud, title: 'Multiple Providers', desc: 'Choose from multiple trusted server providers and locations worldwide.' },
  { icon: Layers, title: 'Reseller Ready', desc: 'Start your own VPS business with custom pricing, branding and full control.' },
  { icon: Wallet, title: 'Secure Payments', desc: 'Integrated Razorpay payment gateway & wallet for safe, instant transactions.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Expert support team available round the clock via ticket, WhatsApp and email.' },
  { icon: LayoutDashboard, title: 'Powerful Dashboard', desc: 'Manage your services, orders, billing, tickets and servers from one simple panel.' },
  { icon: Cpu, title: 'API Integration', desc: 'Automated and manual provisioning with admin-configurable provider APIs.' },
  { icon: TrendingUp, title: 'Scalable & Reliable', desc: 'Easily upgrade resources anytime with high uptime and stable performance.' },
  { icon: Database, title: 'Data Protection', desc: 'Regular backups, data safety measures and high-availability infrastructure.' },
];

export const FeaturesPage: React.FC = () => {
  return (
    <div className="animated-section-bg min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs text-amber-300 font-semibold uppercase tracking-widest">Home &gt; Features</p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Powerful Features for <span className="text-royal-gold">Reliable Cloud Hosting</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300 max-w-xl">
              Built with performance, security and flexibility to give you a complete and seamless hosting experience.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/register" className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/services"
                className="rounded-xl border border-amber-400/50 bg-purple-950/60 px-6 py-3 text-sm font-semibold text-white hover:border-amber-300"
              >
                View Services
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="neon-frame rounded-2xl overflow-hidden">
              <img src="/images/hero-desktop.png" alt="Features Showcase" className="w-full h-56 sm:h-64 object-cover object-right" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, idx) => (
            <Reveal key={f.title} delayMs={idx * 45}>
              <div className="card-royal rounded-2xl p-5 flex gap-4 items-start h-full">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-purple-400/40 bg-purple-950/70">
                  <f.icon className="h-6 w-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">{f.title}</h3>
                  <p className="text-xs text-gray-300 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="card-royal-static rounded-full px-6 py-4 flex flex-wrap items-center justify-around gap-4 text-xs sm:text-sm font-semibold text-gray-100">
          <span className="inline-flex items-center gap-2"><Crown className="h-4 w-4 text-amber-400" /> Enterprise-Grade Infrastructure</span>
          <span className="inline-flex items-center gap-2"><Server className="h-4 w-4 text-amber-400" /> 99.99% Uptime Guarantee</span>
          <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-amber-400" /> Trusted by Thousands of Users</span>
        </div>
      </div>
    </div>
  );
};
