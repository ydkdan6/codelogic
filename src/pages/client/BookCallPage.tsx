import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  CheckCircle,
  Plus,
  Phone,
  Video,
  Users
} from 'lucide-react';
import { fetchCalls } from '../../store/slices/callSlice';
import { RootState, AppDispatch } from '../../store/store';
import Button from '../../components/ui/Button';
import BookCallModal from '../../components/modals/BookCallModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const BookCallPage = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const { calls, loading } = useSelector((state: RootState) => state.calls);
  const [showBookCall, setShowBookCall] = useState(false);

  useEffect(() => {
    if (profile) {
      dispatch(fetchCalls(profile.id));
    }
  }, [dispatch, profile]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'scheduled':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'cancelled':
        return <Clock className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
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
              Strategy Calls
            </h1>
            <p className="text-gray-600 font-montserrat">
              Book and manage your strategy calls with our team.
            </p>
          </div>
          <Button
            onClick={() => setShowBookCall(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Book New Call</span>
          </Button>
        </motion.div>
      </div>

      {/* Call Benefits */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4 font-montserrat">
          What You'll Get
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Video,
              title: '30-Minute Session',
              description: 'Focused discussion about your business goals and challenges'
            },
            {
              icon: Users,
              title: 'Expert Consultation',
              description: 'Get insights from our experienced digital marketing team'
            },
            {
              icon: DollarSign,
              title: 'Fee Applied to Project',
              description: 'Your $3 consultation fee is credited toward your project cost'
            }
          ].map((benefit, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="text-center"
            >
              <div className="bg-purple-100 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <benefit.icon className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 font-montserrat">
                {benefit.title}
              </h3>
              <p className="text-sm text-gray-600 font-montserrat">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Call History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 font-montserrat">
            Call History
          </h2>
        </div>

        {calls.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {calls.map((call, index) => (
              <motion.div
                key={call.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(call.status)}
                    <div>
                      <h3 className="font-medium text-gray-900 font-montserrat">
                        Strategy Call
                      </h3>
                      <p className="text-sm text-gray-600 font-montserrat">
                        {call.scheduled_at 
                          ? new Date(call.scheduled_at).toLocaleString()
                          : `Booked on ${new Date(call.created_at).toLocaleDateString()}`
                        }
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium font-montserrat ${getStatusColor(call.status)}`}>
                      {call.status}
                    </span>
                    {call.call_fee_paid && (
                      <p className="text-xs text-green-600 font-montserrat mt-1">
                        Payment Confirmed
                      </p>
                    )}
                  </div>
                </div>
                {call.notes && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700 font-montserrat">
                      <strong>Notes:</strong> {call.notes}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2 font-montserrat">
              No Calls Booked Yet
            </h3>
            <p className="text-gray-600 mb-4 font-montserrat">
              Book your first strategy call to get started with your digital transformation.
            </p>
            <Button
              onClick={() => setShowBookCall(true)}
              className="flex items-center space-x-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Your First Call</span>
            </Button>
          </div>
        )}
      </motion.div>

      <BookCallModal
        isOpen={showBookCall}
        onClose={() => setShowBookCall(false)}
      />
    </div>
  );
});

BookCallPage.displayName = 'BookCallPage';
export default BookCallPage;