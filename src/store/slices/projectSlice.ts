import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase, Project, ProjectMilestone } from '../../lib/supabase';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  milestones: ProjectMilestone[];
  loading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  milestones: [],
  loading: false,
  error: null,
};

export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async (userId: string) => {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        milestones:project_milestones(*)
      `)
      .eq('client_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Project[];
  }
);

export const fetchAllProjects = createAsyncThunk(
  'projects/fetchAllProjects',
  async () => {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        client:profiles!client_id(full_name, email),
        milestones:project_milestones(*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Project[];
  }
);

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (projectData: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('projects')
      .insert(projectData)
      .select()
      .single();

    if (error) throw error;

    // Create default milestones
    const defaultMilestones = [
      'Data Gathering',
      'Implementation', 
      'Design in Progress',
      'Development Phase',
      'Testing',
      'Deployment'
    ];

    const milestonePromises = defaultMilestones.map((name, index) =>
      supabase.from('project_milestones').insert({
        project_id: data.id,
        milestone_name: name,
        milestone_order: index + 1,
      })
    );

    await Promise.all(milestonePromises);

    return data as Project;
  }
);

export const updateMilestone = createAsyncThunk(
  'projects/updateMilestone',
  async (update: { id: string; status: 'pending' | 'in_progress' | 'completed' }) => {
    const updateData: any = { status: update.status };
    
    if (update.status === 'completed') {
      updateData.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('project_milestones')
      .update(updateData)
      .eq('id', update.id)
      .select()
      .single();

    if (error) throw error;
    return data as ProjectMilestone;
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch projects';
      })
      .addCase(fetchAllProjects.fulfilled, (state, action) => {
        state.projects = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.projects.unshift(action.payload);
      })
      .addCase(updateMilestone.fulfilled, (state, action) => {
        const milestone = action.payload;
        const projectIndex = state.projects.findIndex(p => 
          p.milestones?.some(m => m.id === milestone.id)
        );
        
        if (projectIndex !== -1 && state.projects[projectIndex].milestones) {
          const milestoneIndex = state.projects[projectIndex].milestones!.findIndex(
            m => m.id === milestone.id
          );
          if (milestoneIndex !== -1) {
            state.projects[projectIndex].milestones![milestoneIndex] = milestone;
          }
        }
      });
  },
});

export const { setCurrentProject, clearError } = projectSlice.actions;
export default projectSlice.reducer;