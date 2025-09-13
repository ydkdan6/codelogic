import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  FolderOpen, 
  Plus, 
  Search, 
  Filter, 
  Calendar,
  DollarSign,
  User,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { fetchAllProjects, updateMilestone } from '../../store/slices/projectSlice';
import { RootState, AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import { showNotification } from '../../store/slices/uiSlice';
import Button from '../../components/ui/Button';
import CreateProjectModal from '../../components/modals/CreateProjectModal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

const ProjectManagement = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { projects, loading } = useSelector((state: RootState) => state.projects);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [clients, setClients] = useState<Array<{ id: string; full_name: string; email: string }>>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    dispatch(fetchAllProjects());
    fetchClients();
  }, [dispatch]);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('user_role', 'client');

      if (error) throw error;
      setClients(data || []);
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to fetch clients',
        type: 'error'
      }));
    }
  };

  const handleMilestoneUpdate = async (milestoneId: string, status: 'pending' | 'in_progress' | 'completed') => {
    try {
      await dispatch(updateMilestone({ id: milestoneId, status })).unwrap();
      dispatch(showNotification({
        message: 'Milestone updated successfully!',
        type: 'success'
      }));
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to update milestone',
        type: 'error'
      }));
    }
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.project_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || project.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-red-500" />;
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
              Project Management
            </h1>
            <p className="text-gray-600 font-montserrat">
              Create and manage client projects with milestone tracking.
            </p>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </Button>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProjects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            {/* Project Header */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 font-montserrat">
                  {project.project_name}
                </h3>
                <p className="text-sm text-gray-600 font-montserrat">
                  Client ID: {project.client_id.slice(0, 8)}...
                </p>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(project.status)}
                <span className={`text-xs font-medium px-2 py-1 rounded-full font-montserrat ${
                  project.status === 'completed' ? 'bg-green-100 text-green-800' :
                  project.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                  project.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Project Details */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500 font-montserrat">Start Date</p>
                  <p className="text-sm font-medium text-gray-900 font-montserrat">
                    {project.start_date ? new Date(project.start_date).toLocaleDateString() : 'TBD'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500 font-montserrat">Project Value</p>
                  <p className="text-sm font-medium text-gray-900 font-montserrat">
                    ${project.project_price?.toLocaleString() || 'TBD'}
                  </p>
                </div>
              </div>
            </div>

            {/* Milestones */}
            {project.milestones && project.milestones.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-900 font-montserrat">
                  Milestones
                </h4>
                <div className="space-y-2">
                  {project.milestones
                    .sort((a, b) => a.milestone_order - b.milestone_order)
                    .slice(0, 3)
                    .map((milestone) => (
                    <div key={milestone.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm text-gray-700 font-montserrat">
                        {milestone.milestone_name}
                      </span>
                      <select
                        value={milestone.status}
                        onChange={(e) => handleMilestoneUpdate(milestone.id, e.target.value as any)}
                        className="text-xs px-2 py-1 border border-gray-300 rounded font-montserrat"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  ))}
                  {project.milestones.length > 3 && (
                    <p className="text-xs text-gray-500 font-montserrat">
                      +{project.milestones.length - 3} more milestones
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2 font-montserrat">
            No projects found
          </h3>
          <p className="text-gray-600 font-montserrat">
            Create your first project to get started.
          </p>
        </div>
      )}

      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        clients={clients}
      />
    </div>
  );
});

ProjectManagement.displayName = 'ProjectManagement';
export default ProjectManagement;