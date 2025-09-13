import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  Edit, 
  Trash2,
  UserPlus,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { RootState, AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import { showNotification } from '../../store/slices/uiSlice';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

interface Client {
  id: string;
  full_name: string;
  email: string;
  phone_number?: string;
  country?: string;
  occupation?: string;
  user_role: string;
  onboarding_completed: boolean;
  created_at: string;
  projects_count?: number;
  total_spent?: number;
}

const ClientManagement = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          *,
          projects:projects(count),
          payments:payments(amount)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedClients = data.map(client => ({
        ...client,
        projects_count: client.projects?.[0]?.count || 0,
        total_spent: client.payments?.reduce((sum: number, payment: any) => sum + payment.amount, 0) || 0
      }));

      setClients(processedClients);
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to fetch clients',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || client.user_role === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleRoleChange = async (clientId: string, newRole: 'client' | 'admin') => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ user_role: newRole })
        .eq('id', clientId);

      if (error) throw error;

      setClients(clients.map(client => 
        client.id === clientId ? { ...client, user_role: newRole } : client
      ));

      dispatch(showNotification({
        message: `User role updated to ${newRole}`,
        type: 'success'
      }));
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to update role',
        type: 'error'
      }));
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
            Client Management
          </h1>
          <p className="text-gray-600 font-montserrat">
            Manage your clients and their account settings.
          </p>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg font-montserrat focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="all">All Roles</option>
          <option value="client">Clients</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { name: 'Total Clients', value: clients.filter(c => c.user_role === 'client').length, icon: Users, color: 'blue' },
          { name: 'Active Projects', value: clients.reduce((sum, c) => sum + (c.projects_count || 0), 0), icon: Eye, color: 'purple' },
          { name: 'Total Revenue', value: `$${clients.reduce((sum, c) => sum + (c.total_spent || 0), 0).toLocaleString()}`, icon: UserPlus, color: 'green' },
          { name: 'Admins', value: clients.filter(c => c.user_role === 'admin').length, icon: Edit, color: 'orange' }
        ].map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 font-montserrat">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 font-montserrat">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Clients Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Projects
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Total Spent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider font-montserrat">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900 font-montserrat">
                        {client.full_name}
                      </div>
                      <div className="text-sm text-gray-500 font-montserrat">
                        {client.occupation}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-900 font-montserrat">
                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                        {client.email}
                      </div>
                      {client.phone_number && (
                        <div className="flex items-center text-sm text-gray-500 font-montserrat">
                          <Phone className="w-4 h-4 mr-2 text-gray-400" />
                          {client.phone_number}
                        </div>
                      )}
                      {client.country && (
                        <div className="flex items-center text-sm text-gray-500 font-montserrat">
                          <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                          {client.country}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={client.user_role}
                      onChange={(e) => handleRoleChange(client.id, e.target.value as 'client' | 'admin')}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 font-montserrat ${
                        client.user_role === 'admin' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      <option value="client">Client</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-montserrat">
                    {client.projects_count || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-montserrat">
                    ${(client.total_spent || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full font-montserrat ${
                      client.onboarding_completed 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {client.onboarding_completed ? 'Active' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
});

ClientManagement.displayName = 'ClientManagement';
export default ClientManagement;