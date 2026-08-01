import { create } from "zustand";
import { api } from "../lib/axios";

export interface ProjectMember {
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  role: "OWNER" | "MEMBER";
}

export interface Project {
  _id: string;
  name: string;
  description?: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  members: ProjectMember[];
  createdAt: string;
  updatedAt: string;
}

interface ProjectState {
  projects: Project[];
  activeProject: Project | null;
  loading: boolean;
  
  fetchProjects: () => Promise<void>;
  fetchProjectById: (id: string) => Promise<Project>;
  createProject: (name: string, description?: string) => Promise<Project>;
  inviteMember: (projectId: string, email: string, role?: "OWNER" | "MEMBER") => Promise<any>;
  deleteProject: (id: string) => Promise<void>;
  setActiveProject: (project: Project | null) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  activeProject: null,
  loading: false,

  fetchProjects: async () => {
    set({ loading: true });
    try {
      const response = await api.get("/projects");
      set({ projects: response.data.data });
      // Set active project if not set
      if (!get().activeProject && response.data.data.length > 0) {
        set({ activeProject: response.data.data[0] });
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      set({ loading: false });
    }
  },

  fetchProjectById: async (id: string) => {
    set({ loading: true });
    try {
      const response = await api.get(`/projects/${id}`);
      return response.data.data;
    } catch (error) {
      console.error("Error fetching project:", error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  createProject: async (name: string, description?: string) => {
    try {
      const response = await api.post("/projects", { name, description });
      const newProject = response.data.data;
      set((state) => ({
        projects: [...state.projects, newProject],
        activeProject: state.activeProject ? state.activeProject : newProject,
      }));
      return newProject;
    } catch (error) {
      console.error("Error creating project:", error);
      throw error;
    }
  },

  inviteMember: async (projectId: string, email: string, role: "OWNER" | "MEMBER" = "MEMBER") => {
    try {
      const response = await api.post(`/projects/${projectId}/members`, { email, role });
      // Refresh project lists
      get().fetchProjects();
      return response.data;
    } catch (error) {
      console.error("Error inviting project member:", error);
      throw error;
    }
  },

  deleteProject: async (id: string) => {
    try {
      await api.delete(`/projects/${id}`);
      set((state) => {
        const remaining = state.projects.filter((p) => p._id !== id);
        return {
          projects: remaining,
          activeProject: state.activeProject?._id === id ? (remaining[0] || null) : state.activeProject,
        };
      });
    } catch (error) {
      console.error("Error deleting project:", error);
      throw error;
    }
  },

  setActiveProject: (project: Project | null) => {
    set({ activeProject: project });
  },
}));
