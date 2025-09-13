import React, { memo, useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { FileText, Download, Upload, FileSignature as Signature } from 'lucide-react';
import { showNotification } from '../../store/slices/uiSlice';
import { AppDispatch } from '../../store/store';
import { supabase } from '../../lib/supabase';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

interface ContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  contract: {
    id: string;
    project_name: string;
    contract_content: string;
    status: string;
    client_signature_url?: string;
  } | null;
  isClient?: boolean;
}

const ContractModal = memo(({ isOpen, onClose, contract, isClient = false }: ContractModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!contract) return null;

  const handleSignContract = async () => {
    if (!signatureFile) {
      dispatch(showNotification({
        message: 'Please upload your signature first',
        type: 'error'
      }));
      return;
    }

    setLoading(true);
    try {
      // Upload signature file
      const fileExt = signatureFile.name.split('.').pop();
      const fileName = `${contract.id}_signature.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('signatures')
        .upload(fileName, signatureFile);

      if (uploadError) throw uploadError;

      // Update contract status
      const { error: updateError } = await supabase
        .from('contracts')
        .update({
          status: 'signed',
          signed_at: new Date().toISOString(),
          client_signature_url: uploadData.path
        })
        .eq('id', contract.id);

      if (updateError) throw updateError;

      dispatch(showNotification({
        message: 'Contract signed successfully!',
        type: 'success'
      }));

      onClose();
    } catch (error: any) {
      dispatch(showNotification({
        message: error.message || 'Failed to sign contract',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadContract = () => {
    const element = document.createElement('a');
    const file = new Blob([contract.contract_content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${contract.project_name}_contract.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Contract - ${contract.project_name}`}
      size="xl"
    >
      <div className="space-y-6">
        {/* Contract Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-purple-600" />
            <div>
              <h3 className="font-medium text-gray-900 font-montserrat">
                Contract Status
              </h3>
              <p className="text-sm text-gray-600 font-montserrat capitalize">
                {contract.status.replace('_', ' ')}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleDownloadContract}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </Button>
        </div>

        {/* Contract Content */}
        <div className="max-h-96 overflow-y-auto p-4 bg-white border border-gray-200 rounded-lg">
          <div className="whitespace-pre-wrap text-sm text-gray-700 font-montserrat leading-relaxed">
            {contract.contract_content}
          </div>
        </div>

        {/* Signature Section for Clients */}
        {isClient && contract.status !== 'signed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-purple-50 rounded-lg"
          >
            <h4 className="font-medium text-purple-900 mb-3 font-montserrat">
              Digital Signature Required
            </h4>
            
            <div className="space-y-3">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setSignatureFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Signature</span>
                </Button>
                {signatureFile && (
                  <p className="text-sm text-green-600 mt-1 font-montserrat">
                    Selected: {signatureFile.name}
                  </p>
                )}
              </div>

              <Button
                onClick={handleSignContract}
                loading={loading}
                disabled={!signatureFile}
                className="flex items-center space-x-2"
              >
                <Signature className="w-4 h-4" />
                <span>Sign Contract</span>
              </Button>
            </div>
          </motion.div>
        )}

        {/* Signed Status */}
        {contract.status === 'signed' && (
          <div className="p-4 bg-green-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Signature className="w-5 h-5 text-green-600" />
              <span className="text-green-800 font-medium font-montserrat">
                Contract Signed Successfully
              </span>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
});

ContractModal.displayName = 'ContractModal';
export default ContractModal;