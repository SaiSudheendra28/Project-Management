/**
 * MindfulAI Flow - Manager Project Details (3._pm_project_details)
 */

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Users, UserPlus, Trash2, Plus, X } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { projectService, type ProjectView } from '@/services/project.service';
import { taskService, type TaskView } from '@/services/task.service';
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

export function ManagerProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();
  const { user } = useAuth();
  const [project, setProject] = useState<ProjectView | null>(null);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [developers, setDevelopers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [updatingMembers, setUpdatingMembers] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');
  const [taskPriority, setTaskPriority] = useState<Task['priority']>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [creatingTask, setCreatingTask] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetails = async () => {
    if (!projectId) return;
    const [proj, projTasks, profileList] = await Promise.all([
      projectService.getById(projectId),
      taskService.list({ projectId }),
      authService.listProfiles(),
    ]);
    setProject(proj);
    setTasks(projTasks);
    setDevelopers(profileList.filter((p) => p.role === 'developer'));
  };

  useEffect(() => {
    let active = true;
    async function load() {
      if (!projectId) return;
      try {
        setLoading(true);
        setError(null);
        await loadDetails();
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

  const handleAddMember = async () => {
    if (!project || !selectedUserId) return;
    try {
      setUpdatingMembers(true);
      await projectService.addMember(project.id, selectedUserId);
      setSelectedUserId('');
      await loadDetails();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add member.');
    } finally {
      setUpdatingMembers(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!project) return;
    try {
      setUpdatingMembers(true);
      await projectService.removeMember(project.id, userId);
      await loadDetails();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove member.');
    } finally {
      setUpdatingMembers(false);
    }
  };

  if (loading) {
    return <div className="text-[14px] text-[#B6ACBE] py-8">Loading project details...</div>;
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link
          to="/manager/projects"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B6ACBE] hover:text-[#F5F1F7]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error ?? 'Project not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/manager/projects"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B6ACBE] hover:text-[#F5F1F7]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Projects
      </Link>

      {/* Project Header Card */}
      <div className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <h1 className="text-[22px] leading-[28px] font-semibold text-[#F5F1F7]">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-[14px] text-[#B6ACBE]">
              {project.description || 'No description provided.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-[13px] text-[#B6ACBE]">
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
          <div className="flex items-center justify-between text-[12px] text-[#B6ACBE] mb-1.5">
            <span>Overall Progress</span>
            <span className="font-semibold text-[#F5F1F7]">{project.progress}%</span>
          </div>
          <div className="h-2 w-full bg-[#292331] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#C9A2D0] rounded-full"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Project Members */}
      <div className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">Project Members</h2>
          <div className="flex items-center gap-2">
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="px-3 py-1.5 rounded-[8px] bg-[#17141D] border border-[#292331] text-[13px] text-[#F5F1F7]"
            >
              <option value="">Select developer...</option>
              {developers
                .filter((d) => !project.memberIds.includes(d.id))
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!selectedUserId || updatingMembers}
              onClick={handleAddMember}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#C9A2D0] text-[#0C0A10] text-[12px] font-semibold hover:bg-[#D8B4CE] disabled:opacity-50"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {project.memberIds.length === 0 ? (
            <p className="text-[13px] text-[#B6ACBE]">No members assigned yet.</p>
          ) : (
            project.memberIds.map((memberId) => {
              const dev = developers.find((d) => d.id === memberId);
              return (
                <div
                  key={memberId}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#17141D] border border-[#292331] text-[13px] text-[#F5F1F7]"
                >
                  <span>{dev?.name ?? 'Team Member'}</span>
                  <button
                    type="button"
                    disabled={updatingMembers}
                    onClick={() => handleRemoveMember(memberId)}
                    className="text-[#B6ACBE] hover:text-[#F87171]"
                    title="Remove member"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Project Tasks */}
      <div className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">Project Tasks</h2>
          <button
            type="button"
            onClick={() => setShowAddTask((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#C9A2D0] text-[#0C0A10] text-[12px] font-semibold hover:bg-[#D8B4CE]"
          >
            {showAddTask ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {showAddTask ? 'Cancel' : 'Add Task'}
          </button>
        </div>

        {showAddTask && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!taskTitle.trim() || !user) return;
              try {
                setCreatingTask(true);
                setError(null);
                await taskService.create({
                  projectId: project.id,
                  title: taskTitle,
                  priority: taskPriority,
                  assigneeId: taskAssigneeId || undefined,
                  reporterId: user.id,
                  dueDate: taskDueDate || undefined,
                });
                setTaskTitle('');
                setTaskAssigneeId('');
                setTaskDueDate('');
                setShowAddTask(false);
                await loadDetails();
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to create task.');
              } finally {
                setCreatingTask(false);
              }
            }}
            className="p-4 rounded-[12px] bg-[#17141D] border border-[#292331] space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[12px] text-[#B6ACBE] mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Implement API endpoint"
                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#1D1925] border border-[#292331] text-[13px] text-[#F5F1F7]"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#B6ACBE] mb-1">Assignee</label>
                <select
                  value={taskAssigneeId}
                  onChange={(e) => setTaskAssigneeId(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#1D1925] border border-[#292331] text-[13px] text-[#F5F1F7]"
                >
                  <option value="">Unassigned</option>
                  {developers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] text-[#B6ACBE] mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as Task['priority'])}
                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#1D1925] border border-[#292331] text-[13px] text-[#F5F1F7]"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] text-[#B6ACBE] mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-[8px] bg-[#1D1925] border border-[#292331] text-[13px] text-[#F5F1F7]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={creatingTask}
                className="px-4 py-1.5 rounded-[8px] bg-[#C9A2D0] text-[#0C0A10] text-[12px] font-semibold hover:bg-[#D8B4CE] disabled:opacity-50"
              >
                {creatingTask ? 'Adding...' : 'Save Task'}
              </button>
            </div>
          </form>
        )}
        {tasks.length === 0 ? (
          <p className="text-[14px] text-[#B6ACBE] py-4">No tasks assigned to this project yet.</p>
        ) : (
          <div className="divide-y divide-[#292331]">
            {tasks.map((task) => (
              <Link
                key={task.id}
                to={`/manager/tasks/${task.id}`}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#17141D] px-3 -mx-3 rounded-[10px] transition-colors"
              >
                <div>
                  <p className="text-[14px] font-medium text-[#F5F1F7]">{task.title}</p>
                  <p className="text-[12px] text-[#B6ACBE] mt-0.5">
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
