import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState, AppDispatch } from './store/store';
import { setUser, fetchProfile } from './store/slices/authSlice';
import { supabase } from './lib/supabase';
import Layout from './components/layout/Layout';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Landing from './pages/Landing';
import SignUp from './pages/auth/SignUp';
import SignIn from './pages/auth/SignIn';
import Onboarding from './pages/Onboarding';
import ClientDashboard from './pages/client/ClientDashboard';
import ReferralDashboard from './pages/client/ReferralDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ClientManagement from './pages/admin/ClientManagement';
import ProjectManagement from './pages/admin/ProjectManagement';
import Analytics from './pages/admin/Analytics';
import LoadingSpinner from './components/ui/LoadingSpinner';

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, profile, loading } = useSelector((state: RootState) => state.auth);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
        }

        if (isMounted) {
          dispatch(setUser(session?.user ?? null));
          
          if (session?.user) {
            try {
              await dispatch(fetchProfile(session.user.id)).unwrap();
            } catch (profileError) {
              console.error('Error fetching profile:', profileError);
            }
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        if (isMounted) {
          setInitialLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (isMounted) {
        dispatch(setUser(session?.user ?? null));
        
        if (session?.user) {
          try {
            await dispatch(fetchProfile(session.user.id)).unwrap();
          } catch (profileError) {
            console.error('Error fetching profile on auth change:', profileError);
          }
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [dispatch]);

  // Show loading spinner during initial auth check or when loading profile
  if (initialLoading || (user && loading && !profile)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 font-montserrat">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, loading } = useSelector((state: RootState) => state.auth);
  
  // Show loading if we have a user but no profile yet and still loading
  if (user && loading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 font-montserrat">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (user && profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, loading } = useSelector((state: RootState) => state.auth);
  
  // Show loading if we have a user but no profile yet and still loading
  if (user && loading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 font-montserrat">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (profile?.user_role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const App = () => {
  return (
    <Provider store={store}>
      <Router>
        <AuthProvider>
          <div className="font-montserrat">
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Landing />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/onboarding" element={<Onboarding />} />
              </Route>
              
              {/* Client Dashboard Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route index element={<ClientDashboard />} />
                <Route path="projects" element={<div className="p-6">Projects Page Coming Soon</div>} />
                <Route path="book-call" element={<div className="p-6">Book Call Page Coming Soon</div>} />
                <Route path="payments" element={<div className="p-6">Payments Page Coming Soon</div>} />
                <Route path="contracts" element={<div className="p-6">Contracts Page Coming Soon</div>} />
                <Route path="referrals" element={<ReferralDashboard />} />
              </Route>

              {/* Admin Dashboard Routes */}
              <Route path="/admin" element={
                <AdminRoute>
                  <DashboardLayout />
                </AdminRoute>
              }>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="clients" element={<ClientManagement />} />
                <Route path="calls" element={<div className="p-6">Call Management Coming Soon</div>} />
                <Route path="projects" element={<ProjectManagement />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<div className="p-6">Settings Coming Soon</div>} />
              </Route>

              {/* Catch all route - redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </AuthProvider>
      </Router>
    </Provider>
  );
};

export default App;