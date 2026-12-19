import React, { useState } from 'react';
import { Clock, Headphones, Mail, MapPin, MessageCircle, Send, ShieldCheck, Users, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from '../components/ScrollReveal';

export const ContactPage: React.FC = () => {
  const { cms } = useApp();
  const [form, setForm] = useState({ name: '', email: '', mobile: '', subject: 'Sales Enquiry', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', mobile: '', subject: 'Sales Enquiry', message: '' });
  };

  return (
    <div className="animated-section-bg min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 uppercase tracking-widest">Home &gt; Contact Us</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
            Contact <span className="text-royal-gold">Us</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            We&apos;re here to help you with your hosting needs. Get in touch with our team for sales, support or any queries.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {['Quick Response', 'Expert Support', '24/7 Assistance'].map((tag) => (
              <span key={tag} className="rounded-full border border-purple-400/40 bg-purple-950/60 px-3.5 py-1 text-xs text-amber-200">
                ✦ {tag}
              </span>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Support Cards */}
            <div className="lg:col-span-5 space-y-4">
              {cms.whatsappContactLink?.trim() && (
                <div className="card-royal rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/40">
                      <MessageCircle className="h-6 w-6 text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">WhatsApp Support</h3>
                      <p className="text-xs text-gray-300">{cms.whatsappNumber}</p>
                    </div>
                  </div>
                  <a
                    href={cms.whatsappContactLink}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Chat Now →
                  </a>
                </div>
              )}

              {cms.whatsappGroupLink?.trim() && (
                <div className="card-royal rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40">
                      <Users className="h-6 w-6 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">WhatsApp Community</h3>
                      <p className="text-xs text-gray-300">Join our official group / channel</p>
                    </div>
                  </div>
                  <a
                    href={cms.whatsappGroupLink}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-amber-400/40 bg-purple-950/70 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-purple-900"
                  >
                    Join Group →
                  </a>
                </div>
              )}

              <div className="card-royal rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40">
                    <Mail className="h-6 w-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Email Us</h3>
                    <p className="text-xs text-gray-300">{cms.supportEmail}</p>
                  </div>
                </div>
                <a
                  href={`mailto:${cms.supportEmail}`}
                  className="rounded-full border border-amber-400/40 bg-purple-950/70 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-purple-900"
                >
                  Send Email →
                </a>
              </div>

              <div className="card-royal rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/20 border border-purple-400/40">
                    <MapPin className="h-6 w-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Our Location</h3>
                    <p className="text-xs text-gray-300">{cms.address}</p>
                  </div>
                </div>
              </div>

              <div className="card-royal rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40">
                    <Clock className="h-6 w-6 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Support Hours</h3>
                    <p className="text-xs text-gray-300">Available 24/7 (All Days)</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-semibold text-emerald-300">
                  24/7 Online
                </span>
              </div>
            </div>

            {/* Right Contact Form (Map Removed) */}
            <div className="lg:col-span-7">
              <form onSubmit={handleSubmit} className="card-royal-static rounded-2xl p-6 sm:p-8 space-y-4 h-full">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Mail className="h-5 w-5 text-amber-400" />
                Send Us a <span className="text-royal-gold">Message</span>
              </h2>
              <p className="text-xs text-gray-300">
                Have a question or need assistance? Fill out the form below and our team will get back to you soon.
              </p>

              {sent && (
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                  Thank you! Your enquiry has been received by the MAHARAJA Cloud support team.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:border-amber-400 focus:outline-none"
                />
                <input
                  required
                  type="email"
                  placeholder="Your Email *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Your Mobile Number"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:border-amber-400 focus:outline-none"
                />
                <select
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  <option>Sales Enquiry</option>
                  <option>Technical Support</option>
                  <option>Billing &amp; Invoice</option>
                  <option>Reseller Partnership</option>
                </select>
              </div>

              <textarea
                required
                rows={4}
                placeholder="Your Message *"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-purple-500/40 bg-[#080412] px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:border-amber-400 focus:outline-none"
              />

              <button type="submit" className="btn-gold w-full rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2">
                <Send className="h-4 w-4" /> Send Message
              </button>
              </form>
            </div>
          </div>
        </Reveal>

        {/* Bottom Trust Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { icon: Headphones, title: '24/7 Support', sub: "We're always here for you" },
            { icon: Zap, title: 'Quick Assistance', sub: 'Get fast and reliable support' },
            { icon: ShieldCheck, title: 'Secure Communication', sub: 'Your information is always safe' },
            { icon: Users, title: 'Expert Team', sub: 'Trained and experienced staff' },
          ].map((b) => (
            <div key={b.title} className="card-royal rounded-2xl p-4 flex items-center gap-3">
              <b.icon className="h-7 w-7 text-amber-400 shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">{b.title}</div>
                <div className="text-xs text-gray-300">{b.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
