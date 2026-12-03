/**
 * MindfulAI Flow - Project Service
 * Real Supabase CRUD, membership management, and progress calculation.
 */

import { supabase } from './supabase';

export interface ProjectFilter {
  status?: 'Active' | 'Completed';
  ownerId?: string;
  memberId?: string;
}

export interface ProjectView {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Completed';
  ownerId: string;
  memberIds: string[];
  startDate: string;
  dueDate: string;
  totalTasks: number;
  completedTasks: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return 'Not set';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export const projectService = {
  list: async (filters?: ProjectFilter): Promise<ProjectView[]> => {
    let query = supabase
      .from('projects')
      .select(`
        id,
        name,
        description,
        status,
        owner_id,
        start_date,
        due_date,
        created_at,
        updated_at,
        project_members(user_id),
        tasks(id, status, assignee_id)
      `)
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.ownerId) {
      query = query.eq('owner_id', filters.ownerId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    const rows = data ?? [];
    const mapped: ProjectView[] = rows.map((row: any) => {
      const members: string[] = (row.project_members ?? []).map((m: any) => m.user_id);
      const tasks: Array<{ id: string; status: string; assignee_id: string | null }> =
        row.tasks ?? [];
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter((t) => t.status === 'done').length;
      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        id: row.id,
        name: row.name,
        description: row.description ?? '',
        status: row.status === 'Completed' ? 'Completed' : 'Active',
        ownerId: row.owner_id,
        memberIds: members,
        startDate: formatDate(row.start_date),
        dueDate: formatDate(row.due_date),
        totalTasks,
        completedTasks,
        progress,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });

    if (filters?.memberId) {
      return mapped.filter((p) => p.memberIds.includes(filters.memberId!));
    }
    return mapped;
  },

  /**
   * Derive projects for a developer from their project memberships or assigned tasks.
   */
  listForDeveloper: async (developerId: string): Promise<ProjectView[]> => {
    const all = await projectService.list();
    const { data: assignedTasks, error } = await supabase
      .from('tasks')
      .select('project_id')
      .eq('assignee_id', developerId);

    if (error) throw new Error(error.message);
    const taskProjectIds = new Set((assignedTasks ?? []).map((t) => t.project_id));

    return all.filter(
      (p) => p.memberIds.includes(developerId) || taskProjectIds.has(p.id)
    );
  },

  getById: async (id: string): Promise<ProjectView | null> => {
    const all = await projectService.list();
    return all.find((p) => p.id === id) ?? null;
  },

  create: async (data: {
    name: string;
    description?: string;
    ownerId: string;
    dueDate?: string;
    memberIds?: string[];
  }): Promise<{ id: string }> => {
    const { data: created, error } = await supabase
      .from('projects')
      .insert({
        name: data.name.trim(),
        description: data.description?.trim() ?? null,
        owner_id: data.ownerId,
        due_date: data.dueDate || null,
        status: 'Active',
      })
      .select('id')
      .single();

    if (error) throw new Error(error.message);

    if (data.memberIds && data.memberIds.length > 0) {
      const memberships = data.memberIds.map((userId) => ({
        project_id: created.id,
        user_id: userId,
      }));
      const { error: memberError } = await supabase
        .from('project_members')
        .insert(memberships);
      if (memberError) throw new Error(memberError.message);
    }

    return { id: created.id };
  },

  update: async (
    id: string,
    data: Partial<{ name: string; description: string; status: 'Active' | 'Completed'; dueDate: string }>
  ): Promise<void> => {
    const payload: Record<string, unknown> = {};
    if (data.name !== undefined) payload.name = data.name.trim();
    if (data.description !== undefined) payload.description = data.description.trim();
    if (data.status !== undefined) payload.status = data.status;
    if (data.dueDate !== undefined) payload.due_date = data.dueDate || null;

    const { error } = await supabase.from('projects').update(payload).eq('id', id);
    if (error) throw new Error(error.message);
  },

  addMember: async (projectId: string, userId: string): Promise<void> => {
    const { error } = await supabase
      .from('project_members')
      .upsert({ project_id: projectId, user_id: userId });
    if (error) throw new Error(error.message);
  },

  removeMember: async (projectId: string, userId: string): Promise<void> => {
    const { error } = await supabase
      .from('project_members')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
  },

  delete: async (id: string): Promise<void> => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },
};
