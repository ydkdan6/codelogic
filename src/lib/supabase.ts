import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types
export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  country?: string;
  occupation?: string;
  user_role: 'client' | 'admin';
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  admin_id?: string;
  project_name: string;
  project_complexity?: string;
  start_date?: string;
  due_date?: string;
  project_price?: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  management_included: boolean;
  created_at: string;
  updated_at: string;
  milestones?: ProjectMilestone[];
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  milestone_name: string;
  milestone_order: number;
  status: 'pending' | 'in_progress' | 'completed';
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Call {
  id: string;
  client_id: string;
  admin_id?: string;
  scheduled_at?: string;
  calendly_event_id?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  call_fee_paid: boolean;
  payment_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_type: 'call_fee' | 'project_payment';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  stripe_payment_id?: string;
  paystack_payment_id?: string;
  call_id?: string;
  project_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Contract {
  id: string;
  project_id: string;
  client_id: string;
  admin_id: string;
  contract_content: string;
  status: 'draft' | 'sent' | 'signed' | 'completed';
  signed_at?: string;
  client_signature_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string;
  project_id?: string;
  commission_amount?: number;
  commission_paid: boolean;
  created_at: string;
  updated_at: string;
}