import React, { memo, forwardRef } from 'react';
import { motion } from 'framer-motion';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = memo(forwardRef<HTMLInputElement, InputProps>(({ 
  label, 
  error, 
  className = '',
  ...props 
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1 font-montserrat">
          {label}
        </label>
      )}
      <motion.input
        ref={ref}
        className={`
          w-full px-3 py-2 border rounded-lg font-montserrat
          focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
          transition-colors duration-200
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm text-red-600 font-montserrat"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}));

Input.displayName = 'Input';
export default Input;