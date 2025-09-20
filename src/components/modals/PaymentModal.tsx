import React, { memo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import { CreditCard, MapPin } from 'lucide-react';
import { stripePromise, initializePaystackPayment, getPaymentAmount, createMockPayment, formatCurrency } from '../../lib/payments';
import { createPayment, updatePayment } from '../../store/slices/paymentSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { RootState, AppDispatch } from '../../store/store';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PaymentForm = memo(({ onSuccess, onClose }: { onSuccess: () => void; onClose: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paystack'>('stripe');

  if (!profile) return null;

  const { amount, currency, originalAmount } = getPaymentAmount(profile.country || '');
  const isNigerian = profile.country?.toLowerCase().includes('nigeria');

  const handleStripePayment = async () => {
    if (!stripe || !elements) {
      // Use mock payment for development
      setLoading(true);
      try {
        const paymentRecord = await dispatch(createPayment({
          user_id: profile.id,
          amount,
          currency,
          payment_type: 'call_fee',
          status: 'pending'
        })).unwrap();

        const mockPayment = await createMockPayment();
        
        await dispatch(updatePayment({
          id: paymentRecord.id,
          status: 'completed',
          stripe_payment_id: (mockPayment as any).id
        }));

        dispatch(showNotification({
          message: 'Payment successful! (Development Mode)',
          type: 'success'
        }));

        onSuccess();
      } catch (error: any) {
        dispatch(showNotification({
          message: error.message || 'Payment failed',
          type: 'error'
        }));
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      // Create payment record
      const paymentRecord = await dispatch(createPayment({
        user_id: profile.id,
        amount,
        currency,
        payment_type: 'call_fee',
        status: 'pending'
      })).unwrap();

      const cardElement = elements.getElement(CardElement);
      if (!cardElement) return;

      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: profile.full_name,
          email: profile.email,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      // Update payment record with Stripe payment method ID
      await dispatch(updatePayment({
        id: paymentRecord.id,
        status: 'completed',
        stripe_payment_id: paymentMethod.id
      }));

      dispatch(showNotification({
        message: 'Payment successful! You can now book your call.',
        type: 'success'
      }));

      onSuccess();
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Payment failed',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const handlePaystackPayment = async () => {
    setLoading(true);
    try {
      // Create payment record
      const paymentRecord = await dispatch(createPayment({
        user_id: profile.id,
        amount,
        currency,
        payment_type: 'call_fee',
        status: 'pending'
      })).unwrap();

      initializePaystackPayment(
        profile.email,
        amount,
        async (reference: string) => {
          try {
            await dispatch(updatePayment({
              id: paymentRecord.id,
              status: 'completed',
              paystack_payment_id: reference
            }));

            dispatch(showNotification({
              message: 'Payment successful! You can now book your call.',
              type: 'success'
            }));

            onSuccess();
          } catch (error: any) {
            dispatch(showNotification({
              message: 'Payment verification failed',
              type: 'error'
            }));
          }
        }
      );
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Payment failed',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Payment Amount */}
      <div className="text-center p-4 bg-purple-50 rounded-lg">
        <h3 className="text-2xl font-bold text-purple-600 font-montserrat">
          {formatCurrency(amount, currency)}
        </h3>
        <p className="text-sm text-gray-600 font-montserrat">
          Strategy Call Fee {currency !== 'USD' && `(${formatCurrency(originalAmount, 'USD')} USD equivalent)`}
        </p>
      </div>

      {/* Location Info */}
      <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
        <MapPin className="w-4 h-4" />
        <span className="font-montserrat">{profile.country}</span>
      </div>

      {/* Payment Method Selection */}
      {isNigerian && (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700 font-montserrat">
            Payment Method
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setPaymentMethod('paystack')}
              className={`p-3 border rounded-lg text-center transition-colors font-montserrat ${
                paymentMethod === 'paystack'
                  ? 'border-purple-600 bg-purple-50 text-purple-600'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="font-medium">Paystack</div>
              <div className="text-xs text-gray-500">Local Payment</div>
            </button>
            <button
              onClick={() => setPaymentMethod('stripe')}
              className={`p-3 border rounded-lg text-center transition-colors font-montserrat ${
                paymentMethod === 'stripe'
                  ? 'border-purple-600 bg-purple-50 text-purple-600'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="font-medium">Stripe</div>
              <div className="text-xs text-gray-500">International</div>
            </button>
          </div>
        </div>
      )}

      {/* Stripe Card Element */}
      {paymentMethod === 'stripe' && (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700 font-montserrat">
            Card Details
          </label>
          <div className="p-3 border border-gray-300 rounded-lg">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Payment Button */}
      <div className="flex space-x-3">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          onClick={paymentMethod === 'stripe' ? handleStripePayment : handlePaystackPayment}
          loading={loading}
          className="flex-1"
        >
          <CreditCard className="w-4 h-4 mr-2" />
          Pay {formatCurrency(amount, currency)}
        </Button>
      </div>
    </div>
  );
});

const PaymentModal = memo(({ isOpen, onClose, onSuccess }: PaymentModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Complete Payment"
      size="md"
    >
      <Elements stripe={stripePromise}>
        <PaymentForm onSuccess={onSuccess} onClose={onClose} />
      </Elements>
    </Modal>
  );
});

PaymentModal.displayName = 'PaymentModal';
export default PaymentModal;