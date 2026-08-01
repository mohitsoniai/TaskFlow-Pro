import { create } from 'zustand';
import { api } from '../lib/axios';
import { useProjectStore } from './useProjectStore';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'OFFICE' | 'STUDY' | 'PERSONAL' | 'SHOPPING' | 'FITNESS' | 'OTHERS';
  dueDate: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  creatorId: string;
  creator: { id: string; name: string; email: string };
  assignedUserId: string | null;
  assignedUser?: { id: string; name: string; email: string } | null;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  taskId: string;
  userId: string;
  user: { id: string; name: string; email: string };
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
  userId: string;
  user: { id: string; name: string };
  taskId: string | null;
}

export interface DashboardData {
  stats: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    cancelledTasks: number;
    overdueTasks: number;
    todayTasks: number;
  };
  charts: {
    statusDistribution: { name: string; value: number }[];
    priorityDistribution: { name: string; value: number }[];
    categoryDistribution: { name: string; value: number }[];
    weeklyProductivity: { day: string; completed: number }[];
    monthlyProductivity: { month: string; completed: number }[];
  };
  recentActivities: ActivityLog[];
  upcomingDeadlines: Task[];
  recentTasks: Task[];
}

interface TaskFilters {
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  includeDeleted?: boolean;
  project?: string;
}

interface TaskState {
  tasks: Task[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  filters: TaskFilters;
  dashboardData: DashboardData | null;
  dashboardLoading: boolean;
  selectedTask: (Task & { comments: Comment[]; activityLogs: ActivityLog[] }) | null;
  taskDetailsLoading: boolean;

  fetchTasks: () => Promise<void>;
  fetchDashboardStats: () => Promise<void>;
  fetchTaskById: (id: string) => Promise<void>;
  createTask: (dto: Partial<Task>) => Promise<Task>;
  updateTask: (id: string, dto: Partial<Task>) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  restoreTask: (id: string) => Promise<void>;
  duplicateTask: (id: string) => Promise<void>;
  bulkDelete: (taskIds: string[]) => Promise<void>;
  bulkUpdateStatus: (taskIds: string[], status: string) => Promise<void>;
  setFilters: (newFilters: Partial<TaskFilters>) => void;
  resetFilters: () => void;
  addComment: (taskId: string, content: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
}

const defaultFilters: TaskFilters = {
  search: '',
  status: '',
  priority: '',
  category: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
  limit: 10,
  includeDeleted: false,
  project: '',
};

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  filters: defaultFilters,
  dashboardData: null,
  dashboardLoading: false,
  selectedTask: null,
  taskDetailsLoading: false,

  fetchTasks: async () => {
    set({ loading: true });
    try {
      const { filters } = get();
      // Filter out empty string filters
      const cleanParams: any = {};
      Object.keys(filters).forEach((key) => {
        const val = (filters as any)[key];
        if (val !== undefined && val !== null && val !== '') {
          cleanParams[key] = val;
        }
      });

      const response = await api.get('/tasks', { params: cleanParams });
      const resData = response.data.data || {};
      set({
        tasks: resData.tasks || [],
        total: resData.total || 0,
        page: resData.page || 1,
        totalPages: resData.totalPages || 1,
      });
    } catch (error) {
      console.error('Error fetching tasks', error);
    } finally {
      set({ loading: false });
    }
  },

  fetchDashboardStats: async () => {
    set({ dashboardLoading: true });
    try {
      const activeProject = useProjectStore.getState().activeProject;
      const params = activeProject ? { project: activeProject._id } : {};
      const response = await api.get('/tasks/dashboard', { params });
      set({ dashboardData: response.data.data || null });
    } catch (error) {
      console.error('Error fetching dashboard stats', error);
    } finally {
      set({ dashboardLoading: false });
    }
  },

  fetchTaskById: async (id: string) => {
    set({ taskDetailsLoading: true });
    try {
      const response = await api.get(`/tasks/${id}`);
      set({ selectedTask: response.data.data || null });
    } catch (error) {
      console.error('Error fetching task detail', error);
      set({ selectedTask: null });
    } finally {
      set({ taskDetailsLoading: false });
    }
  },

  createTask: async (dto) => {
    try {
      const response = await api.post('/tasks', dto);
      get().fetchTasks();
      get().fetchDashboardStats();
      return response.data.data;
    } catch (error) {
      console.error('Error creating task', error);
      throw error;
    }
  },

  updateTask: async (id, dto) => {
    try {
      const response = await api.patch(`/tasks/${id}`, dto);
      get().fetchTasks();
      get().fetchDashboardStats();
      if (get().selectedTask?.id === id) {
        get().fetchTaskById(id);
      }
      return response.data.data;
    } catch (error) {
      console.error('Error updating task', error);
      throw error;
    }
  },

  deleteTask: async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      get().fetchTasks();
      get().fetchDashboardStats();
    } catch (error) {
      console.error('Error deleting task', error);
    }
  },

  restoreTask: async (id) => {
    try {
      await api.post(`/tasks/${id}/restore`);
      get().fetchTasks();
      get().fetchDashboardStats();
    } catch (error) {
      console.error('Error restoring task', error);
    }
  },

  duplicateTask: async (id) => {
    try {
      await api.post(`/tasks/${id}/duplicate`);
      get().fetchTasks();
      get().fetchDashboardStats();
    } catch (error) {
      console.error('Error duplicating task', error);
    }
  },

  bulkDelete: async (taskIds) => {
    try {
      await api.post('/tasks/bulk-delete', { taskIds });
      get().fetchTasks();
      get().fetchDashboardStats();
    } catch (error) {
      console.error('Error bulk deleting tasks', error);
    }
  },

  bulkUpdateStatus: async (taskIds, status) => {
    try {
      await api.post('/tasks/bulk-update-status', { taskIds, status });
      get().fetchTasks();
      get().fetchDashboardStats();
    } catch (error) {
      console.error('Error bulk updating status', error);
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters, page: newFilters.page ?? 1 },
    }));
    get().fetchTasks();
  },

  resetFilters: () => {
    set({ filters: defaultFilters });
    get().fetchTasks();
  },

  addComment: async (taskId, content) => {
    try {
      const response = await api.post(`/comments/tasks/${taskId}`, { content });
      if (get().selectedTask?.id === taskId) {
        set((state) => {
          if (!state.selectedTask) return state;
          return {
            selectedTask: {
              ...state.selectedTask,
              comments: [...state.selectedTask.comments, response.data.data],
            },
          };
        });
      }
    } catch (error) {
      console.error('Error adding comment', error);
      throw error;
    }
  },

  deleteComment: async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      if (get().selectedTask) {
        set((state) => {
          if (!state.selectedTask) return state;
          return {
            selectedTask: {
              ...state.selectedTask,
              comments: state.selectedTask.comments.filter((c) => c.id !== commentId),
            },
          };
        });
      }
    } catch (error) {
      console.error('Error deleting comment', error);
    }
  },
}));
