/**
 * MindfulAI Flow - Task Service
 * Real Supabase CRUD, filtering, and overdue calculation.
 */

import { supabase } from './supabase';
import type { Task } from '@/types';

export interface TaskFilter {
  status?: Task['status'];
  priority?: Task['priority'];
  assigneeId?: string;
  projectId?: string;
}

export interface TaskView extends Task {
  projectName: string;
  assigneeName: string;
  assigneeInitials: string;
  isOverdue: boolean;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U';
}

function computeOverdue(dueDate: string | null | undefined, status: string): boolean {
  if (!dueDate || status === 'done') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  return !Number.isNaN(due.getTime()) && due < today;
}

function mapTaskRow(row: any): TaskView {
  const assigneeName = row.assignee?.name ?? 'Unassigned';
  return {
    id: row.id,
    projectId: row.project_id,
    projectName: row.project?.name ?? 'Unknown Project',
    title: row.title,
    description: row.description ?? undefined,
    status: row.status,
    priority: row.priority,
    assigneeId: row.assignee_id ?? undefined,
    assigneeName,
    assigneeInitials: row.assignee ? getInitials(assigneeName) : '—',
    reporterId: row.reporter_id,
    dueDate: row.due_date ?? undefined,
    isOverdue: computeOverdue(row.due_date, row.status),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const taskService = {
  list: async (filters?: TaskFilter): Promise<TaskView[]> => {
    let query = supabase
      .from('tasks')
      .select(`
        id,
        project_id,
        title,
        description,
        status,
        priority,
        assignee_id,
        reporter_id,
        due_date,
        created_at,
        updated_at,
        project:projects(name),
        assignee:profiles!tasks_assignee_id_fkey(name)
      `)
      .order('created_at', { ascending: false });

    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.priority) query = query.eq('priority', filters.priority);
    if (filters?.assigneeId) query = query.eq('assignee_id', filters.assigneeId);
    if (filters?.projectId) query = query.eq('project_id', filters.projectId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (data ?? []).map(mapTaskRow);
  },

  getById: async (id: string): Promise<TaskView | null> => {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        id,
        project_id,
        title,
        description,
        status,
        priority,
        assignee_id,
        reporter_id,
        due_date,
        created_at,
        updated_at,
        project:projects(name),
        assignee:profiles!tasks_assignee_id_fkey(name)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;
    return mapTaskRow(data);
  },

  create: async (data: {
    projectId: string;
    title: string;
    description?: string;
    priority?: Task['priority'];
    assigneeId?: string;
    reporterId: string;
    dueDate?: string;
  }): Promise<{ id: string }> => {
    const { data: created, error } = await supabase
      .from('tasks')
      .insert({
        project_id: data.projectId,
        title: data.title.trim(),
        description: data.description?.trim() ?? null,
        priority: data.priority ?? 'medium',
        assignee_id: data.assigneeId || null,
        reporter_id: data.reporterId,
        due_date: data.dueDate || null,
        status: 'todo',
      })
      .select('id')
      .single();

    if (error) throw new Error(error.message);
    return { id: created.id };
  },

  update: async (
    id: string,
    data: Partial<{
      title: string;
      description: string;
      status: Task['status'];
      priority: Task['priority'];
      assigneeId: string | null;
      dueDate: string | null;
    }>
  ): Promise<void> => {
    const payload: Record<string, unknown> = {};
    if (data.title !== undefined) payload.title = data.title.trim();
    if (data.description !== undefined) payload.description = data.description.trim();
    if (data.status !== undefined) payload.status = data.status;
    if (data.priority !== undefined) payload.priority = data.priority;
    if (data.assigneeId !== undefined) payload.assignee_id = data.assigneeId;
    if (data.dueDate !== undefined) payload.due_date = data.dueDate;

    const { error } = await supabase.from('tasks').update(payload).eq('id', id);
    if (error) throw new Error(error.message);
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};
