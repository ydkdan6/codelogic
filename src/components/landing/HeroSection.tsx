import React, { memo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import Button from '../ui/Button';

const AnimatedCounter = ({ target, duration = 2000, prefix = '', suffix = '', decimals = 0, delay = 0 }) => {
  const [current, setCurrent] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    // Add delay before starting the animation
    const delayTimeout = setTimeout(() => {
      setHasStarted(true);
    }, delay);

    return () => clearTimeout(delayTimeout);
  }, [delay]);

  useEffect(() => {
    if (!hasStarted) return;

    const increment = target / (duration / 16); // 60fps = ~16ms intervals
    let currentValue = 0;

    const timer = setInterval(() => {
      currentValue += increment;
      
      if (currentValue >= target) {
        setCurrent(target);
        clearInterval(timer);
      } else {
        setCurrent(currentValue);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [target, duration, hasStarted]);

  const formatNumber = (num) => {
    if (decimals > 0) {
      return num.toFixed(decimals);
    }
    return Math.floor(num).toLocaleString();
  };

  return (
    <span className="text-2xl font-bold text-purple-600 font-montserrat">
      {prefix}{formatNumber(current)}{suffix}
    </span>
  );
};

const HeroSection = memo(() => {
  const navigate = useNavigate();

  return (
    <section id="home" className="pt-20 pb-16 bg-gradient-to-br from-purple-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center space-x-2 mb-6"
            >
              <div className="flex items-center space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-sm text-gray-600 font-montserrat">Trusted by 500+ clients</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 font-montserrat"
            >
              Turning Vision  
              <span className="text-purple-600 block">into Scalable Solutions.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-gray-600 mb-8 font-montserrat leading-relaxed"
            >
              We create innovative software solutions and
               intuitive designs that empower businesses to scale, streamline operations, 
              and deliver exceptional user experience
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                size="lg"
                onClick={() => navigate('/signup')}
                className="group"
              >
                Book a Strategy Call
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="outline"
                size="lg"
              >
                View Our Work
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-12 grid grid-cols-3 gap-6"
            >
              <div className="text-center">
                <div>
                  <AnimatedCounter 
                    target={500} 
                    duration={2500} 
                    suffix="+" 
                    delay={1000} // Start after motion.div appears
                  />
                </div>
                <div className="text-sm text-gray-600 font-montserrat">Happy Clients</div>
              </div>
              <div className="text-center">
                <div>
                  <AnimatedCounter 
                    target={200} 
                    duration={2800} 
                    suffix="+" 
                    delay={1200}
                  />
                </div>
                <div className="text-sm text-gray-600 font-montserrat">Completed Projects</div>
              </div>
              <div className="text-center">
                <div>
                  <AnimatedCounter 
                    target={98} 
                    duration={2200} 
                    suffix="%" 
                    delay={1400}
                  />
                </div>
                <div className="text-sm text-gray-600 font-montserrat">Success Rate</div>
              </div>
            </motion.div>
          </div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative z-0"
          >
            <div className="relative z-10">
              <img
                src="https://images.pexels.com/photos/3184287/pexels-photo-3184287.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Digital Marketing Team"
                className="rounded-2xl shadow-2xl w-full h-auto object-cover "
              />
              <div className="absolute inset-0 bg-purple-600/20 rounded-2xl"></div>
            </div>
            
            {/* Floating Elements */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-4 -left-4 bg-white p-4 rounded-lg shadow-lg z-10"
            >
              <div className="text-sm font-medium text-gray-900 font-montserrat">
                📈 +100% Problem Solving
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-4 -right-4 bg-white p-4 rounded-lg shadow-lg z-10"
            >
              <div className="text-sm font-medium text-gray-900 font-montserrat">
                ⚡ 24/7 Support
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
});

HeroSection.displayName = 'HeroSection';
export default HeroSection;