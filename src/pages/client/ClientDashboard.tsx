import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  FolderOpen, 
  CreditCard, 
  TrendingUp, 
  Clock,
  CheckCircle,
  Plus
} from 'lucide-react';
import { fetchProjects } from '../../store/slices/projectSlice';
import { fetchCalls } from '../../store/slices/callSlice';
import { RootState, AppDispatch } from '../../store/store';
import Button from '../../components/ui/Button';
import ProgressBar from '../../components/ui/ProgressBar';
import BookCallModal from '../../components/modals/BookCallModal';

const ClientDashboard = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const { projects } = useSelector((state: RootState) => state.projects);
  const { calls } = useSelector((state: RootState) => state.calls);
  const [showBookCall, setShowBookCall] = useState(false);

  useEffect(() => {
    if (profile) {
      dispatch(fetchProjects(profile.id));
      dispatch(fetchCalls(profile.id));
    }
  }, [dispatch, profile]);

  const activeProjects = projects.filter(p => p.status === 'in_progress');
  const completedProjects = projects.filter(p => p.status === 'completed');
  const scheduledCalls = calls.filter(c => c.status === 'scheduled');

  const stats = [
    {
      name: 'Active Projects',
      value: activeProjects.length,
      icon: FolderOpen,
      color: 'text-purple-600',
      bg: 'bg-purple-100'
    },
    {
      name: 'Completed Projects',
      value: completedProjects.length,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-100'
    },
    {
      name: 'Scheduled Calls',
      value: scheduledCalls.length,
      icon: Calendar,
      color: 'text-blue-600',
      bg: 'bg-blue-100'
    },
    {
      name: 'Total Investment',
      value: `$${projects.reduce((sum, p) => sum + (p.project_price || 0), 0).toLocaleString()}`,
      icon: CreditCard,
      color: 'text-orange-600',
      bg: 'bg-orange-100'
    }
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
            Welcome back, {profile?.full_name?.split(' ')[0]}!
          </h1>
          <p className="text-gray-600 font-montserrat">
            Track your projects and manage your digital transformation journey.
          </p>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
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
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4 font-montserrat">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => setShowBookCall(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Book Strategy Call</span>
          </Button>
          <Button variant="outline">
            <TrendingUp className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </motion.div>

      {/* Active Projects */}
      {activeProjects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6 font-montserrat">
            Active Projects
          </h2>
          <div className="space-y-6">
            {activeProjects.map((project) => (
              <div key={project.id} className="border border-gray-200 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 font-montserrat">
                      {project.project_name}
                    </h3>
                    <p className="text-sm text-gray-600 font-montserrat">
                      Started: {project.start_date ? new Date(project.start_date).toLocaleDateString() : 'TBD'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-purple-600 font-montserrat">
                      ${project.project_price?.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600 font-montserrat">
                      Due: {project.due_date ? new Date(project.due_date).toLocaleDateString() : 'TBD'}
                    </p>
                  </div>
                </div>
                
                {project.milestones && project.milestones.length > 0 && (
                  <ProgressBar milestones={project.milestones} />
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
      >
        <h2 className="text-xl font-bold text-gray-900 mb-4 font-montserrat">
          Recent Activity
        </h2>
        <div className="space-y-3">
          {calls.slice(0, 3).map((call) => (
            <div key={call.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900 font-montserrat">
                  Strategy call {call.status}
                </p>
                <p className="text-xs text-gray-500 font-montserrat">
                  {new Date(call.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
          {calls.length === 0 && (
            <p className="text-gray-500 text-center py-4 font-montserrat">
              No recent activity. Book your first call to get started!
            </p>
          )}
        </div>
      </motion.div>

      <BookCallModal
        isOpen={showBookCall}
        onClose={() => setShowBookCall(false)}
      />
    </div>
  );
});

ClientDashboard.displayName = 'ClientDashboard';
export default ClientDashboard;