import React, { memo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { UserPlus, Copy, DollarSign } from 'lucide-react';
import { showNotification } from '../../store/slices/uiSlice';
import { RootState, AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';

const schema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
  full_name: yup.string().required('Full name is required'),
});

type ReferralFormData = yup.InferType<typeof schema>;

interface ReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ReferralModal = memo(({ isOpen, onClose }: ReferralModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(false);
  const [referralLink, setReferralLink] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ReferralFormData>({
    resolver: yupResolver(schema)
  });

  React.useEffect(() => {
    if (profile) {
      setReferralLink(`${window.location.origin}/signup?ref=${profile.id}`);
    }
  }, [profile]);

  const onSubmit = async (data: ReferralFormData) => {
    if (!profile) return;

    setLoading(true);
    try {
      // Send referral invitation email (in a real app, this would be handled by an edge function)
      const referralData = {
        referrer_id: profile.id,
        referred_email: data.email,
        referred_name: data.full_name,
        referral_link: referralLink,
        created_at: new Date().toISOString()
      };

      // Store referral invitation
      const { error } = await supabase
        .from('referral_invitations')
        .insert(referralData);

      if (error) throw error;

      dispatch(showNotification({
        message: 'Referral invitation sent successfully!',
        type: 'success'
      }));

      reset();
      onClose();
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to send referral',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    dispatch(showNotification({
      message: 'Referral link copied to clipboard!',
      type: 'success'
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Refer a Friend"
      size="md"
    >
      <div className="space-y-6">
        {/* Referral Benefits */}
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <DollarSign className="w-8 h-8 text-purple-600" />
          </motion.div>
          <h3 className="text-lg font-bold text-purple-900 mb-2 font-montserrat">
            Earn 10% Commission
          </h3>
          <p className="text-purple-700 font-montserrat">
            Get 10% of the project fee when your referral completes a project with us!
          </p>
        </div>

        {/* Referral Link */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 font-montserrat">
            Your Referral Link
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-montserrat text-sm"
            />
            <Button
              variant="outline"
              onClick={copyReferralLink}
              className="flex items-center space-x-1"
            >
              <Copy className="w-4 h-4" />
              <span>Copy</span>
            </Button>
          </div>
        </div>

        {/* Send Invitation Form */}
        <div className="border-t pt-6">
          <h4 className="font-medium text-gray-900 mb-4 font-montserrat">
            Send Direct Invitation
          </h4>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              {...register('full_name')}
              label="Friend's Name"
              placeholder="Enter their full name"
              error={errors.full_name?.message}
            />

            <Input
              {...register('email')}
              type="email"
              label="Friend's Email"
              placeholder="Enter their email address"
              error={errors.email?.message}
            />

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                className="flex-1 flex items-center justify-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Send Invitation</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
});

ReferralModal.displayName = 'ReferralModal';
export default ReferralModal;