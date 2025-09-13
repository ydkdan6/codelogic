import React, { memo } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  FolderOpen, 
  Calendar, 
  CreditCard, 
  FileText, 
  Users, 
  LogOut,
  Zap,
  Settings,
  BarChart3,
  UserPlus
} from 'lucide-react';
import { signOut } from '../../store/slices/authSlice';
import { RootState, AppDispatch } from '../../store/store';

const DashboardLayout = memo(() => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);

  const isAdmin = profile?.user_role === 'admin';

  const clientMenuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'My Projects', icon: FolderOpen, path: '/dashboard/projects' },
    { name: 'Book Call', icon: Calendar, path: '/dashboard/book-call' },
    { name: 'Payments', icon: CreditCard, path: '/dashboard/payments' },
    { name: 'Contracts', icon: FileText, path: '/dashboard/contracts' },
    { name: 'Referrals', icon: UserPlus, path: '/dashboard/referrals' },
  ];

  const adminMenuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Client Management', icon: Users, path: '/admin/clients' },
    { name: 'Call Management', icon: Calendar, path: '/admin/calls' },
    { name: 'Project Management', icon: FolderOpen, path: '/admin/projects' },
    { name: 'Analytics', icon: BarChart3, path: '/admin/analytics' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const menuItems = isAdmin ? adminMenuItems : clientMenuItems;

  const handleSignOut = async () => {
    await dispatch(signOut());
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <motion.div
        initial={{ x: -250 }}
        animate={{ x: 0 }}
        className="w-64 bg-white shadow-lg flex flex-col"
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-600 p-2 rounded-lg">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 font-montserrat">CodeLogic</h1>
              <p className="text-xs text-gray-500 font-montserrat">
                {isAdmin ? 'Admin Panel' : 'Client Portal'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.name}>
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors font-montserrat ${
                      isActive
                        ? 'bg-purple-100 text-purple-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Info & Sign Out */}
        <div className="p-4 border-t border-gray-200">
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-900 font-montserrat">
              {profile?.full_name}
            </p>
            <p className="text-xs text-gray-500 font-montserrat">
              {profile?.email}
            </p>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-montserrat"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
});

DashboardLayout.displayName = 'DashboardLayout';
export default DashboardLayout;