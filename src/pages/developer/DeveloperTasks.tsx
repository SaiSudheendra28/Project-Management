/**
 * MindfulAI Flow - Developer My Tasks (9._dev_my_tasks)
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

export function DeveloperTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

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
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#0D0E10]">
          My Tasks
        </h1>
        <p className="text-[14px] text-[#55585E] mt-1">
          Tasks assigned to {user?.name ?? 'you'}.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#FFEDEA] text-[#690005] text-[14px]">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#686B72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search my tasks..."
            className="w-full pl-9 pr-4 py-2 rounded-[10px] bg-[#FFFFFF]/80 border border-[#E2E4E8] text-[14px] text-[#0D0E10] placeholder-[#686B72] focus:outline-none focus:border-[#0D0E10]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-[10px] bg-[#FFFFFF]/80 border border-[#E2E4E8] text-[13px] font-medium text-[#0D0E10] focus:outline-none focus:border-[#0D0E10]"
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="review">In Review</option>
          <option value="done">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="text-[14px] text-[#55585E] py-8">Loading tasks...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#FFFFFF]/80 rounded-[16px] p-8 text-center text-[14px] text-[#55585E]">
          No tasks found.
        </div>
      ) : (
        <div className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E4E8] text-[12px] font-medium text-[#686B72] uppercase tracking-wider">
                  <th className="py-3.5 px-5">Task</th>
                  <th className="py-3.5 px-5">Project</th>
                  <th className="py-3.5 px-5">Priority</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E4E8] text-[14px]">
                {filtered.map((task) => (
                  <tr key={task.id} className="hover:bg-[#F5F6F8] transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#0D0E10]">
                      <Link to={`/developer/tasks/${task.id}`} className="hover:underline">
                        {task.title}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 text-[#55585E]">{task.projectName}</td>
                    <td className="py-3.5 px-5 capitalize text-[13px] text-[#55585E]">
                      {task.priority}
                    </td>
                    <td className="py-3.5 px-5">
                      <StatusBadge status={mapTaskStatus(task.status, task.isOverdue)} />
                    </td>
                    <td className="py-3.5 px-5 text-[13px] text-[#686B72]">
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
