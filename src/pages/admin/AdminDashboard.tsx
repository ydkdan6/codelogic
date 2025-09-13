import React, { memo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Users, 
  Calendar, 
  FolderOpen, 
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { fetchAllProjects } from '../../store/slices/projectSlice';
import { fetchAllCalls } from '../../store/slices/callSlice';
import { RootState, AppDispatch } from '../../store/store';

const AdminDashboard = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { projects } = useSelector((state: RootState) => state.projects);
  const { calls } = useSelector((state: RootState) => state.calls);

  useEffect(() => {
    dispatch(fetchAllProjects());
    dispatch(fetchAllCalls());
  }, [dispatch]);

  const totalRevenue = projects.reduce((sum, p) => sum + (p.project_price || 0), 0);
  const callRevenue = calls.filter(c => c.call_fee_paid).length * 3;
  const activeProjects = projects.filter(p => p.status === 'in_progress');
  const pendingCalls = calls.filter(c => c.status === 'scheduled');

  const stats = [
    {
      name: 'Total Clients',
      value: new Set(projects.map(p => p.client_id)).size,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-100',
      change: '+12%'
    },
    {
      name: 'Active Projects',
      value: activeProjects.length,
      icon: FolderOpen,
      color: 'text-purple-600',
      bg: 'bg-purple-100',
      change: '+8%'
    },
    {
      name: 'Pending Calls',
      value: pendingCalls.length,
      icon: Calendar,
      color: 'text-orange-600',
      bg: 'bg-orange-100',
      change: '+5%'
    },
    {
      name: 'Total Revenue',
      value: `$${(totalRevenue + callRevenue).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-100',
      change: '+15%'
    }
  ];

  const recentProjects = projects.slice(0, 5);
  const recentCalls = calls.slice(0, 5);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 font-montserrat">
            Monitor your business performance and manage client relationships.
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
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className="text-sm font-medium text-green-600 font-montserrat">
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 font-montserrat">
                {stat.value}
              </p>
              <p className="text-sm text-gray-600 font-montserrat">
                {stat.name}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4 font-montserrat">
            Recent Projects
          </h2>
          <div className="space-y-3">
            {recentProjects.map((project) => (
              <div key={project.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 font-montserrat">
                    {project.project_name}
                  </p>
                  <p className="text-sm text-gray-600 font-montserrat">
                    Client ID: {project.client_id.slice(0, 8)}...
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900 font-montserrat">
                    ${project.project_price?.toLocaleString()}
                  </p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium font-montserrat ${
                    project.status === 'completed' ? 'bg-green-100 text-green-800' :
                    project.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Calls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4 font-montserrat">
            Recent Calls
          </h2>
          <div className="space-y-3">
            {recentCalls.map((call) => (
              <div key={call.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  {call.status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : call.status === 'scheduled' ? (
                    <Clock className="w-5 h-5 text-blue-500" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium text-gray-900 font-montserrat">
                      Client ID: {call.client_id.slice(0, 8)}...
                    </p>
                    <p className="text-sm text-gray-600 font-montserrat">
                      {new Date(call.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium font-montserrat ${
                    call.status === 'completed' ? 'bg-green-100 text-green-800' :
                    call.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                    call.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {call.status}
                  </span>
                  {call.call_fee_paid && (
                    <p className="text-xs text-green-600 font-montserrat mt-1">
                      Paid
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
});

AdminDashboard.displayName = 'AdminDashboard';
export default AdminDashboard;