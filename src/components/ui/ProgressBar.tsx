import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Play } from 'lucide-react';

interface ProgressBarProps {
  milestones: Array<{
    id: string;
    milestone_name: string;
    status: 'pending' | 'in_progress' | 'completed';
    milestone_order: number;
  }>;
}

const ProgressBar = memo(({ milestones }: ProgressBarProps) => {
  const sortedMilestones = [...milestones].sort((a, b) => a.milestone_order - b.milestone_order);
  const completedCount = milestones.filter(m => m.status === 'completed').length;
  const progressPercentage = (completedCount / milestones.length) * 100;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress':
        return <Play className="w-5 h-5 text-purple-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in_progress':
        return 'bg-purple-600';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700 font-montserrat">
            Overall Progress
          </span>
          <span className="text-sm text-gray-500 font-montserrat">
            {completedCount}/{milestones.length} completed
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className="bg-purple-600 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
        <div className="text-right mt-1">
          <span className="text-sm font-medium text-purple-600 font-montserrat">
            {Math.round(progressPercentage)}%
          </span>
        </div>
      </div>

      {/* Milestone Steps */}
      <div className="space-y-4">
        {sortedMilestones.map((milestone, index) => (
          <motion.div
            key={milestone.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center space-x-4"
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(milestone.status)}`}>
              {getStatusIcon(milestone.status)}
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-900 font-montserrat">
                {milestone.milestone_name}
              </h4>
              <p className="text-xs text-gray-500 font-montserrat capitalize">
                {milestone.status.replace('_', ' ')}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
});

ProgressBar.displayName = 'ProgressBar';
export default ProgressBar;