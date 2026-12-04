/**
 * MindfulAI Flow - Developer Dashboard (8._dev_dashboard)
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Clock, CheckCircle2, FolderKanban, ArrowRight } from 'lucide-react';
import { StatCard } from '@/components/workspace/StatCard';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { projectService, type ProjectView } from '@/services/project.service';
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

export function DeveloperDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);
        const [myTasks, myProjects] = await Promise.all([
          taskService.list({ assigneeId: user.id }),
          projectService.listForDeveloper(user.id),
        ]);
        if (!active) return;
        setTasks(myTasks);
        setProjects(myProjects);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const inProgress = tasks.filter((t) => t.status === 'in_progress' && !t.isOverdue);
  const completed = tasks.filter((t) => t.status === 'done');
  const completionPct =
    tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0;

  if (loading) {
    return <div className="text-[14px] text-[#B6ACBE] py-8">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
          Welcome back, {user?.name?.split(' ')[0] ?? 'Developer'}
        </h1>
        <p className="text-[14px] text-[#B6ACBE] mt-1">
          Here is your personal workload and active project summary.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link to="/developer/tasks" className="block hover:opacity-90 transition-opacity">
          <StatCard
            label="Assigned Tasks"
            value={tasks.length}
            subtitle="Click to view all"
            icon={CheckSquare}
          />
        </Link>
        <Link
          to="/developer/tasks?status=in_progress"
          className="block hover:opacity-90 transition-opacity"
        >
          <StatCard
            label="In Progress"
            value={inProgress.length}
            subtitle="Click to view"
            icon={Clock}
          />
        </Link>
        <Link
          to="/developer/tasks?status=done"
          className="block hover:opacity-90 transition-opacity"
        >
          <StatCard
            label="Completed"
            value={completed.length}
            subtitle={`${completionPct}% completion`}
            icon={CheckCircle2}
            iconBg="bg-[#22C55E]/15 text-[#4ADE80]"
            textColor="text-[#4ADE80]"
          />
        </Link>
        <Link to="/developer/projects" className="block hover:opacity-90 transition-opacity">
          <StatCard
            label="My Projects"
            value={projects.length}
            subtitle="Click to view"
            icon={FolderKanban}
          />
        </Link>
      </div>

      {/* Overall Task Completion Bar */}
      <div className="bg-[#1D1925] border border-[#292331] rounded-[16px] p-5">
        <div className="flex items-center justify-between text-[13px] mb-2">
          <span className="font-medium text-[#F5F1F7]">Overall Task Completion</span>
          <span className="font-semibold text-[#E5C6DC]">
            {completed.length} of {tasks.length} completed ({completionPct}%)
          </span>
        </div>
        <div className="h-2 w-full bg-[#292331] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#C9A2D0] rounded-full transition-all"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Tasks */}
        <div className="lg:col-span-2 bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#F5F1F7]">My Priority Tasks</h2>
            <Link
              to="/developer/tasks"
              className="text-[13px] font-medium text-[#B6ACBE] hover:text-[#F5F1F7] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-[14px] text-[#B6ACBE] py-6">No tasks assigned to you yet.</p>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 5).map((task) => (
                <Link
                  key={task.id}
                  to={`/developer/tasks/${task.id}`}
                  className="block p-4 rounded-[12px] bg-[#17141D] hover:bg-[#1E1A26] border border-[#292331] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#F5F1F7]">{task.title}</h3>
                      <p className="text-[12px] text-[#B6ACBE] mt-1">
                        {task.projectName} • Priority:{' '}
                        <span className="capitalize">{task.priority}</span>
                      </p>
                    </div>
                    <StatusBadge status={mapTaskStatus(task.status, task.isOverdue)} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* My Projects */}
        <div className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#F5F1F7]">My Projects</h2>
            <Link
              to="/developer/projects"
              className="text-[13px] font-medium text-[#B6ACBE] hover:text-[#F5F1F7] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-[14px] text-[#B6ACBE] py-6">No active projects.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="p-3.5 rounded-[10px] bg-[#17141D] border border-[#292331]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-medium text-[#F5F1F7] truncate">
                      {project.name}
                    </p>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-[#292331] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C9A2D0] rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#B6ACBE] mt-1.5">Due {project.dueDate}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
