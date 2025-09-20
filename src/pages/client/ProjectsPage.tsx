import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  FolderOpen, 
  Calendar, 
  DollarSign, 
  Clock,
  CheckCircle,
  AlertCircle,
  Eye
} from 'lucide-react';
import { fetchProjects } from '../../store/slices/projectSlice';
import { RootState, AppDispatch } from '../../store/store';
import ProgressBar from '../../components/ui/ProgressBar';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';

const ProjectsPage = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const { projects, loading } = useSelector((state: RootState) => state.projects);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);

  useEffect(() => {
    if (profile) {
      dispatch(fetchProjects(profile.id));
    }
  }, [dispatch, profile]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'pending':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-red-100 text-red-800';
    }
  };

  const handleViewProject = (project: any) => {
    setSelectedProject(project);
    setShowProjectModal(true);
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
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
            My Projects
          </h1>
          <p className="text-gray-600 font-montserrat">
            Track your project progress and milestones.
          </p>
        </motion.div>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              {/* Project Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 font-montserrat">
                    {project.project_name}
                  </h3>
                  <p className="text-sm text-gray-600 font-montserrat">
                    {project.project_complexity} Project
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(project.status)}
                  <span className={`text-xs font-medium px-2 py-1 rounded-full font-montserrat ${getStatusColor(project.status)}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Project Details */}
              <div className="grid grid-cols-2 gap-4 mb-6">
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

              {/* Progress Bar */}
              {project.milestones && project.milestones.length > 0 && (
                <div className="mb-4">
                  <ProgressBar milestones={project.milestones} />
                </div>
              )}

              {/* View Details Button */}
              <button
                onClick={() => handleViewProject(project)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-montserrat"
              >
                <Eye className="w-4 h-4" />
                <span>View Details</span>
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2 font-montserrat">
            No Projects Yet
          </h3>
          <p className="text-gray-600 font-montserrat">
            Your projects will appear here once they're created by our team.
          </p>
        </div>
      )}

      {/* Project Details Modal */}
      <Modal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        title={selectedProject?.project_name || 'Project Details'}
        size="lg"
      >
        {selectedProject && (
          <div className="space-y-6">
            {/* Project Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 font-montserrat">
                  Project Type
                </label>
                <p className="text-gray-900 font-montserrat">{selectedProject.project_complexity}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 font-montserrat">
                  Status
                </label>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium font-montserrat ${getStatusColor(selectedProject.status)}`}>
                  {selectedProject.status.replace('_', ' ')}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 font-montserrat">
                  Start Date
                </label>
                <p className="text-gray-900 font-montserrat">
                  {selectedProject.start_date ? new Date(selectedProject.start_date).toLocaleDateString() : 'TBD'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 font-montserrat">
                  Due Date
                </label>
                <p className="text-gray-900 font-montserrat">
                  {selectedProject.due_date ? new Date(selectedProject.due_date).toLocaleDateString() : 'TBD'}
                </p>
              </div>
            </div>

            {/* Milestones */}
            {selectedProject.milestones && selectedProject.milestones.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4 font-montserrat">
                  Project Milestones
                </h4>
                <ProgressBar milestones={selectedProject.milestones} />
              </div>
            )}

            {/* Management Info */}
            {selectedProject.management_included && (
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-purple-800 font-montserrat">
                  ✨ This project includes ongoing management services
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
});

ProjectsPage.displayName = 'ProjectsPage';
export default ProjectsPage;