"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Layers, 
  Plus, 
  Mail, 
  Trash2, 
  UserPlus, 
  FolderKanban, 
  Users, 
  Shield, 
  Calendar,
  Loader2 
} from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { useProjectStore, Project } from "../../store/useProjectStore";
import { useToastStore } from "../../store/useToastStore";
import { Sidebar } from "../../components/Sidebar";
import { Header } from "../../components/Header";

export default function ProjectsPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { 
    projects, 
    activeProject, 
    loading, 
    fetchProjects, 
    createProject, 
    inviteMember, 
    deleteProject, 
    setActiveProject 
  } = useProjectStore();
  const { addToast } = useToastStore();

  const [newProjName, setNewProjName] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-955">
        <Loader2 className="w-8 h-8 text-indigo-650 animate-spin" />
      </div>
    );
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;

    setIsCreating(true);
    try {
      await createProject(newProjName, newProjDesc);
      setNewProjName("");
      setNewProjDesc("");
      addToast("Project Created", "New workspace project created successfully", "success");
    } catch (err: any) {
      addToast("Creation Failed", err.response?.data?.message || "Failed to create project", "error");
    } finally {
      setIsCreating(false);
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !inviteEmail.trim()) return;

    setIsInviting(true);
    try {
      const response = await inviteMember(activeProject._id, inviteEmail);
      setInviteEmail("");
      addToast("Invitation Processed", response.message || "Invited user to project", "success");
    } catch (err: any) {
      addToast("Invitation Failed", err.response?.data?.message || "Failed to invite user", "error");
    } finally {
      setIsInviting(false);
    }
  };

  const handleDeleteProject = async (projId: string) => {
    if (!confirm("Are you sure you want to delete this project? All tasks will be unlinked.")) return;

    try {
      await deleteProject(projId);
      addToast("Project Deleted", "Workspace project removed successfully", "success");
    } catch (err: any) {
      addToast("Deletion Failed", err.response?.data?.message || "Failed to delete project", "error");
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-955 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Projects & Teams</h1>
              <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Manage joint workspaces and team members</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Project List Column */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm flex items-center gap-2">
                  <FolderKanban className="w-4 h-4 text-indigo-550" /> Workspaces
                </h3>
                
                {loading && projects.length === 0 ? (
                  <div className="flex justify-center p-4">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                  </div>
                ) : projects.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No projects created yet.</p>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {projects.map((proj) => {
                      const isActive = activeProject?._id === proj._id;
                      return (
                        <div
                          key={proj._id}
                          onClick={() => setActiveProject(proj)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                            isActive
                              ? "bg-indigo-50/50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400"
                              : "bg-slate-50/50 border-slate-150 hover:border-slate-300 dark:bg-slate-950/25 dark:border-slate-850 dark:hover:border-slate-800"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-xs block truncate">{proj.name}</span>
                            <span className="text-[10px] text-slate-400 block truncate mt-0.5">{proj.description || "No description"}</span>
                          </div>
                          {proj.createdBy?.email === user.email && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProject(proj._id);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/25 transition-colors ml-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Create Project Form */}
              <form
                onSubmit={handleCreateProject}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4"
              >
                <h3 className="font-extrabold text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-550" /> New Project
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Project Name</label>
                    <input
                      type="text"
                      required
                      value={newProjName}
                      onChange={(e) => setNewProjName(e.target.value)}
                      placeholder="e.g. Mobile App Development"
                      className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold dark:bg-slate-950 dark:border-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Description (Optional)</label>
                    <textarea
                      value={newProjDesc}
                      onChange={(e) => setNewProjDesc(e.target.value)}
                      placeholder="Short summary of goals..."
                      rows={3}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold dark:bg-slate-955 dark:border-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="w-full h-10 bg-indigo-650 hover:bg-indigo-705 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
                  >
                    {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Create Project"}
                  </button>
                </div>
              </form>
            </div>

            {/* Active Project Details / Team Member Panel */}
            <div className="lg:col-span-2">
              {activeProject ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
                  <div className="border-b border-slate-100 dark:border-slate-850 pb-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                          Project Hub
                        </span>
                        <h2 className="text-xl font-extrabold mt-1">{activeProject.name}</h2>
                        <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">{activeProject.description || "No description provided."}</p>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-150 dark:border-slate-850 self-start">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Created {new Date(activeProject.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Team Grid */}
                  <div className="space-y-4">
                    <h3 className="font-extrabold text-sm flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-550" /> Team Members ({activeProject.members.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {activeProject.members.map((member) => (
                        <div
                          key={member.user.id}
                          className="flex items-center gap-3.5 p-3 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-950/10 relative overflow-hidden"
                        >
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-sm shadow-sm">
                            {member.user.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-xs block truncate">{member.user.name}</span>
                            <span className="text-[10px] text-slate-400 block truncate">{member.user.email}</span>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                            member.role === "OWNER" 
                              ? "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400" 
                              : "bg-slate-100 text-slate-600 dark:bg-slate-850 dark:text-slate-400"
                          }`}>
                            <Shield className="w-2.5 h-2.5" />
                            {member.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Invite Member Section */}
                  {activeProject.createdBy?.email === user.email && (
                    <div className="border-t border-slate-100 dark:border-slate-850 pt-5 space-y-4">
                      <h3 className="font-extrabold text-sm flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-indigo-550" /> Invite Team Member
                      </h3>
                      <form onSubmit={handleInviteMember} className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                          <input
                            type="email"
                            required
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            placeholder="Enter user email address"
                            className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold dark:bg-slate-950 dark:border-slate-850 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isInviting}
                          className="h-10 px-5 bg-indigo-650 hover:bg-indigo-705 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 shrink-0"
                        >
                          {isInviting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Send Invitation"}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-sm">
                  <Layers className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                  <h3 className="font-extrabold text-base text-slate-700 dark:text-slate-300">No Workspace Selected</h3>
                  <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto">
                    Select an existing project from the left workspace list, or create a new one to start inviting your team members.
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
