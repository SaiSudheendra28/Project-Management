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

  const inProgress = tasks.filter((t) => t.status === 'in_progress');
  const completed = tasks.filter((t) => t.status === 'done');

  if (loading) {
    return <div className="text-[14px] text-[#55585E] py-8">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-[12px] bg-[#FFEDEA] text-[#690005] text-[14px]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#0D0E10]">
          Welcome back, {user?.name?.split(' ')[0] ?? 'Developer'}
        </h1>
        <p className="text-[14px] text-[#55585E] mt-1">
          Here is your personal workload and active project summary.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Assigned Tasks"
          value={tasks.length}
          subtitle="Total assigned"
          icon={CheckSquare}
        />
        <StatCard
          label="In Progress"
          value={inProgress.length}
          subtitle="Active now"
          icon={Clock}
        />
        <StatCard
          label="Completed"
          value={completed.length}
          subtitle="Completed tasks"
          icon={CheckCircle2}
          iconBg="bg-[#ECFDF3] text-[#006D30]"
          textColor="text-[#006D30]"
        />
        <StatCard
          label="My Projects"
          value={projects.length}
          subtitle="Active memberships"
          icon={FolderKanban}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Tasks */}
        <div className="lg:col-span-2 bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#0D0E10]">My Priority Tasks</h2>
            <Link
              to="/developer/tasks"
              className="text-[13px] font-medium text-[#55585E] hover:text-[#0D0E10] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-[14px] text-[#55585E] py-6">No tasks assigned to you yet.</p>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 5).map((task) => (
                <Link
                  key={task.id}
                  to={`/developer/tasks/${task.id}`}
                  className="block p-4 rounded-[12px] bg-[#F5F6F8] hover:bg-[#ECEEEF] border border-[#E2E4E8]/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#0D0E10]">{task.title}</h3>
                      <p className="text-[12px] text-[#686B72] mt-1">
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
        <div className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#0D0E10]">My Projects</h2>
            <Link
              to="/developer/projects"
              className="text-[13px] font-medium text-[#55585E] hover:text-[#0D0E10] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-[14px] text-[#55585E] py-6">No active projects.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="p-3.5 rounded-[10px] bg-[#F5F6F8] border border-[#E2E4E8]/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-medium text-[#0D0E10] truncate">
                      {project.name}
                    </p>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-[#E2E4E8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D0E10] rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#686B72] mt-1.5">Due {project.dueDate}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
