/**
 * MindfulAI Flow - Manager Tasks Management (4._pm_tasks)
 */

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, X } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { taskService, type TaskView } from '@/services/task.service';
import { projectService, type ProjectView } from '@/services/project.service';
import { authService } from '@/services/auth.service';
import { useAuth } from '@/contexts/AuthContext';
import type { Task, User } from '@/types';

function mapTaskStatus(status: string, isOverdue?: boolean): string {
  if (isOverdue) return 'Overdue';
  switch (status) {
    case 'in_progress':
      return 'In Progress';
    case 'done':
      return 'Completed';
    case 'review':
      return 'Active';
    default:
      return 'Pending';
  }
}

function getPriorityStyle(priority: string): string {
  switch (priority) {
    case 'urgent':
      return 'bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30';
    case 'high':
      return 'bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30';
    case 'medium':
      return 'bg-[#38BDF8]/15 text-[#7DD3FC] border border-[#38BDF8]/30';
    default:
      return 'bg-[#292331] text-[#B6ACBE] border border-[#3B3447]';
  }
}

export function ManagerTasks() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [profiles, setProfiles] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(
    searchParams.get('status') ?? 'all'
  );
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  useEffect(() => {
    const paramStatus = searchParams.get('status') ?? 'all';
    setStatusFilter(paramStatus);
  }, [searchParams]);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [dueDate, setDueDate] = useState('');
  const [creating, setCreating] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [taskList, projectList, profileList] = await Promise.all([
        taskService.list(),
        projectService.list(),
        authService.listProfiles(),
      ]);
      setTasks(taskList);
      setProjects(projectList);
      setProfiles(profileList);
      if (projectList.length > 0 && !projectId) {
        setProjectId(projectList[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectId || !user) return;
    try {
      setCreating(true);
      await taskService.create({
        projectId,
        title,
        priority,
        assigneeId: assigneeId || undefined,
        reporterId: user.id,
        dueDate: dueDate || undefined,
      });
      setTitle('');
      setDueDate('');
      setShowCreate(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task.');
    } finally {
      setCreating(false);
    }
  };

  const filtered = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.projectName.toLowerCase().includes(search.toLowerCase()) ||
      t.assigneeName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'overdue'
          ? t.isOverdue
          : statusFilter === 'in_progress'
            ? t.status === 'in_progress' && !t.isOverdue
            : t.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
            Tasks Management
          </h1>
          <p className="text-[14px] text-[#B6ACBE] mt-1">
            Track, assign, and prioritize tasks across all projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-medium hover:bg-[#D8B4CE] transition-colors self-start sm:self-auto"
        >
          {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showCreate ? 'Cancel' : 'New Task'}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5 space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">Create Task</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Task Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Implement SAML callback"
                className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Project *
              </label>
              <select
                required
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              >
                <option value="">Unassigned</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Task['priority'])}
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating || projects.length === 0}
              className="px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-medium hover:bg-[#D8B4CE] disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Save Task'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#B6ACBE] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks, projects, or assignees..."
            className="w-full pl-9 pr-4 py-2 rounded-[10px] bg-[#1D1925] border border-[#292331] text-[14px] text-[#F5F1F7] placeholder-[#B6ACBE] focus:outline-none focus:border-[#C9A2D0]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-[10px] bg-[#1D1925] border border-[#292331] text-[13px] font-medium text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value;
              setStatusFilter(val);
              if (val === 'all') {
                setSearchParams({});
              } else {
                setSearchParams({ status: val });
              }
            }}
            className="px-3 py-2 rounded-[10px] bg-[#1D1925] border border-[#292331] text-[13px] font-medium text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
          >
            <option value="all">All Statuses</option>
            <option value="overdue">Overdue</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">In Review</option>
            <option value="done">Completed</option>
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      {loading ? (
        <div className="text-[14px] text-[#B6ACBE] py-8">Loading tasks...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#1D1925] rounded-[16px] p-8 text-center text-[14px] text-[#B6ACBE]">
          No tasks found.
        </div>
      ) : (
        <div className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#292331] text-[12px] font-medium text-[#B6ACBE] uppercase tracking-wider">
                  <th className="py-3.5 px-5">Task</th>
                  <th className="py-3.5 px-5">Project</th>
                  <th className="py-3.5 px-5">Assignee</th>
                  <th className="py-3.5 px-5">Priority</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292331] text-[14px]">
                {filtered.map((task) => (
                  <tr key={task.id} className="hover:bg-[#17141D] transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#F5F1F7]">
                      <Link to={`/manager/tasks/${task.id}`} className="hover:underline">
                        {task.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 text-[#B6ACBE]">{task.projectName}</td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-[#241F2C] text-[#E5C6DC] text-[11px] font-semibold inline-flex items-center justify-center">
                          {task.assigneeInitials}
                        </span>
                        <span className="text-[#F5F1F7] text-[13px]">{task.assigneeName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium capitalize ${getPriorityStyle(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <StatusBadge status={mapTaskStatus(task.status, task.isOverdue)} />
                    </td>
                    <td className="py-3.5 px-5 text-[13px] text-[#B6ACBE]">
                      {task.dueDate ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
