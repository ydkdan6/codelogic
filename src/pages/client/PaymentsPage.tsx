import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  DollarSign, 
  Calendar, 
  CheckCircle,
  Clock,
  XCircle,
  Download,
  Filter
} from 'lucide-react';
import { RootState, AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import { showNotification } from '../../store/slices/uiSlice';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';

interface Payment {
  id: string;
  amount: number;
  currency: string;
  payment_type: 'call_fee' | 'project_payment';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  stripe_payment_id?: string;
  paystack_payment_id?: string;
  created_at: string;
  call?: { id: string };
  project?: { project_name: string };
}

const PaymentsPage = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (profile) {
      fetchPayments();
    }
  }, [profile]);

  const fetchPayments = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          call:calls(id),
          project:projects(project_name)
        `)
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayments(data || []);
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to fetch payments',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'refunded':
        return <XCircle className="w-5 h-5 text-blue-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'refunded':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const downloadReceipt = (payment: Payment) => {
    const receiptData = {
      paymentId: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      type: payment.payment_type,
      status: payment.status,
      date: new Date(payment.created_at).toLocaleDateString(),
      paymentMethod: payment.stripe_payment_id ? 'Stripe' : payment.paystack_payment_id ? 'Paystack' : 'Unknown'
    };

    const blob = new Blob([JSON.stringify(receiptData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${payment.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    dispatch(showNotification({
      message: 'Receipt downloaded successfully!',
      type: 'success'
    }));
  };

  const filteredPayments = payments.filter(payment => {
    if (filter === 'all') return true;
    if (filter === 'calls') return payment.payment_type === 'call_fee';
    if (filter === 'projects') return payment.payment_type === 'project_payment';
    return payment.status === filter;
  });

  const totalSpent = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const callPayments = payments.filter(p => p.payment_type === 'call_fee' && p.status === 'completed');
  const projectPayments = payments.filter(p => p.payment_type === 'project_payment' && p.status === 'completed');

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
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
            Payment History
          </h1>
          <p className="text-gray-600 font-montserrat">
            Track all your payments and download receipts.
          </p>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          {
            name: 'Total Spent',
            value: `$${totalSpent.toLocaleString()}`,
            icon: DollarSign,
            color: 'purple'
          },
          {
            name: 'Call Payments',
            value: callPayments.length,
            icon: CreditCard,
            color: 'blue'
          },
          {
            name: 'Project Payments',
            value: projectPayments.length,
            icon: CheckCircle,
            color: 'green'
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

      {/* Filters */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'All Payments' },
            { key: 'calls', label: 'Call Fees' },
            { key: 'projects', label: 'Project Payments' },
            { key: 'completed', label: 'Completed' },
            { key: 'pending', label: 'Pending' }
          ].map((filterOption) => (
            <button
              key={filterOption.key}
              onClick={() => setFilter(filterOption.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors font-montserrat ${
                filter === filterOption.key
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filterOption.label}
            </button>
          ))}
        </div>
      </div>

      {/* Payments List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        {filteredPayments.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filteredPayments.map((payment, index) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(payment.status)}
                    <div>
                      <h3 className="font-medium text-gray-900 font-montserrat">
                        {payment.payment_type === 'call_fee' ? 'Strategy Call Fee' : 'Project Payment'}
                      </h3>
                      <p className="text-sm text-gray-600 font-montserrat">
                        {payment.project?.project_name || 'General Payment'}
                      </p>
                      <p className="text-xs text-gray-500 font-montserrat">
                        {new Date(payment.created_at).toLocaleDateString()} • 
                        {payment.stripe_payment_id ? ' Stripe' : payment.paystack_payment_id ? ' Paystack' : ' System'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900 font-montserrat">
                      {payment.currency} {payment.amount.toLocaleString()}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium font-montserrat ${getStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                      {payment.status === 'completed' && (
                        <button
                          onClick={() => downloadReceipt(payment)}
                          className="text-purple-600 hover:text-purple-700 p-1"
                          title="Download Receipt"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2 font-montserrat">
              No Payments Found
            </h3>
            <p className="text-gray-600 font-montserrat">
              {filter === 'all' 
                ? 'Your payment history will appear here.'
                : `No ${filter} payments found.`
              }
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
});

PaymentsPage.displayName = 'PaymentsPage';
export default PaymentsPage;