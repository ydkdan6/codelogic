import { loadStripe, Stripe } from '@stripe/stripe-js';

// Initialize Stripe with proper error handling
let _stripePromise: Promise<Stripe | null> | null = null;

const getStripe = (): Promise<Stripe | null> => {
  if (!_stripePromise) {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (!publishableKey) {
      console.warn('Stripe publishable key not found. Using test mode.');
      // Use a test key for development or return null
      _stripePromise = loadStripe('pk_test_51234567890abcdef') || Promise.resolve(null);
    } else {
      _stripePromise = loadStripe(publishableKey);
    }
  }
  return _stripePromise;
};

// Export the promise directly
export const stripePromise = getStripe();

// Mock Stripe for development if no key is provided
export const createMockPayment = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ id: 'mock_payment_' + Date.now() });
    }, 2000);
  });
};

// Paystack integration
export const initializePaystackPayment = (
  email: string, 
  amount: number, 
  callback: (reference: string) => void
) => {
  // Check if Paystack is loaded
  if (!(window as any).PaystackPop) {
    console.warn('Paystack not loaded. Using mock payment.');
    setTimeout(() => callback('mock_ref_' + Date.now()), 2000);
    return;
  }

  const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
  if (!publicKey) {
    console.warn('Paystack public key not found. Using mock payment.');
    setTimeout(() => callback('mock_ref_' + Date.now()), 2000);
    return;
  }

  const handler = (window as any).PaystackPop.setup({
    key: publicKey,
    email,
    amount: amount * 100, // Convert to kobo
    currency: 'NGN',
    callback: (response: any) => {
      callback(response.reference);
    },
    onClose: () => {
      console.log('Payment cancelled');
    }
  });

  handler.openIframe();
};

// Currency conversion (simplified - in production, use real-time rates)
export const convertUSDToNGN = (usdAmount: number): number => {
  const exchangeRate = 1500; // Simplified rate - use real API in production
  return Math.round(usdAmount * exchangeRate);
};

export const getPaymentAmount = (country: string): { amount: number; currency: string } => {
  const isNigerian = country.toLowerCase().includes('nigeria');
  
  if (isNigerian) {
    return {
      amount: convertUSDToNGN(3),
      currency: 'NGN'
    };
  }
  
  return {
    amount: 3,
    currency: 'USD'
  };
};