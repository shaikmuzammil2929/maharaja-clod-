import React from 'react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  let cls = 'bg-purple-500/20 text-purple-200 border-purple-400/40';
  if (['active', 'completed', 'paid', 'connected', 'resolved', 'provisioned', 'success'].includes(s)) {
    cls = 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40';
  } else if (['pending', 'pending payment', 'processing', 'provisioning', 'in progress', 'awaiting reply', 'open'].includes(s)) {
    cls = 'bg-amber-500/20 text-amber-300 border-amber-400/40';
  } else if (['failed', 'cancelled', 'expired', 'suspended', 'terminated', 'unpaid', 'error', 'urgent'].includes(s)) {
    cls = 'bg-rose-500/20 text-rose-300 border-rose-400/40';
  }

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
};
