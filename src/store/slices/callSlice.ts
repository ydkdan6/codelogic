import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase, Call } from '../../lib/supabase';

interface CallState {
  calls: Call[];
  loading: boolean;
  error: string | null;
}

const initialState: CallState = {
  calls: [],
  loading: false,
  error: null,
};

export const fetchCalls = createAsyncThunk(
  'calls/fetchCalls',
  async (userId: string) => {
    const { data, error } = await supabase
      .from('calls')
      .select('*')
      .eq('client_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Call[];
  }
);

export const fetchAllCalls = createAsyncThunk(
  'calls/fetchAllCalls',
  async () => {
    const { data, error } = await supabase
      .from('calls')
      .select(`
        *,
        client:profiles!client_id(full_name, email, phone_number)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Call[];
  }
);

export const createCall = createAsyncThunk(
  'calls/createCall',
  async (callData: Omit<Call, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('calls')
      .insert(callData)
      .select()
      .single();

    if (error) throw error;
    return data as Call;
  }
);

const callSlice = createSlice({
  name: 'calls',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCalls.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCalls.fulfilled, (state, action) => {
        state.loading = false;
        state.calls = action.payload;
      })
      .addCase(fetchCalls.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch calls';
      })
      .addCase(fetchAllCalls.fulfilled, (state, action) => {
        state.calls = action.payload;
      })
      .addCase(createCall.fulfilled, (state, action) => {
        state.calls.unshift(action.payload);
      });
  },
});

export const { clearError } = callSlice.actions;
export default callSlice.reducer;