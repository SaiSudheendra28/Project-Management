/**
 * MindfulAI Flow - Manager Project Details (3._pm_project_details)
 */

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Users } from 'lucide-react';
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

export function ManagerProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<ProjectView | null>(null);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!projectId) return;
      try {
        setLoading(true);
        setError(null);
        const [proj, projTasks] = await Promise.all([
          projectService.getById(projectId),
          taskService.list({ projectId }),
        ]);
        if (!active) return;
        setProject(proj);
        setTasks(projTasks);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load project details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return <div className="text-[14px] text-[#55585E] py-8">Loading project details...</div>;
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link
          to="/manager/projects"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#55585E] hover:text-[#0D0E10]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
        <div className="p-4 rounded-[12px] bg-[#FFEDEA] text-[#690005] text-[14px]">
          {error ?? 'Project not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/manager/projects"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#55585E] hover:text-[#0D0E10]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects
      </Link>

      {/* Project Header Card */}
      <div className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <h1 className="text-[22px] leading-[28px] font-semibold text-[#0D0E10]">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-[14px] text-[#55585E]">
              {project.description || 'No description provided.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-[13px] text-[#55585E]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>Due {project.dueDate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>{project.memberIds.length} members</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {project.completedTasks}/{project.totalTasks} tasks
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-[12px] text-[#686B72] mb-1.5">
            <span>Overall Progress</span>
            <span className="font-semibold text-[#0D0E10]">{project.progress}%</span>
          </div>
          <div className="h-2 w-full bg-[#E2E4E8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0D0E10] rounded-full"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Project Tasks */}
      <div className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5">
        <h2 className="text-[16px] font-semibold text-[#0D0E10] mb-4">Project Tasks</h2>
        {tasks.length === 0 ? (
          <p className="text-[14px] text-[#55585E] py-4">No tasks assigned to this project yet.</p>
        ) : (
          <div className="divide-y divide-[#E2E4E8]">
            {tasks.map((task) => (
              <Link
                key={task.id}
                to={`/manager/tasks/${task.id}`}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F5F6F8] px-3 -mx-3 rounded-[10px] transition-colors"
              >
                <div>
                  <p className="text-[14px] font-medium text-[#0D0E10]">{task.title}</p>
                  <p className="text-[12px] text-[#686B72] mt-0.5">
                    Assigned to {task.assigneeName} • Priority: {task.priority}
                  </p>
                </div>
                <StatusBadge status={mapTaskStatus(task.status, task.isOverdue)} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
