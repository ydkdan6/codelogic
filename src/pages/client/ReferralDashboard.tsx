import React, { memo, useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  DollarSign, 
  TrendingUp, 
  Users,
  Gift,
  Copy,
  Plus
} from 'lucide-react';
import { RootState, AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import { showNotification } from '../../store/slices/uiSlice';
import Button from '../../components/ui/Button';
import ReferralModal from '../../components/modals/ReferralModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

interface ReferralData {
  id: string;
  referred_name: string;
  referred_email: string;
  status: string;
  commission_amount: number;
  commission_paid: boolean;
  created_at: string;
  project_name?: string;
  project_id?: string;
}

const ReferralDashboard = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [referrals, setReferrals] = useState<ReferralData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [stats, setStats] = useState({
    totalReferrals: 0,
    successfulReferrals: 0,
    totalCommission: 0,
    paidCommission: 0
  });

  // Generate referral link using useMemo
  const referralLink = useMemo(() => {
    if (!profile?.id) return '';
    return `${window.location.origin}/signup?ref=${profile.id}`;
  }, [profile?.id]);

  useEffect(() => {
    if (profile) {
      fetchReferralData();
    }
  }, [profile]);

  const fetchReferralData = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('referrals')
        .select(`
          *,
          project:projects(project_name)
        `)
        .eq('referrer_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedReferrals = data.map(referral => ({
        ...referral,
        project_name: referral.project?.project_name
      }));

      setReferrals(processedReferrals);

      // Calculate stats
      const totalReferrals = processedReferrals.length;
      const successfulReferrals = processedReferrals.filter(r => r.project_id).length;
      const totalCommission = processedReferrals.reduce((sum, r) => sum + (r.commission_amount || 0), 0);
      const paidCommission = processedReferrals
        .filter(r => r.commission_paid)
        .reduce((sum, r) => sum + (r.commission_amount || 0), 0);

      setStats({
        totalReferrals,
        successfulReferrals,
        totalCommission,
        paidCommission
      });
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to fetch referral data',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const copyReferralLink = () => {
    if (!referralLink) return;
    
    navigator.clipboard.writeText(referralLink);
    dispatch(showNotification({
      message: 'Referral link copied to clipboard!',
      type: 'success'
    }));
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
              Referral Program
            </h1>
            <p className="text-gray-600 font-montserrat">
              Earn 10% commission for every successful referral project.
            </p>
          </div>
          <Button
            onClick={() => setShowReferralModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Refer Friend</span>
          </Button>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { 
            name: 'Total Referrals', 
            value: stats.totalReferrals, 
            icon: Users, 
            color: 'blue' 
          },
          { 
            name: 'Successful Referrals', 
            value: stats.successfulReferrals, 
            icon: TrendingUp, 
            color: 'green' 
          },
          { 
            name: 'Total Commission', 
            value: `$${stats.totalCommission.toLocaleString()}`, 
            icon: DollarSign, 
            color: 'purple' 
          },
          { 
            name: 'Paid Commission', 
            value: `$${stats.paidCommission.toLocaleString()}`, 
            icon: Gift, 
            color: 'orange' 
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 font-montserrat">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 font-montserrat">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Referral Link */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4 font-montserrat">
          Your Referral Link
        </h3>
        <div className="flex space-x-3">
          <input
            type="text"
            value={referralLink}
            readOnly
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 font-montserrat"
            placeholder="Loading referral link..."
          />
          <Button
            onClick={copyReferralLink}
            variant="outline"
            className="flex items-center space-x-2"
            disabled={!referralLink}
          >
            <Copy className="w-4 h-4" />
            <span>Copy</span>
          </Button>
        </div>
        <p className="text-sm text-gray-600 mt-2 font-montserrat">
          Share this link with friends and earn 10% commission on their completed projects!
        </p>
      </motion.div>

      {/* Referrals List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 font-montserrat">
            Referral History
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Referred Person
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Project
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Commission
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {referrals.map((referral) => (
                <tr key={referral.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900 font-montserrat">
                        {referral.referred_name || 'Pending'}
                      </div>
                      <div className="text-sm text-gray-500 font-montserrat">
                        {referral.referred_email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-montserrat">
                    {referral.project_name || 'No project yet'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-montserrat">
                    ${referral.commission_amount?.toLocaleString() || '0'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full font-montserrat ${
                      referral.commission_paid 
                        ? 'bg-green-100 text-green-800' 
                        : referral.project_id
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {referral.commission_paid ? 'Paid' : referral.project_id ? 'Pending Payment' : 'Pending Project'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-montserrat">
                    {new Date(referral.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {referrals.length === 0 && (
          <div className="text-center py-12">
            <UserPlus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2 font-montserrat">
              No referrals yet
            </h3>
            <p className="text-gray-600 font-montserrat">
              Start referring friends to earn commission!
            </p>
          </div>
        )}
      </motion.div>

      <ReferralModal
        isOpen={showReferralModal}
        onClose={() => setShowReferralModal(false)}
      />
    </div>
  );
});

ReferralDashboard.displayName = 'ReferralDashboard';
export default ReferralDashboard;