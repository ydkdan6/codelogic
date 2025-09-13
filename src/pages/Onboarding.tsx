import React, { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight, CheckCircle, Target, Users, BarChart3 } from 'lucide-react';
import { updateProfile } from '../store/slices/authSlice';
import { showNotification } from '../store/slices/uiSlice';
import { RootState, AppDispatch } from '../store/store';
import Button from '../components/ui/Button';

const onboardingSteps = [
  {
    id: 1,
    title: 'Welcome to CodeLogic!',
    description: 'We\'re excited to help you grow your business through strategic social media management and digital marketing.',
    icon: Target,
    content: [
      '🎯 Custom strategy development',
      '📈 Data-driven growth tactics',
      '🎨 Professional content creation',
      '📊 Detailed analytics & reporting'
    ]
  },
  {
    id: 2,
    title: 'How It Works',
    description: 'Our proven 3-step process ensures maximum results for your investment.',
    icon: Users,
    content: [
      '1. Strategy Call - We discuss your goals and create a custom plan',
      '2. Project Planning - Detailed timeline and milestone tracking',
      '3. Execution & Growth - We implement while you track progress'
    ]
  },
  {
    id: 3,
    title: 'Ready to Get Started?',
    description: 'Book your strategy call and let\'s begin your digital transformation journey.',
    icon: BarChart3,
    content: [
      '💰 $3 consultation fee (applied to your project)',
      '📅 30-minute strategy session',
      '📋 Custom action plan delivery',
      '🚀 Project kickoff within 48 hours'
    ]
  }
];

const Onboarding = memo(() => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!profile) return;

    setLoading(true);
    try {
      await dispatch(updateProfile({
        id: profile.id,
        onboarding_completed: true
      })).unwrap();

      dispatch(showNotification({
        message: 'Welcome to CodeLogic! Ready to book your strategy call?',
        type: 'success'
      }));

      navigate('/dashboard');
    } catch (error) {
      dispatch(showNotification({
        message: 'Something went wrong. Please try again.',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const currentStepData = onboardingSteps[currentStep];
  const IconComponent = currentStepData.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-purple-600 font-montserrat">
              Step {currentStep + 1} of {onboardingSteps.length}
            </span>
            <span className="text-sm text-gray-500 font-montserrat">
              {Math.round(((currentStep + 1) / onboardingSteps.length) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-purple-600 h-2 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${((currentStep + 1) / onboardingSteps.length) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Content Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Icon */}
              <div className="flex justify-center mb-6">
                <div className="bg-purple-100 p-4 rounded-full">
                  <IconComponent className="w-8 h-8 text-purple-600" />
                </div>
              </div>

              {/* Title */}
              <h2 className="text-3xl font-bold text-gray-900 mb-4 font-montserrat">
                {currentStepData.title}
              </h2>

              {/* Description */}
              <p className="text-lg text-gray-600 mb-8 font-montserrat leading-relaxed">
                {currentStepData.description}
              </p>

              {/* Content List */}
              <div className="space-y-4 mb-8">
                {currentStepData.content.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-center space-x-3"
                  >
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700 font-montserrat">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="flex items-center space-x-2"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </Button>

            <div className="flex space-x-2">
              {onboardingSteps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index <= currentStep ? 'bg-purple-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <Button
              onClick={handleNext}
              loading={loading}
              className="flex items-center space-x-2"
            >
              <span>{currentStep === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>

        {/* Skip Option */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-gray-500 hover:text-gray-700 font-montserrat"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
});

Onboarding.displayName = 'Onboarding';
export default Onboarding;