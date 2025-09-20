import React, { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, Eye, EyeOff } from 'lucide-react';
import { signUp } from '../../store/slices/authSlice';
import { showNotification } from '../../store/slices/uiSlice';
import { AppDispatch } from '../../store/store';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useEffect } from 'react';

const schema = yup.object().shape({
  full_name: yup.string().required('Full name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone_number: yup.string().required('Phone number is required'),
  country: yup.string(),
  occupation: yup.string().required('Occupation is required'),
  password: yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirm_password: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Confirm password is required'),
});

type SignUpFormData = yup.InferType<typeof schema>;

const SignUp = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detectedCountry, setDetectedCountry] = useState('');

  useEffect(() => {
    // Auto-detect user's country
    import('../../lib/payments').then(({ detectUserCountry }) => {
      detectUserCountry().then(country => {
        setDetectedCountry(country);
        setValue('country', country);
      });
    });
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<SignUpFormData>({
    resolver: yupResolver(schema)
  });

  const onSubmit = async (data: SignUpFormData) => {
    setLoading(true);
    try {
      await dispatch(signUp(data)).unwrap();
      dispatch(showNotification({
        message: 'Account created successfully! Please complete onboarding.',
        type: 'success'
      }));
      navigate('/onboarding');
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to create account',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl"
      >
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="bg-purple-600 p-3 rounded-xl">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900 font-montserrat">SocialBoost</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 font-montserrat">Create Account</h2>
          <p className="mt-2 text-sm text-gray-600 font-montserrat">
            Join thousands of successful businesses
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <Input
              {...register('full_name')}
              label="Full Name"
              placeholder="Enter your full name"
              error={errors.full_name?.message}
            />

            <Input
              {...register('email')}
              type="email"
              label="Email Address"
              placeholder="Enter your email"
              error={errors.email?.message}
            />

            <Input
              {...register('phone_number')}
              label="Phone Number"
              placeholder="Enter your phone number"
              error={errors.phone_number?.message}
            />

            <Input
              {...register('country')}
              label="Country"
              placeholder={detectedCountry || "Enter your country"}
              error={errors.country?.message}
            />

            <Input
              {...register('occupation')}
              label="Occupation"
              placeholder="Enter your occupation"
              error={errors.occupation?.message}
            />

            <div className="relative">
              <Input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="Create a password"
                error={errors.password?.message}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative">
              <Input
                {...register('confirm_password')}
                type={showConfirmPassword ? 'text' : 'password'}
                label="Confirm Password"
                placeholder="Confirm your password"
                error={errors.confirm_password?.message}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            loading={loading}
            className="w-full"
          >
            Create Account
          </Button>
        </form>

        {/* Footer */}
        <div className="text-center">
          <p className="text-sm text-gray-600 font-montserrat">
            Already have an account?{' '}
            <Link to="/signin" className="text-purple-600 hover:text-purple-500 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
});

SignUp.displayName = 'SignUp';
export default SignUp;