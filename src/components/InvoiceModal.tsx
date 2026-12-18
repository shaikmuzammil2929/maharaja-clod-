import React from 'react';
import { Printer, X } from 'lucide-react';
import { Invoice } from '../types';
import { useApp } from '../context/AppContext';

export const InvoiceModal: React.FC<{ invoice: Invoice; onClose: () => void }> = ({ invoice, onClose }) => {
  const { cms } = useApp();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="card-royal-static w-full max-w-2xl rounded-2xl p-6 sm:p-8 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-purple-500/30 pb-4">
          <div className="flex items-center gap-3">
            <img src="/images/logo.png" alt="Logo" className="h-12 w-12 rounded-full border border-amber-400/60" />
            <div>
              <h3 className="font-royal text-xl font-bold text-amber-400">{cms.companyName}</h3>
              <p className="text-xs text-gray-300">{cms.address} • {cms.supportEmail}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-purple-800/40 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs uppercase text-gray-400">Billed To</p>
            <p className="font-semibold text-white mt-1">{invoice.customerName}</p>
            <p className="text-gray-300">{invoice.customerEmail}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs uppercase text-gray-400">Invoice Details</p>
            <p className="font-bold text-amber-300 mt-1">{invoice.invoiceNumber}</p>
            <p className="text-gray-300">Order: #{invoice.orderId} • Issued: {invoice.issuedAt}</p>
            <p className="text-xs text-emerald-400 font-semibold mt-0.5">Status: {invoice.status}</p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-purple-500/30">
          <table className="w-full text-left text-sm">
            <thead className="bg-purple-950/60 text-xs uppercase text-amber-300">
              <tr>
                <th className="px-4 py-3">Service & Package</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              <tr>
                <td className="px-4 py-3">
                  <div className="font-semibold">{invoice.serviceName}</div>
                  <div className="text-xs text-gray-400">{invoice.packageName}</div>
                </td>
                <td className="px-4 py-3 text-right">₹{invoice.subtotal}</td>
              </tr>
              {invoice.discountAmount > 0 && (
                <tr>
                  <td className="px-4 py-2 text-emerald-300">Coupon / Promotional Discount</td>
                  <td className="px-4 py-2 text-right text-emerald-300">-₹{invoice.discountAmount}</td>
                </tr>
              )}
              <tr>
                <td className="px-4 py-2 text-gray-300">GST ({cms.gstRate}%)</td>
                <td className="px-4 py-2 text-right">₹{invoice.gstAmount}</td>
              </tr>
              <tr className="bg-purple-950/40 font-bold text-amber-300">
                <td className="px-4 py-3">Total Payable</td>
                <td className="px-4 py-3 text-right text-base">₹{invoice.totalAmount}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={() => window.print()}
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-purple-500/40 px-4 py-2.5 text-sm text-gray-200 hover:bg-purple-900/40"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
