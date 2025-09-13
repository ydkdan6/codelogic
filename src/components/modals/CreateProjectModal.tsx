import React, { memo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { FolderPlus, Calendar, DollarSign } from 'lucide-react';
import { createProject } from '../../store/slices/projectSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { RootState, AppDispatch } from '../../store/store';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';

const schema = yup.object().shape({
  client_id: yup.string().required('Client is required'),
  project_name: yup.string().required('Project name is required'),
  project_complexity: yup.string().required('Project complexity is required'),
  start_date: yup.string().required('Start date is required'),
  due_date: yup.string().required('Due date is required'),
  project_price: yup.number().positive('Price must be positive').required('Price is required'),
  management_included: yup.boolean(),
});

type CreateProjectFormData = yup.InferType<typeof schema>;

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: Array<{ id: string; full_name: string; email: string }>;
}

const CreateProjectModal = memo(({ isOpen, onClose, clients }: CreateProjectModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<CreateProjectFormData>({
    resolver: yupResolver(schema)
  });

  const onSubmit = async (data: CreateProjectFormData) => {
    setLoading(true);
    try {
      await dispatch(createProject({
        ...data,
        status: 'pending'
      })).unwrap();

      dispatch(showNotification({
        message: 'Project created successfully!',
        type: 'success'
      }));

      reset();
      onClose();
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to create project',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New Project"
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1 font-montserrat">
              Select Client
            </label>
            <select
              {...register('client_id')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.full_name} ({client.email})
                </option>
              ))}
            </select>
            {errors.client_id && (
              <p className="mt-1 text-sm text-red-600 font-montserrat">
                {errors.client_id.message}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <Input
              {...register('project_name')}
              label="Project Name"
              placeholder="Enter project name"
              error={errors.project_name?.message}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 font-montserrat">
              Project Complexity
            </label>
            <select
              {...register('project_complexity')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select complexity</option>
              <option value="Basic">Basic</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Enterprise">Enterprise</option>
            </select>
            {errors.project_complexity && (
              <p className="mt-1 text-sm text-red-600 font-montserrat">
                {errors.project_complexity.message}
              </p>
            )}
          </div>

          <div>
            <Input
              {...register('project_price')}
              type="number"
              label="Project Price ($)"
              placeholder="Enter project price"
              error={errors.project_price?.message}
            />
          </div>

          <div>
            <Input
              {...register('start_date')}
              type="date"
              label="Start Date"
              error={errors.start_date?.message}
            />
          </div>

          <div>
            <Input
              {...register('due_date')}
              type="date"
              label="Due Date"
              error={errors.due_date?.message}
            />
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center">
              <input
                {...register('management_included')}
                type="checkbox"
                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700 font-montserrat">
                Include ongoing management services
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            className="flex items-center space-x-2"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Create Project</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
});

CreateProjectModal.displayName = 'CreateProjectModal';
export default CreateProjectModal;