import { useEffect, useRef, useState } from 'react';

const PAYMENT_BUTTON_ID = 'pl_U3DFawuOxy0CxF';
const PAYMENT_BUTTON_SCRIPT = 'https://checkout.razorpay.com/v1/payment-button.js';

export default function RazorpayPaymentButton() {
  const formRef = useRef(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const form = formRef.current;
    if (!form || form.querySelector('[data-payment_button_id]')) return undefined;

    const script = document.createElement('script');
    script.src = PAYMENT_BUTTON_SCRIPT;
    script.dataset.payment_button_id = PAYMENT_BUTTON_ID;
    script.async = true;
    script.onerror = () => setLoadError(true);
    form.appendChild(script);

    return () => {
      script.onerror = null;
    };
  }, []);

  return (
    <div>
      <form ref={formRef} aria-label="Razorpay donation payment button" />
      {loadError && (
        <p role="status" className="mt-2 text-sm text-rose-700">
          The Razorpay button could not load. Check your connection or use the other
          payment options in this dialog.
        </p>
      )}
    </div>
  );
}
