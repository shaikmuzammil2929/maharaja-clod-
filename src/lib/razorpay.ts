export const RAZORPAY_KEY_ID =
  import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_live_UDyZH0tPSPlVNq';

interface RazorpayCheckoutOptions {
  amountInInr: number;
  title: string;
  description: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  onSuccess: (paymentId: string) => void;
  onError: (message: string) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

export async function openRazorpayCheckout({
  amountInInr,
  title,
  description,
  customerName,
  customerEmail,
  customerMobile,
  onSuccess,
  onError,
}: RazorpayCheckoutOptions): Promise<void> {
  if (!window.Razorpay) {
    onError('Razorpay SDK failed to load. Please refresh the page and try again.');
    return;
  }

  let orderId: string | undefined;
  try {
    const res = await fetch('/api/razorpay-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amountInInr }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.id) orderId = data.id;
    }
  } catch {
    // Fallback to direct Checkout if serverless endpoint is unavailable
  }

  const options: Record<string, unknown> = {
    key: RAZORPAY_KEY_ID,
    amount: Math.round(amountInInr * 100),
    currency: 'INR',
    name: 'MAHARAJA Cloud',
    description: `${title} - ${description}`,
    image: '/images/logo.png',
    ...(orderId ? { order_id: orderId } : {}),
    prefill: {
      name: customerName,
      email: customerEmail,
      contact: customerMobile.replace(/\s+/g, ''),
    },
    theme: {
      color: '#f5b82e',
    },
    handler: async (response: {
      razorpay_payment_id: string;
      razorpay_order_id?: string;
      razorpay_signature?: string;
    }) => {
      if (response.razorpay_order_id && response.razorpay_signature) {
        try {
          const verifyRes = await fetch('/api/razorpay-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          if (!verifyRes.ok) {
            onError('Payment verification failed. Please contact support.');
            return;
          }
        } catch {
          // Proceed if verify endpoint is unreachable
        }
      }
      onSuccess(response.razorpay_payment_id);
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (resp) => {
    onError(resp?.error?.description || 'Payment failed or was cancelled.');
  });
  rzp.open();
}
