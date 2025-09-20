import React, { memo, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Download, 
  Eye, 
  CheckCircle,
  Clock,
  AlertCircle,
  FileSignature
} from 'lucide-react';
import { RootState, AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import { showNotification } from '../../store/slices/uiSlice';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ContractModal from '../../components/modals/ContractModal';

interface Contract {
  id: string;
  project_id: string;
  contract_content: string;
  status: 'draft' | 'sent' | 'signed' | 'completed';
  signed_at?: string;
  client_signature_url?: string;
  created_at: string;
  project: {
    project_name: string;
    project_price: number;
  };
}

const ContractsPage = memo(() => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [showContractModal, setShowContractModal] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchContracts();
    }
  }, [profile]);

  const fetchContracts = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from('contracts')
        .select(`
          *,
          project:projects(project_name, project_price)
        `)
        .eq('client_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContracts(data || []);
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to fetch contracts',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'signed':
        return <FileSignature className="w-5 h-5 text-blue-500" />;
      case 'sent':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'draft':
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'signed':
        return 'bg-blue-100 text-blue-800';
      case 'sent':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewContract = (contract: Contract) => {
    setSelectedContract(contract);
    setShowContractModal(true);
  };

  const downloadContract = (contract: Contract) => {
    const element = document.createElement('a');
    const file = new Blob([contract.contract_content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${contract.project.project_name}_contract.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    dispatch(showNotification({
      message: 'Contract downloaded successfully!',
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

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2 font-montserrat">
            Project Contracts
          </h1>
          <p className="text-gray-600 font-montserrat">
            View and manage your project contracts and agreements.
          </p>
        </motion.div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          {
            name: 'Total Contracts',
            value: contracts.length,
            icon: FileText,
            color: 'purple'
          },
          {
            name: 'Signed',
            value: contracts.filter(c => c.status === 'signed' || c.status === 'completed').length,
            icon: CheckCircle,
            color: 'green'
          },
          {
            name: 'Pending Signature',
            value: contracts.filter(c => c.status === 'sent').length,
            icon: Clock,
            color: 'yellow'
          },
          {
            name: 'Completed',
            value: contracts.filter(c => c.status === 'completed').length,
            icon: FileSignature,
            color: 'blue'
          }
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

      {/* Contracts List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200"
      >
        {contracts.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {contracts.map((contract, index) => (
              <motion.div
                key={contract.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(contract.status)}
                    <div>
                      <h3 className="font-medium text-gray-900 font-montserrat">
                        {contract.project.project_name}
                      </h3>
                      <p className="text-sm text-gray-600 font-montserrat">
                        Project Value: ${contract.project.project_price?.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 font-montserrat">
                        Created: {new Date(contract.created_at).toLocaleDateString()}
                        {contract.signed_at && (
                          <span> • Signed: {new Date(contract.signed_at).toLocaleDateString()}</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium font-montserrat ${getStatusColor(contract.status)}`}>
                      {contract.status}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewContract(contract)}
                        className="text-purple-600 hover:text-purple-700 p-2 rounded-lg hover:bg-purple-50 transition-colors"
                        title="View Contract"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => downloadContract(contract)}
                        className="text-gray-600 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                        title="Download Contract"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Action Required Notice */}
                {contract.status === 'sent' && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 font-montserrat">
                      <strong>Action Required:</strong> Please review and sign this contract to proceed with your project.
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2 font-montserrat">
              No Contracts Yet
            </h3>
            <p className="text-gray-600 font-montserrat">
              Your project contracts will appear here once they're generated by our team.
            </p>
          </div>
        )}
      </motion.div>

      {/* Contract Modal */}
      <ContractModal
        isOpen={showContractModal}
        onClose={() => {
          setShowContractModal(false);
          setSelectedContract(null);
          fetchContracts(); // Refresh contracts after modal closes
        }}
        contract={selectedContract}
        isClient={true}
      />
    </div>
  );
});

ContractsPage.displayName = 'ContractsPage';
export default ContractsPage;