import React from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const LegalPage: React.FC = () => {
  const { doc } = useParams();
  const { cms } = useApp();

  const title =
    doc === 'privacy' ? 'Privacy Policy' : doc === 'refund' ? 'Refund Policy' : 'Terms & Conditions';

  return (
    <div className="animated-section-bg min-h-screen py-14 px-4">
      <div className="mx-auto max-w-4xl card-royal-static rounded-3xl p-6 sm:p-10 space-y-5">
        <h1 className="text-3xl font-extrabold text-royal-gold">{title}</h1>
        <p className="text-xs text-gray-400">Last updated: December 2026 • {cms.companyName} ({cms.address})</p>
        <div className="space-y-4 text-sm text-gray-200 leading-relaxed">
          <p>
            Welcome to {cms.companyName}. We are committed to protecting your privacy, securing your server credentials,
            and delivering transparent cloud hosting services.
          </p>
          <p>
            All online payments are processed securely via Razorpay or your MAHARAJA Cloud Wallet. Server provisioning
            begins immediately upon payment verification.
          </p>
          <p>
            For billing, GST invoices, or refund requests, please contact our 24/7 support team at{' '}
            <span className="text-amber-300">{cms.supportEmail}</span> or WhatsApp {cms.whatsappNumber}.
          </p>
        </div>
      </div>
    </div>
  );
};
