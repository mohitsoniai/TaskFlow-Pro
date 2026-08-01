'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Search, Grid, List, Check, Trash2, Copy, Edit3, Eye, RotateCcw,
  ChevronLeft, ChevronRight, X, Loader2, AlertCircle, Calendar, Tag, AlertOctagon,
  MoreVertical, CheckSquare, Square, Filter, Columns, Table
} from 'lucide-react';
import { useAuthStore, User } from '../../store/useAuthStore';
import { useTaskStore, Task } from '../../store/useTaskStore';
import { useToastStore } from '../../store/useToastStore';
import { Sidebar } from '../../components/Sidebar';
import { Header } from '../../components/Header';
import { api } from '../../lib/axios';

export default function TasksPage() {
  const router = useRouter();
  const { isAuthenticated, user: currentUser } = useAuthStore();
  const { 
    tasks, total, page, totalPages, loading, filters,
    fetchTasks, createTask, updateTask, deleteTask, duplicateTask, restoreTask,
    bulkDelete, bulkUpdateStatus, setFilters, resetFilters
  } = useTaskStore();
  const { addToast } = useToastStore();

  // Page local states
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'kanban' | 'table' | 'calendar'>('kanban');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  
  // Calendar month-year navigation states
  const [calendarDate, setCalendarDate] = useState(new Date());
  const currentMonth = calendarDate.getMonth();
  const currentYear = calendarDate.getFullYear();

  const handlePrevMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  // Users list state (for assignment dropdown)
  const [users, setUsers] = useState<User[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  
  // Form input states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('TODO');
  const [priority, setPriority] = useState('MEDIUM');
  const [category, setCategory] = useState('OTHERS');
  const [dueDate, setDueDate] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Fetch tasks and users list
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchTasks();
      fetchUsers();
    }
  }, [isAuthenticated, router]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenCreateModal = () => {
    setTitle('');
    setDescription('');
    setStatus('TODO');
    setPriority('MEDIUM');
    setCategory('OTHERS');
    setDueDate('');
    setAssignedUserId('');
    setShowCreateModal(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setStatus(task.status);
    setPriority(task.priority);
    setCategory(task.category);
    setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().substring(0, 16) : '');
    setAssignedUserId(task.assignedUserId || '');
    setShowEditModal(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      addToast('Input Error', 'Please fill in title and description', 'warning');
      return;
    }
    setSubmitLoading(true);
    try {
      await createTask({
        title,
        description,
        status: status as any,
        priority: priority as any,
        category: category as any,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        assignedUserId: assignedUserId || undefined,
      });
      addToast('Task Created', 'Successfully created new task board item', 'success');
      setShowCreateModal(false);
    } catch (err: any) {
      addToast('Create Failed', err.response?.data?.message || 'Server error', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    if (!title.trim() || !description.trim()) {
      addToast('Input Error', 'Please fill in title and description', 'warning');
      return;
    }
    setSubmitLoading(true);
    try {
      await updateTask(editingTask.id, {
        title,
        description,
        status: status as any,
        priority: priority as any,
        category: category as any,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        assignedUserId: assignedUserId || null,
      });
      addToast('Task Updated', 'Successfully updated task parameters', 'success');
      setShowEditModal(false);
      setEditingTask(null);
    } catch (err: any) {
      addToast('Update Failed', err.response?.data?.message || 'Server error', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleSingleDelete = async (id: string, name: string) => {
    if (confirm(`Soft-delete task "${name}"?`)) {
      await deleteTask(id);
      addToast('Task Deleted', `Successfully moved task "${name}" to trash`, 'success');
    }
  };

  const handleSingleRestore = async (id: string, name: string) => {
    await restoreTask(id);
    addToast('Task Restored', `Successfully restored task "${name}" to boards`, 'success');
  };

  const handleDuplicate = async (id: string, name: string) => {
    await duplicateTask(id);
    addToast('Task Copied', `Successfully duplicated task "${name}"`, 'success');
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    if (!taskId) return;
    try {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      if (task.status === targetStatus) return;
      
      await updateTask(taskId, { status: targetStatus as any });
      addToast("Status Updated", `Moved task to ${targetStatus}`, "success");
    } catch (err: any) {
      addToast("Update Failed", err.response?.data?.message || "Failed to update status", "error");
    }
  };

  // Bulk actions
  const handleToggleSelectTask = (id: string) => {
    setSelectedTaskIds((prev) => 
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedTaskIds.length === tasks.length) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(tasks.map((t) => t.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTaskIds.length === 0) return;
    if (confirm(`Are you sure you want to delete the selected ${selectedTaskIds.length} tasks?`)) {
      await bulkDelete(selectedTaskIds);
      addToast('Bulk Delete Completed', `Soft-deleted ${selectedTaskIds.length} tasks`, 'success');
      setSelectedTaskIds([]);
    }
  };

  const handleBulkComplete = async () => {
    if (selectedTaskIds.length === 0) return;
    await bulkUpdateStatus(selectedTaskIds, 'COMPLETED');
    addToast('Bulk Completed', `Marked ${selectedTaskIds.length} tasks as Completed`, 'success');
    setSelectedTaskIds([]);
  };

  // Status and Priority badges helpers
  const getPriorityBadgeClass = (p: Task['priority']) => {
    switch (p) {
      case 'LOW': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-350 border-slate-200/50';
      case 'MEDIUM': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-350 border-blue-200/50';
      case 'HIGH': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-350 border-amber-200/50';
      case 'CRITICAL': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-350 border-rose-200/50 animate-pulse';
    }
  };

  const getStatusColorClass = (s: Task['status']) => {
    switch (s) {
      case 'TODO': return 'bg-indigo-50 text-indigo-750 dark:bg-indigo-950/30 dark:text-indigo-400';
      case 'IN_PROGRESS': return 'bg-sky-50 text-sky-750 dark:bg-sky-950/30 dark:text-sky-400';
      case 'COMPLETED': return 'bg-emerald-50 text-emerald-750 dark:bg-emerald-950/30 dark:text-emerald-450';
      case 'CANCELLED': return 'bg-rose-50 text-rose-750 dark:bg-rose-950/30 dark:text-rose-455';
    }
  };

  const todoTasks = tasks.filter((t) => t.status === 'TODO');
  const inProgressTasks = tasks.filter((t) => t.status === 'IN_PROGRESS');
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETED');
  const cancelledTasks = tasks.filter((t) => t.status === 'CANCELLED');

  const kanbanColumns = [
    { title: 'To Do', status: 'TODO', tasks: todoTasks, badgeColor: 'bg-indigo-500', textColor: 'text-indigo-600 dark:text-indigo-400', cardBorderColor: 'border-indigo-100 dark:border-indigo-900/30' },
    { title: 'In Progress', status: 'IN_PROGRESS', tasks: inProgressTasks, badgeColor: 'bg-sky-500', textColor: 'text-sky-600 dark:text-sky-400', cardBorderColor: 'border-sky-100 dark:border-sky-900/30' },
    { title: 'Completed', status: 'COMPLETED', tasks: completedTasks, badgeColor: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400', cardBorderColor: 'border-emerald-100 dark:border-emerald-900/30' },
    { title: 'Cancelled', status: 'CANCELLED', tasks: cancelledTasks, badgeColor: 'bg-rose-500', textColor: 'text-rose-600 dark:text-rose-400', cardBorderColor: 'border-rose-100 dark:border-rose-900/30' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-screen">
        <Header />

        {/* Action Panel */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          
          {/* Headline */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Board Tasks</h1>
              <p className="text-xs text-slate-450 dark:text-slate-400 mt-1">Manage, filter, and track sprints execution</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 flex items-center gap-0.5">
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'kanban' ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  title="Kanban Board"
                >
                  <Columns className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  title="Grid View"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'table' ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  title="Table View"
                >
                  <Table className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'calendar' ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  title="Calendar View"
                >
                  <Calendar className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleOpenCreateModal}
                className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all hover:translate-y-[-1px]"
              >
                <Plus className="w-4 h-4" /> Create Task
              </button>
            </div>
          </div>

          {/* Filters card */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
              
              {/* Search bar */}
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ search: e.target.value })}
                  placeholder="Search task title, description..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              {/* Status Selector */}
              <select
                value={filters.status}
                onChange={(e) => setFilters({ status: e.target.value })}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer w-full sm:w-40"
              >
                <option value="">All Statuses</option>
                <option value="TODO">Todo</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              {/* Priority Selector */}
              <select
                value={filters.priority}
                onChange={(e) => setFilters({ priority: e.target.value })}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer w-full sm:w-40"
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>

              {/* Category Selector */}
              <select
                value={filters.category}
                onChange={(e) => setFilters({ category: e.target.value })}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer w-full sm:w-40"
              >
                <option value="">All Categories</option>
                <option value="OFFICE">Office</option>
                <option value="STUDY">Study</option>
                <option value="PERSONAL">Personal</option>
                <option value="SHOPPING">Shopping</option>
                <option value="FITNESS">Fitness</option>
                <option value="OTHERS">Others</option>
              </select>

            </div>

            <div className="flex items-center justify-between flex-wrap gap-4 pt-1.5">
              
              {/* Soft Delete Switch */}
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-slate-500 dark:text-slate-400">
                <input
                  type="checkbox"
                  checked={filters.includeDeleted}
                  onChange={(e) => setFilters({ includeDeleted: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                />
                Show Deleted Tasks (Soft-Trash)
              </label>

              {/* Sorting and Reset */}
              <div className="flex items-center gap-3">
                <select
                  value={`${filters.sortBy}-${filters.sortOrder}`}
                  onChange={(e) => {
                    const [by, order] = e.target.value.split('-');
                    setFilters({ sortBy: by, sortOrder: order as any });
                  }}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="createdAt-desc">Newest First</option>
                  <option value="createdAt-asc">Oldest First</option>
                  <option value="dueDate-asc">Deadline (Expiring First)</option>
                  <option value="dueDate-desc">Deadline (Expiring Last)</option>
                  <option value="title-asc">Title A-Z</option>
                </select>

                <button
                  onClick={resetFilters}
                  className="h-9 px-3 text-[11px] font-bold border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear Filters
                </button>
              </div>

            </div>

          </div>

          {/* Bulk Action Sliding Ribbon */}
          <AnimatePresence>
            {selectedTaskIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 30 }}
                className="p-4 rounded-xl bg-indigo-900 text-white flex items-center justify-between gap-4 shadow-lg sticky bottom-6 z-20"
              >
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <CheckSquare className="w-5 h-5" />
                  <span>{selectedTaskIds.length} tasks selected for bulk editing</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleBulkComplete}
                    className="h-9 px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg border border-white/20 transition-colors flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Bulk Complete
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    className="h-9 px-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" /> Bulk Delete
                  </button>
                  <button
                    onClick={() => setSelectedTaskIds([])}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Tasks List/Grid */}
          {loading ? (
            <div className="py-24 text-center">
              <Loader2 className="w-10 h-10 animate-spin text-indigo-550 mx-auto" />
              <p className="text-xs text-slate-400 mt-2">Loading task lists...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="py-20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center p-8 bg-white/25 dark:bg-slate-900/10">
              <AlertCircle className="w-12 h-12 text-slate-350 dark:text-slate-600 mx-auto" />
              <h3 className="mt-4 font-bold text-base">No tasks found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No active tasks match your search options. Try clearing filters or create a new task above.
              </p>
            </div>
          ) : viewMode === 'kanban' ? (
            
            /* Kanban Board Layout */
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start overflow-x-auto pb-4 select-none min-w-[800px] md:min-w-0">
              {kanbanColumns.map((col) => (
                <div
                  key={col.status}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDrop(e, col.status)}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 p-4 flex flex-col min-h-[500px]"
                >
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-200 dark:border-slate-850">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-350 flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${col.badgeColor}`} />
                      {col.title} ({col.tasks.length})
                    </span>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[calc(100vh-320px)] pr-1">
                    {col.tasks.length === 0 ? (
                      <div className="h-28 border border-dashed border-slate-250 dark:border-slate-850 rounded-xl flex items-center justify-center p-4 text-center text-[10px] text-slate-400">
                        Drag tasks here
                      </div>
                    ) : (
                      col.tasks.map((task) => (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData("taskId", task.id)}
                          className={`p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow transition-all cursor-grab active:cursor-grabbing group relative ${task.isDeleted ? 'border-dashed border-rose-350 bg-rose-50/5' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={`text-xs font-bold truncate pr-2 ${task.status === 'COMPLETED' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                              {task.title}
                            </h4>
                            <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded border uppercase shrink-0 ${getPriorityBadgeClass(task.priority)}`}>
                              {task.priority}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-450 mt-1.5 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>

                          <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <div className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center font-bold text-[9px] text-indigo-650 shrink-0">
                                {task.assignedUser ? task.assignedUser.name.charAt(0) : '?'}
                              </div>
                              <span className="text-[9px] text-slate-400 truncate font-semibold">
                                {task.assignedUser ? task.assignedUser.name : 'Unassigned'}
                              </span>
                            </div>

                            <div className="flex items-center gap-0.5 shrink-0">
                              <Link
                                href={`/tasks/${task.id}`}
                                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </Link>
                              {!task.isDeleted && (
                                <button
                                  onClick={() => handleOpenEditModal(task)}
                                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                  title="Edit"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === 'grid' ? (
            
            /* Grid Layout */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  className={`p-6 rounded-2xl border bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all ${task.isDeleted ? 'border-dashed border-rose-350 bg-rose-50/10' : 'border-slate-200 dark:border-slate-800'}`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {/* Checkbox selector */}
                        <button
                          onClick={() => handleToggleSelectTask(task.id)}
                          className="text-slate-400 hover:text-indigo-650 transition-colors"
                        >
                          {selectedTaskIds.includes(task.id) ? (
                            <CheckSquare className="w-4.5 h-4.5 text-indigo-600" />
                          ) : (
                            <Square className="w-4.5 h-4.5" />
                          )}
                        </button>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${getPriorityBadgeClass(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusColorClass(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className={`mt-4 font-extrabold text-base tracking-tight truncate ${task.status === 'COMPLETED' ? 'line-through text-slate-450 dark:text-slate-500' : ''}`}>
                      {task.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-550 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>

                    {/* Details: category, due date */}
                    <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold text-slate-500">
                      <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 flex items-center gap-1.5">
                        <Tag className="w-3 h-3" /> {task.category.charAt(0) + task.category.slice(1).toLowerCase()}
                      </span>
                      {task.dueDate && (
                        <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" /> {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions / Assignee */}
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center font-bold text-[10px] text-indigo-650 flex-shrink-0">
                        {task.assignedUser ? task.assignedUser.name.charAt(0) : '?'}
                      </div>
                      <span className="text-[10px] text-slate-450 truncate font-semibold">
                        {task.assignedUser ? task.assignedUser.name : 'Unassigned'}
                      </span>
                    </div>

                    {/* Quick controls */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      
                      {!task.isDeleted ? (
                        <>
                          <button
                            onClick={() => handleOpenEditModal(task)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(task.id, task.title)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                            title="Duplicate"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleSingleDelete(task.id, task.title)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Move to trash"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleSingleRestore(task.id, task.title)}
                          className="p-1.5 text-indigo-500 hover:text-indigo-750 transition-colors"
                          title="Restore task"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                </motion.div>
              ))}
            </div>
          ) : viewMode === 'list' ? (
            
            /* List Layout - Modern Horizontal Rows */
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 bg-white dark:bg-slate-900 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition-all ${
                    task.isDeleted 
                      ? 'border-dashed border-rose-350 bg-rose-50/5' 
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3.5 w-full sm:w-auto">
                    <button
                      onClick={() => handleToggleSelectTask(task.id)}
                      className="text-slate-400 hover:text-indigo-650 transition-colors cursor-pointer shrink-0"
                    >
                      {selectedTaskIds.includes(task.id) ? (
                        <CheckSquare className="w-5 h-5 text-indigo-600" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={`text-sm font-bold truncate ${task.status === 'COMPLETED' ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                          {task.title}
                        </h4>
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded border uppercase tracking-wider shrink-0 ${getPriorityBadgeClass(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 line-clamp-1 leading-relaxed">
                        {task.description || "No description"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-wrap justify-between w-full sm:w-auto text-[10px] font-semibold text-slate-550 dark:text-slate-400">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusColorClass(task.status)}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    
                    <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 flex items-center gap-1.5 uppercase tracking-wider text-[9px] font-bold">
                      <Tag className="w-3 h-3 text-indigo-500" /> {task.category}
                    </span>

                    {task.dueDate && (
                      <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-rose-500" /> 
                        {new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <div className="w-5.5 h-5.5 rounded-xl bg-indigo-55/60 dark:bg-indigo-950 flex items-center justify-center font-bold text-[9px] text-indigo-650 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-850 shrink-0">
                        {task.assignedUser ? task.assignedUser.name.charAt(0) : '?'}
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold truncate max-w-[80px]">
                        {task.assignedUser ? task.assignedUser.name : 'Unassigned'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 border-l border-slate-150 dark:border-slate-800 pl-3.5 shrink-0 ml-auto sm:ml-0">
                      <Link
                        href={`/tasks/${task.id}`}
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                        title="Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      
                      {!task.isDeleted ? (
                        <>
                          <button
                            onClick={() => handleOpenEditModal(task)}
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDuplicate(task.id, task.title)}
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title="Duplicate"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleSingleDelete(task.id, task.title)}
                            className="p-1 text-slate-450 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Move to trash"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleSingleRestore(task.id, task.title)}
                          className="p-1 text-indigo-500 hover:text-indigo-750 transition-colors cursor-pointer"
                          title="Restore task"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === 'table' ? (
            
            /* Table Layout */
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden text-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-250/60 dark:border-slate-800/60 font-bold text-slate-500 uppercase tracking-wider">
                      <th className="p-4 w-12 text-center">
                        <button onClick={handleToggleSelectAll} className="text-slate-450 cursor-pointer">
                          {selectedTaskIds.length === tasks.length ? (
                            <CheckSquare className="w-4.5 h-4.5 text-indigo-600" />
                          ) : (
                            <Square className="w-4.5 h-4.5" />
                          )}
                        </button>
                      </th>
                      <th className="p-4">Task Details</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Priority</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Deadline</th>
                      <th className="p-4">Assignee</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {tasks.map((task) => (
                      <tr key={task.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors ${task.isDeleted ? 'bg-rose-50/5 border-dashed border-rose-350' : ''}`}>
                        <td className="p-4 text-center">
                          <button 
                            onClick={() => handleToggleSelectTask(task.id)}
                            className="text-slate-400 hover:text-indigo-650 transition-colors cursor-pointer"
                          >
                            {selectedTaskIds.includes(task.id) ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                        <td className="p-4">
                          <h4 className={`font-bold text-sm text-slate-800 dark:text-slate-205 truncate max-w-xs ${task.status === 'COMPLETED' ? 'line-through text-slate-400' : ''}`}>
                            {task.title}
                          </h4>
                          <p className="text-slate-400 line-clamp-1 mt-0.5 max-w-xs">{task.description}</p>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusColorClass(task.status)}`}>
                            {task.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPriorityBadgeClass(task.priority)}`}>
                            {task.priority}
                          </span>
                        </td>
                        <td className="p-4 uppercase font-semibold tracking-wider text-[10px] text-slate-500">
                          {task.category}
                        </td>
                        <td className="p-4 text-slate-650 dark:text-slate-400 font-semibold">
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'No Date'}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center font-bold text-[9px] text-indigo-600 flex-shrink-0">
                              {task.assignedUser ? task.assignedUser.name.charAt(0) : '?'}
                            </div>
                            <span className="text-[10px] text-slate-550 font-semibold truncate max-w-[80px]">
                              {task.assignedUser ? task.assignedUser.name : 'Unassigned'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Link 
                              href={`/tasks/${task.id}`}
                              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                              title="Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {!task.isDeleted ? (
                              <>
                                <button 
                                  onClick={() => handleOpenEditModal(task)}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDuplicate(task.id, task.title)}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                  title="Duplicate"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleSingleDelete(task.id, task.title)}
                                  className="p-1.5 text-slate-400 hover:text-rose-650 transition-colors cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <button 
                                onClick={() => handleSingleRestore(task.id, task.title)}
                                  className="p-1.5 text-indigo-500 hover:text-indigo-750 transition-colors cursor-pointer"
                                title="Restore"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            
            /* Calendar Month View Layout */
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                  {monthNames[currentMonth]} {currentYear}
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrevMonth}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer text-slate-550 dark:text-slate-400"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNextMonth}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer text-slate-550 dark:text-slate-400"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {daysOfWeek.map((day) => (
                  <div key={day} className="py-1">{day}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {(() => {
                  const cells = [];
                  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
                  const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
                  
                  // Empty blocks for first week
                  for (let i = 0; i < firstDayIndex; i++) {
                    cells.push(<div key={`empty-${i}`} className="min-h-[100px] border border-transparent" />);
                  }

                  // Day cells
                  for (let d = 1; d <= totalDays; d++) {
                    const isCellToday = new Date().getDate() === d && new Date().getMonth() === currentMonth && new Date().getFullYear() === currentYear;
                    const dayTasks = tasks.filter((task) => {
                      if (!task.dueDate) return false;
                      const date = new Date(task.dueDate);
                      return date.getDate() === d && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
                    });

                    cells.push(
                      <div 
                        key={`day-${d}`} 
                        onClick={() => {
                          const monthStr = String(currentMonth + 1).padStart(2, '0');
                          const dayStr = String(d).padStart(2, '0');
                          setDueDate(`${currentYear}-${monthStr}-${dayStr}T12:00`);
                          handleOpenCreateModal();
                        }}
                        className={`min-h-[105px] bg-slate-50/50 hover:bg-slate-100/60 dark:bg-slate-950/20 dark:hover:bg-slate-950/40 border border-slate-200 dark:border-slate-850 rounded-xl p-2 flex flex-col justify-between cursor-pointer transition-all hover:scale-[1.01] hover:shadow-sm ${
                          isCellToday ? 'ring-2 ring-indigo-500 bg-indigo-50/10 dark:bg-indigo-950/25' : ''
                        }`}
                      >
                        <span className={`text-[10px] font-extrabold ${isCellToday ? 'text-indigo-650 dark:text-indigo-400' : 'text-slate-400'} self-end`}>
                          {d}
                        </span>
                        <div className="flex-1 overflow-y-auto space-y-1 mt-1.5 max-h-[70px] pr-0.5 scrollbar-none">
                          {dayTasks.map((task) => (
                            <div
                              key={task.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/tasks/${task.id}`);
                              }}
                              className={`px-1 py-0.5 rounded text-[8px] font-bold truncate tracking-wider uppercase select-none cursor-pointer border ${
                                task.status === 'COMPLETED'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
                                  : task.priority === 'CRITICAL'
                                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-455 border-rose-100 dark:border-rose-900/30 animate-pulse'
                                  : 'bg-indigo-55/65 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30'
                              }`}
                            >
                              {task.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return cells;
                })()}
              </div>
            </div>
          )}

          {/* Pagination bar */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4 text-xs font-bold text-slate-600">
              <button
                onClick={() => setFilters({ page: page - 1 })}
                disabled={page <= 1}
                className="p-2 border border-slate-250 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                onClick={() => setFilters({ page: page + 1 })}
                disabled={page >= totalPages}
                className="p-2 border border-slate-250 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Developer credit footer */}
          <footer className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <span className="font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wider">
              Developed by MOHIT SWARNKAR
            </span>
            <span className="text-[10px]">
              &copy; {new Date().getFullYear()} MOHIT SWARNKAR. All rights reserved.
            </span>
          </footer>

        </main>
      </div>

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden relative"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-extrabold tracking-tight">Create Task</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  placeholder="Design UI dashboard mocks"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs h-20 resize-none"
                  placeholder="Include responsive states and dark mode options"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="OFFICE">Office</option>
                    <option value="STUDY">Study</option>
                    <option value="PERSONAL">Personal</option>
                    <option value="SHOPPING">Shopping</option>
                    <option value="FITNESS">Fitness</option>
                    <option value="OTHERS">Others</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Deadline</label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Assignee</label>
                  <select
                    value={assignedUserId}
                    onChange={(e) => setAssignedUserId(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full h-11 rounded-lg bg-indigo-650 hover:bg-indigo-705 text-white font-medium text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-colors mt-6"
              >
                {submitLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : 'Confirm Creation'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {showEditModal && editingTask && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden relative"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-extrabold tracking-tight">Edit Task Details</h3>
              <button onClick={() => { setShowEditModal(false); setEditingTask(null); }} className="text-slate-400 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  placeholder="Task title"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs h-20 resize-none"
                  placeholder="Task description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="TODO">Todo</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                  >
                    <option value="OFFICE">Office</option>
                    <option value="STUDY">Study</option>
                    <option value="PERSONAL">Personal</option>
                    <option value="SHOPPING">Shopping</option>
                    <option value="FITNESS">Fitness</option>
                    <option value="OTHERS">Others</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-500 uppercase tracking-wider">Deadline</label>
                  <input
                    type="datetime-local"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase tracking-wider">Assignee</label>
                <select
                  value={assignedUserId}
                  onChange={(e) => setAssignedUserId(e.target.value)}
                  className="w-full h-10 px-3.5 border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-950 rounded-lg focus:outline-none cursor-pointer"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full h-11 rounded-lg bg-indigo-650 hover:bg-indigo-705 text-white font-medium text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-colors mt-6"
              >
                {submitLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : 'Confirm Edits'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
