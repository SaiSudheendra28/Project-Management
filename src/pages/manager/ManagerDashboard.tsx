/**
 * MindfulAI Flow - Manager Dashboard (1._pm_dashboard)
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckSquare,
  Clock,
  AlertCircle,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { StatCard } from '@/components/workspace/StatCard';
import { StatusBadge } from '@/components/workspace/StatusBadge';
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

export function ManagerDashboard() {
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [projData, taskData] = await Promise.all([
          projectService.list(),
          taskService.list(),
        ]);
        if (!active) return;
        setProjects(projData);
        setTasks(taskData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const activeProjects = projects.filter((p) => p.status === 'Active');
  const openTasks = tasks.filter((t) => t.status !== 'done');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const urgentOrOverdueTasks = tasks.filter(
    (t) => t.isOverdue || t.priority === 'urgent' || t.priority === 'high'
  );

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#0D0E10]">
            Manager Dashboard
          </h1>
          <p className="text-[14px] text-[#55585E] mt-1">
            Overview of active projects, team workload, and delivery milestones.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/manager/projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0D0E10] text-white text-[13px] font-medium hover:bg-[#27292D] transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Project
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active Projects"
          value={activeProjects.length}
          subtitle={`${projects.length} total`}
          icon={FolderKanban}
        />
        <StatCard
          label="Open Tasks"
          value={openTasks.length}
          subtitle="Across all projects"
          icon={CheckSquare}
        />
        <StatCard
          label="In Progress"
          value={inProgressTasks.length}
          subtitle="Currently active"
          icon={Clock}
        />
        <StatCard
          label="High Priority / Overdue"
          value={urgentOrOverdueTasks.length}
          subtitle="Needs attention"
          icon={AlertCircle}
          iconBg="bg-[#FFEDEA] text-[#B91C1C]"
          textColor="text-[#B91C1C]"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Projects */}
        <div className="lg:col-span-2 bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#0D0E10]">Active Projects</h2>
            <Link
              to="/manager/projects"
              className="text-[13px] font-medium text-[#55585E] hover:text-[#0D0E10] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-[14px] text-[#55585E] py-6">No projects created yet.</p>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map((project) => (
                <Link
                  key={project.id}
                  to={`/manager/projects/${project.id}`}
                  className="block p-4 rounded-[12px] bg-[#F5F6F8] hover:bg-[#ECEEEF] border border-[#E2E4E8]/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-semibold text-[#0D0E10] truncate">
                        {project.name}
                      </h3>
                      <p className="text-[13px] text-[#55585E] line-clamp-1 mt-0.5">
                        {project.description || 'No description'}
                      </p>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[12px] text-[#686B72]">
                    <span>
                      {project.completedTasks}/{project.totalTasks} tasks completed
                    </span>
                    <span>Due {project.dueDate}</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-[#E2E4E8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D0E10] rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-[#0D0E10]">Recent Tasks</h2>
            <Link
              to="/manager/tasks"
              className="text-[13px] font-medium text-[#55585E] hover:text-[#0D0E10] inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-[14px] text-[#55585E] py-6">No tasks created yet.</p>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 5).map((task) => (
                <Link
                  key={task.id}
                  to={`/manager/tasks/${task.id}`}
                  className="block p-3 rounded-[10px] bg-[#F5F6F8] hover:bg-[#ECEEEF] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium text-[#0D0E10] line-clamp-1">
                      {task.title}
                    </p>
                    <StatusBadge status={mapTaskStatus(task.status, task.isOverdue)} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[12px] text-[#686B72]">
                    <span>{task.projectName}</span>
                    <span>{task.assigneeName}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
