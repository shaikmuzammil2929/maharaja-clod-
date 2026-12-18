import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Crown, Eye, Gem, Headphones, Rocket, Server, ShieldCheck, Users, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from '../components/ScrollReveal';

export const AboutPage: React.FC = () => {
  const { cms } = useApp();

  return (
    <div className="animated-section-bg min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-14">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 text-amber-400 mb-2">
            <span className="h-px w-8 bg-amber-400/60" />
            <Crown className="h-5 w-5" />
            <span className="h-px w-8 bg-amber-400/60" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
            About <span className="text-royal-gold">MAHARAJA Cloud</span>
          </h1>
        </div>

        {/* Intro Split */}
        <Reveal>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              A New Generation <span className="text-royal-gold">Cloud Hosting Brand</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">{cms.aboutDescription}</p>
            <ul className="space-y-2.5 text-sm text-gray-200">
              {[
                'Reliable & High-Performance Infrastructure',
                'Secure & Private Hosting Environment',
                'Affordable & Flexible Plans',
                '24/7 Expert Customer Support',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/services" className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm">
              Explore Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="neon-frame rounded-2xl overflow-hidden bg-purple-950/40 p-2">
            <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-gradient-to-br from-purple-950 via-[#0d061a] to-black flex items-center justify-center">
              <img
                src="/images/hero-desktop.png"
                alt="MAHARAJA Cloud Data Center"
                className="h-full w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06030b]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-amber-200">
                <span className="font-semibold">Cuttack, Odisha • Global Edge Network</span>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-emerald-300">99.99% SLA</span>
              </div>
            </div>
          </div>
          </div>
        </Reveal>

        {/* Vision, Mission, Core Values */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="card-royal rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-900/60 border border-amber-400/40">
                <Eye className="h-5 w-5 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-white">Our Vision</h3>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{cms.vision}</p>
          </div>

          <div className="card-royal rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-900/60 border border-amber-400/40">
                <Rocket className="h-5 w-5 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-white">Our Mission</h3>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{cms.mission}</p>
          </div>

          <div className="card-royal rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-900/60 border border-amber-400/40">
                <Gem className="h-5 w-5 text-amber-400" />
              </div>
              <h3 className="text-xl font-bold text-white">Our Core Values</h3>
            </div>
            <ul className="space-y-1.5 text-sm text-gray-300">
              {[
                'Reliability and Performance',
                'Security and Privacy',
                'Customer Satisfaction',
                'Transparency & Affordable Pricing',
                '24/7 Customer Support',
              ].map((val) => (
                <li key={val} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  {val}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Why Choose */}
        <div className="space-y-6">
          <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-white">
            Why Choose <span className="text-royal-gold">MAHARAJA Cloud?</span>
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { icon: Zap, label: 'High Performance' },
              { icon: ShieldCheck, label: 'Advanced Security' },
              { icon: Server, label: 'Multiple Server Providers' },
              { icon: Rocket, label: 'API Integration & Automation' },
              { icon: Users, label: 'Reseller Friendly' },
              { icon: Headphones, label: '24/7 Support' },
            ].map((b) => (
              <div key={b.label} className="card-royal rounded-2xl p-4 text-center flex flex-col items-center gap-2.5">
                <b.icon className="h-7 w-7 text-amber-400" />
                <span className="text-xs sm:text-sm font-semibold text-gray-100">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
