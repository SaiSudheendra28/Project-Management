/**
 * MindfulAI Flow - Manager Task Details (5._pm_task_details)
 */

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Flag, FolderKanban, User } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { taskService, type TaskView } from '@/services/task.service';
import type { Task } from '@/types';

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

export function ManagerTaskDetails() {
  const { taskId } = useParams<{ taskId: string }>();
  const [task, setTask] = useState<TaskView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!taskId) return;
      try {
        setLoading(true);
        setError(null);
        const data = await taskService.getById(taskId);
        if (!active) return;
        setTask(data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load task.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [taskId]);

  const handleStatusChange = async (newStatus: Task['status']) => {
    if (!task) return;
    try {
      setUpdating(true);
      await taskService.update(task.id, { status: newStatus });
      const refreshed = await taskService.getById(task.id);
      setTask(refreshed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="text-[14px] text-[#B6ACBE] py-8">Loading task details...</div>;
  }

  if (error || !task) {
    return (
      <div className="space-y-4">
        <Link
          to="/manager/tasks"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B6ACBE] hover:text-[#F5F1F7]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Tasks
        </Link>
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error ?? 'Task not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        to="/manager/tasks"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#B6ACBE] hover:text-[#F5F1F7]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Tasks
      </Link>

      <div className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-[22px] leading-[28px] font-semibold text-[#F5F1F7]">
                {task.title}
              </h1>
              <StatusBadge status={mapTaskStatus(task.status, task.isOverdue)} />
            </div>
            <p className="text-[14px] text-[#B6ACBE]">
              {task.description ?? 'No description provided for this task.'}
            </p>
          </div>

          <select
            value={task.status}
            disabled={updating}
            onChange={(e) => handleStatusChange(e.target.value as Task['status'])}
            className="px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[13px] font-medium text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">In Review</option>
            <option value="done">Completed</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#292331]">
          <div className="p-3 rounded-[10px] bg-[#17141D]">
            <span className="text-[12px] text-[#B6ACBE] flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5" /> Project
            </span>
            <p className="text-[14px] font-medium text-[#F5F1F7] mt-1">{task.projectName}</p>
          </div>
          <div className="p-3 rounded-[10px] bg-[#17141D]">
            <span className="text-[12px] text-[#B6ACBE] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Assignee
            </span>
            <p className="text-[14px] font-medium text-[#F5F1F7] mt-1">{task.assigneeName}</p>
          </div>
          <div className="p-3 rounded-[10px] bg-[#17141D]">
            <span className="text-[12px] text-[#B6ACBE] flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" /> Priority
            </span>
            <p className="text-[14px] font-medium text-[#F5F1F7] mt-1 capitalize">
              {task.priority}
            </p>
          </div>
          <div className="p-3 rounded-[10px] bg-[#17141D]">
            <span className="text-[12px] text-[#B6ACBE] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Due Date
            </span>
            <p className="text-[14px] font-medium text-[#F5F1F7] mt-1">
              {task.dueDate ?? 'Not set'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
