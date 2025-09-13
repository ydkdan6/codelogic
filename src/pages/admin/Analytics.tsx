import React, { memo, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Calendar,
  DollarSign,
  Users,
  Phone,
  MapPin
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { supabase } from '../../lib/supabase';
import { showNotification } from '../../store/slices/uiSlice';
import { AppDispatch } from '../../store/store';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

interface AnalyticsData {
  clientsPerMonth: Array<{ month: string; clients: number }>;
  revenueData: Array<{ date: string; callRevenue: number; projectRevenue: number; total: number }>;
  locationData: Array<{ country: string; clients: number }>;
  totalStats: {
    totalClients: number;
    totalRevenue: number;
    callRevenue: number;
    projectRevenue: number;
    activeProjects: number;
  };
}

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const Analytics = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const endDate = new Date();
      const startDate = subDays(endDate, parseInt(dateRange));

      // Fetch clients data
      const { data: clients, error: clientsError } = await supabase
        .from('profiles')
        .select('created_at, country')
        .gte('created_at', startDate.toISOString());

      if (clientsError) throw clientsError;

      // Fetch payments data
      const { data: payments, error: paymentsError } = await supabase
        .from('payments')
        .select('amount, payment_type, created_at, currency')
        .gte('created_at', startDate.toISOString())
        .eq('status', 'completed');

      if (paymentsError) throw paymentsError;

      // Fetch projects data
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('project_price, status, created_at');

      if (projectsError) throw projectsError;

      // Process data
      const processedData = processAnalyticsData(clients, payments, projects, startDate, endDate);
      setData(processedData);
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to fetch analytics data',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const processAnalyticsData = (clients: any[], payments: any[], projects: any[], startDate: Date, endDate: Date): AnalyticsData => {
    // Clients per month
    const clientsPerMonth = [];
    const monthsMap = new Map();
    
    clients.forEach(client => {
      const month = format(new Date(client.created_at), 'MMM yyyy');
      monthsMap.set(month, (monthsMap.get(month) || 0) + 1);
    });

    for (let [month, count] of monthsMap) {
      clientsPerMonth.push({ month, clients: count });
    }

    // Revenue data
    const revenueMap = new Map();
    payments.forEach(payment => {
      const date = format(new Date(payment.created_at), 'MMM dd');
      const existing = revenueMap.get(date) || { date, callRevenue: 0, projectRevenue: 0, total: 0 };
      
      if (payment.payment_type === 'call_fee') {
        existing.callRevenue += payment.amount;
      } else {
        existing.projectRevenue += payment.amount;
      }
      existing.total = existing.callRevenue + existing.projectRevenue;
      
      revenueMap.set(date, existing);
    });

    const revenueData = Array.from(revenueMap.values());

    // Location data
    const locationMap = new Map();
    clients.forEach(client => {
      const country = client.country || 'Unknown';
      locationMap.set(country, (locationMap.get(country) || 0) + 1);
    });

    const locationData = Array.from(locationMap.entries())
      .map(([country, clients]) => ({ country, clients }))
      .sort((a, b) => b.clients - a.clients)
      .slice(0, 5);

    // Total stats
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const callRevenue = payments.filter(p => p.payment_type === 'call_fee').reduce((sum, p) => sum + p.amount, 0);
    const projectRevenue = payments.filter(p => p.payment_type === 'project_payment').reduce((sum, p) => sum + p.amount, 0);

    return {
      clientsPerMonth,
      revenueData,
      locationData,
      totalStats: {
        totalClients: clients.length,
        totalRevenue,
        callRevenue,
        projectRevenue,
        activeProjects: projects.filter(p => p.status === 'in_progress').length
      }
    };
  };

  const downloadReport = () => {
    if (!data) return;

    const reportData = {
      generatedAt: new Date().toISOString(),
      dateRange: `Last ${dateRange} days`,
      summary: data.totalStats,
      clientsPerMonth: data.clientsPerMonth,
      revenueData: data.revenueData,
      locationData: data.locationData
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    dispatch(showNotification({
      message: 'Report downloaded successfully!',
      type: 'success'
    }));
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
              Analytics & Reports
            </h1>
            <p className="text-gray-600 font-montserrat">
              Track your business performance and generate detailed reports.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
            <Button
              onClick={downloadReport}
              className="flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Report</span>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { 
            name: 'Total Clients', 
            value: data.totalStats.totalClients, 
            icon: Users, 
            color: 'blue',
            change: '+12%'
          },
          { 
            name: 'Total Revenue', 
            value: `$${data.totalStats.totalRevenue.toLocaleString()}`, 
            icon: DollarSign, 
            color: 'green',
            change: '+18%'
          },
          { 
            name: 'Call Revenue', 
            value: `$${data.totalStats.callRevenue.toLocaleString()}`, 
            icon: Phone, 
            color: 'purple',
            change: '+8%'
          },
          { 
            name: 'Active Projects', 
            value: data.totalStats.activeProjects, 
            icon: BarChart3, 
            color: 'orange',
            change: '+15%'
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
              <span className="text-sm font-medium text-green-600 font-montserrat">
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 font-montserrat">
                {stat.value}
              </p>
              <p className="text-sm text-gray-600 font-montserrat">
                {stat.name}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 font-montserrat">
            Revenue Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="callRevenue" stroke="#8b5cf6" name="Call Revenue" />
              <Line type="monotone" dataKey="projectRevenue" stroke="#06b6d4" name="Project Revenue" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Clients Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 font-montserrat">
            Client Growth
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.clientsPerMonth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="clients" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Location Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4 font-montserrat">
          Client Distribution by Location
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.locationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ country, percent }) => `${country} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="clients"
              >
                {data.locationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          
          <div className="space-y-3">
            {data.locationData.map((location, index) => (
              <div key={location.country} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="font-medium text-gray-900 font-montserrat">
                    {location.country}
                  </span>
                </div>
                <span className="text-gray-600 font-montserrat">
                  {location.clients} clients
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
});

Analytics.displayName = 'Analytics';
export default Analytics;