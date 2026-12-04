/**
 * MindfulAI Flow - Developer My Tasks (9._dev_my_tasks)
 */

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { taskService, type TaskView } from '@/services/task.service';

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

export function DeveloperTasks() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(
    searchParams.get('status') ?? 'all'
  );
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  useEffect(() => {
    setStatusFilter(searchParams.get('status') ?? 'all');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);
        const data = await taskService.list({ assigneeId: user.id });
        if (!active) return;
        setTasks(data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load tasks.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const filtered = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.projectName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'in_progress'
          ? t.status === 'in_progress' && !t.isOverdue
          : t.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
          My Tasks
        </h1>
        <p className="text-[14px] text-[#B6ACBE] mt-1">
          Tasks assigned to {user?.name ?? 'you'}.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#B6ACBE] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search my tasks..."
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
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">In Review</option>
            <option value="done">Completed</option>
          </select>
        </div>
      </div>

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
                  <th className="py-3.5 px-5">Priority</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292331] text-[14px]">
                {filtered.map((task) => (
                  <tr key={task.id} className="hover:bg-[#17141D] transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#F5F1F7]">
                      <Link to={`/developer/tasks/${task.id}`} className="hover:underline">
                        {task.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 text-[#B6ACBE]">{task.projectName}</td>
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
