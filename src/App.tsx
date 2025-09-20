import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState, AppDispatch } from './store/store';
import { setUser, fetchProfile, setLoading } from './store/slices/authSlice';
import { supabase } from './lib/supabase';
import Layout from './components/layout/Layout';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Landing from './pages/Landing';
import SignUp from './pages/auth/SignUp';
import SignIn from './pages/auth/SignIn';
import Onboarding from './pages/Onboarding';
import ClientDashboard from './pages/client/ClientDashboard';
import ProjectsPage from './pages/client/ProjectsPage';
import BookCallPage from './pages/client/BookCallPage';
import PaymentsPage from './pages/client/PaymentsPage';
import ContractsPage from './pages/client/ContractsPage';
import ReferralDashboard from './pages/client/ReferralDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ClientManagement from './pages/admin/ClientManagement';
import ProjectManagement from './pages/admin/ProjectManagement';
import Analytics from './pages/admin/Analytics';
import LoadingSpinner from './components/ui/LoadingSpinner';

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, profile, loading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    let mounted = true;
    let isInitialLoad = true;
    
    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Auth session error:', error);
          return;
        }
        
        if (mounted) {
          dispatch(setUser(session?.user ?? null));
          if (session?.user) {
            try {
              await dispatch(fetchProfile(session.user.id)).unwrap();
            } catch (profileError) {
              console.error('Failed to fetch profile:', profileError);
              // Consider whether to sign out user or continue with limited functionality
            }
          } else {
            // No user, set loading to false
            dispatch(setLoading(false));
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        isInitialLoad = false;
      }
    };
    
    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (mounted && !isInitialLoad) {
        dispatch(setUser(session?.user ?? null));
        
        // Only fetch profile if it's a sign-in event and we have a user
        if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
          try {
            await dispatch(fetchProfile(session.user.id)).unwrap();
          } catch (profileError) {
            console.error('Failed to fetch profile on auth change:', profileError);
          }
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [dispatch]);

  // Add a timeout fallback to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Auth loading timeout - this might indicate an issue with auth initialization');
        // You might want to dispatch an action to force loading to false
        // or show an error state
      }
    }, 10000); // 10 second timeout

    return () => clearTimeout(timeout);
  }, [loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, loading } = useSelector((state: RootState) => state.auth);
  
  // Show loading while auth is still being determined
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, loading } = useSelector((state: RootState) => state.auth);
  
  // Show loading while auth is still being determined
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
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
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="book-call" element={<BookCallPage />} />
                <Route path="payments" element={<PaymentsPage />} />
                <Route path="contracts" element={<ContractsPage />} />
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
            </Routes>
          </div>
        </AuthProvider>
      </Router>
    </Provider>
  );
};

export default App;