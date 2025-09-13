import React, { memo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Calendar, Clock, DollarSign } from 'lucide-react';
import { createCall } from '../../store/slices/callSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { RootState, AppDispatch } from '../../store/store';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import PaymentModal from './PaymentModal';

interface BookCallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BookCallModal = memo(({ isOpen, onClose }: BookCallModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePaymentSuccess = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      // Create call record
      await dispatch(createCall({
        client_id: profile.id,
        status: 'scheduled',
        call_fee_paid: true
      })).unwrap();

      // Redirect to Calendly
      const calendlyUrl = import.meta.env.VITE_CALENDLY_URL || 'https://calendly.com/your-calendly-link';
      window.open(calendlyUrl, '_blank');

      dispatch(showNotification({
        message: 'Call booked successfully! Check your email for confirmation.',
        type: 'success'
      }));

      setShowPayment(false);
      onClose();
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to book call',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen && !showPayment}
        onClose={onClose}
        title="Book Strategy Call"
        size="md"
      >
        <div className="space-y-6">
          {/* Call Details */}
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
            >
              <Calendar className="w-8 h-8 text-purple-600" />
            </motion.div>
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-montserrat">
              30-Minute Strategy Call
            </h3>
            <p className="text-gray-600 font-montserrat">
              Discuss your business goals and get a custom digital marketing strategy
            </p>
          </div>

          {/* Features */}
          <div className="space-y-3">
            {[
              { icon: Clock, text: '30-minute focused session' },
              { icon: DollarSign, text: 'Fee applied to your project cost' },
              { icon: Calendar, text: 'Flexible scheduling via Calendly' }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3"
              >
                <feature.icon className="w-5 h-5 text-purple-600" />
                <span className="text-gray-700 font-montserrat">{feature.text}</span>
              </motion.div>
            ))}
          </div>

          {/* Call to Action */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-purple-800 font-montserrat text-center">
              Ready to transform your digital presence? Let's discuss your goals and create a winning strategy.
            </p>
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Maybe Later
            </Button>
            <Button
              onClick={() => setShowPayment(true)}
              className="flex-1"
            >
              Continue to Payment
            </Button>
          </div>
        </div>
      </Modal>

      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        onSuccess={handlePaymentSuccess}
      />
    </>
  );
});

BookCallModal.displayName = 'BookCallModal';
export default BookCallModal;