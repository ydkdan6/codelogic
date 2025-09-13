import React, { memo } from 'react';
import { Smartphone, Sparkle, ChartLine } from 'lucide-react';
import Navigation from '../components/landing/Navigation';
import HeroSection from '../components/landing/HeroSection';

const Landing = memo(() => {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <HeroSection />
      
      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-montserrat">
              Our Services
            </h2>
            <p className="text-xl text-gray-600 font-montserrat">
              Comprehensive digital solutions tailored to your business needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Software Development',
                description: 'Scalable web, mobile, and enterprise applications tailored to your business needs.',
                icon: <Smartphone className="w-10 h-10 text-purple-600" />
              },
              {
                title: 'UI/UX Design & Prototyping',
                description: 'Intuitive, user-centered design that delivers seamless digital experiences.',
                icon: <Sparkle className="w-10 h-10 text-purple-600" />
              },
              {
                title: 'API Development & System Integration',
                description: 'Connect tools, platforms, and services for seamless business workflows.',
                icon: <ChartLine className="w-10 h-10 text-purple-600" />
              }
            ].map((service, index) => (
              <div key={index} className="bg-gray-50 p-8 rounded-xl hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 font-montserrat">{service.title}</h3>
                <p className="text-gray-600 font-montserrat">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-montserrat">
              Why Choose CodeLogic?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Team collaboration"
                className="rounded-xl shadow-lg"
              />
            </div>
            <div>
              <div className="space-y-6">
                {[
                  {
                    title: 'Expert Team',
                    description: 'Seasoned professionals with years of industry experience.'
                  },
                  {
                    title: 'Proven Results',
                    description: 'Track record of delivering measurable solution for our clients.'
                  },
                  {
                    title: 'Custom Solutions',
                    description: 'Tailored strategies that align with your unique business goals.'
                  }
                ].map((item, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 font-montserrat">{item.title}</h3>
                      <p className="text-gray-600 font-montserrat">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-montserrat">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-600 mb-8 font-montserrat">
            Book a free strategy call and let's discuss how we can scale your solutions.
          </p>
          <div className="flex justify-center space-x-4">
            <button className="bg-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors font-montserrat">
              Book Free Call
            </button>
            <button className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors font-montserrat">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="bg-purple-600 p-2 rounded-lg">
              <span className="text-xl font-bold">⚡</span>
            </div>
            <span className="text-xl font-bold font-montserrat">CodeLogic</span>
          </div>
          <p className="text-gray-400 font-montserrat">
            © 2025 CodeLogic. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
});

Landing.displayName = 'Landing';
export default Landing;