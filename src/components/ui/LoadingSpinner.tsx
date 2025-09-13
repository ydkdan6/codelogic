import React, { memo } from 'react';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'purple' | 'white' | 'black';
}

const LoadingSpinner = memo(({ size = 'md', color = 'purple' }: LoadingSpinnerProps) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const colorClasses = {
    purple: 'border-purple-600',
    white: 'border-white',
    black: 'border-black'
  };

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: 'linear'
      }}
      className={`${sizeClasses[size]} border-2 border-t-transparent ${colorClasses[color]} rounded-full`}
    />
  );
});

LoadingSpinner.displayName = 'LoadingSpinner';
export default LoadingSpinner;