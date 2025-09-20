import { loadStripe, Stripe } from '@stripe/stripe-js';

// Currency conversion rates (in production, use real-time API)
const EXCHANGE_RATES = {
  USD_TO_NGN: 1500, // Simplified rate
  USD_TO_EUR: 0.85,
  USD_TO_GBP: 0.75
};

// Detect user's country from various sources
export const detectUserCountry = async (): Promise<string> => {
  try {
    // Try to get country from browser's timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone.includes('Lagos') || timezone.includes('Africa')) {
      return 'Nigeria';
    }
    
    // Try to get country from locale
    const locale = navigator.language || navigator.languages[0];
    if (locale.includes('ng') || locale.includes('NG')) {
      return 'Nigeria';
    }
    
    // Fallback to IP-based detection (mock for development)
    return 'United States';
  } catch (error) {
    console.warn('Could not detect country:', error);
    return 'United States';
  }
};

// Initialize Stripe with proper error handling
let _stripePromise: Promise<Stripe | null> | null = null;

const getStripe = () => {
  if (!_stripePromise) {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (publishableKey && publishableKey !== 'your_stripe_publishable_key') {
      _stripePromise = loadStripe(publishableKey);
    } else {
      console.warn('Stripe publishable key not found. Payment will use mock mode.');
      _stripePromise = Promise.resolve(null);
    }
  }
  return _stripePromise;
};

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
  if (!publicKey || publicKey === 'your_paystack_public_key') {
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

// Currency conversion functions
export const convertCurrency = (amount: number, fromCurrency: string, toCurrency: string): number => {
  if (fromCurrency === toCurrency) return amount;
  
  // Convert to USD first if needed
  let usdAmount = amount;
  if (fromCurrency !== 'USD') {
    // Add conversion logic for other currencies
    usdAmount = amount;
  }
  
  // Convert from USD to target currency
  switch (toCurrency) {
    case 'NGN':
      return Math.round(usdAmount * EXCHANGE_RATES.USD_TO_NGN);
    case 'EUR':
      return Math.round(usdAmount * EXCHANGE_RATES.USD_TO_EUR * 100) / 100;
    case 'GBP':
      return Math.round(usdAmount * EXCHANGE_RATES.USD_TO_GBP * 100) / 100;
    default:
      return usdAmount;
  }
};

export const getPaymentAmount = (country: string): { amount: number; currency: string; originalAmount: number } => {
  const baseAmount = 3; // Base amount in USD
  const isNigerian = country?.toLowerCase().includes('nigeria') || country?.toLowerCase().includes('ng');
  
  if (isNigerian) {
    return {
      amount: convertCurrency(baseAmount, 'USD', 'NGN'),
      currency: 'NGN',
      originalAmount: baseAmount
    };
  }
  
  return {
    amount: baseAmount,
    currency: 'USD',
    originalAmount: baseAmount
  };
};

// Format currency display
export const formatCurrency = (amount: number, currency: string): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'NGN' ? 0 : 2,
      maximumFractionDigits: currency === 'NGN' ? 0 : 2,
    }).format(amount);
  } catch (error) {
    return `${currency} ${amount.toLocaleString()}`;
  }
};