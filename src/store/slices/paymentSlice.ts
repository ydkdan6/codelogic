import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase, Payment } from '../../lib/supabase';

interface PaymentState {
  payments: Payment[];
  loading: boolean;
  error: string | null;
}

const initialState: PaymentState = {
  payments: [],
  loading: false,
  error: null,
};

export const createPayment = createAsyncThunk(
  'payments/createPayment',
  async (paymentData: Omit<Payment, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('payments')
      .insert(paymentData)
      .select()
      .single();

    if (error) throw error;
    return data as Payment;
  }
);

export const updatePayment = createAsyncThunk(
  'payments/updatePayment',
  async (update: { id: string; status: Payment['status']; stripe_payment_id?: string; paystack_payment_id?: string }) => {
    const { data, error } = await supabase
      .from('payments')
      .update({
        status: update.status,
        ...(update.stripe_payment_id && { stripe_payment_id: update.stripe_payment_id }),
        ...(update.paystack_payment_id && { paystack_payment_id: update.paystack_payment_id }),
      })
      .eq('id', update.id)
      .select()
      .single();

    if (error) throw error;
    return data as Payment;
  }
);

const paymentSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPayment.fulfilled, (state, action) => {
        state.payments.unshift(action.payload);
      })
      .addCase(updatePayment.fulfilled, (state, action) => {
        const index = state.payments.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.payments[index] = action.payload;
        }
      });
  },
});

export const { clearError } = paymentSlice.actions;
export default paymentSlice.reducer;