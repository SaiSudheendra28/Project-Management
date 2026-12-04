/**
 * MindfulAI Flow - Message Service
 * Real Supabase CRUD for direct messages and task reminders.
 */

import { supabase } from './supabase';

export interface MessageView {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  taskId?: string;
  taskTitle?: string;
  type: 'message' | 'reminder';
  content: string;
  isRead: boolean;
  createdAt: string;
}

function mapRow(row: any): MessageView {
  return {
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender?.name ?? 'Unknown',
    recipientId: row.recipient_id,
    recipientName: row.recipient?.name ?? 'Unknown',
    taskId: row.task_id ?? undefined,
    taskTitle: row.task?.title ?? undefined,
    type: row.type === 'reminder' ? 'reminder' : 'message',
    content: row.content,
    isRead: Boolean(row.is_read),
    createdAt: row.created_at,
  };
}

export const messageService = {
  list: async (): Promise<MessageView[]> => {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        id,
        sender_id,
        recipient_id,
        task_id,
        type,
        content,
        is_read,
        created_at,
        sender:profiles!messages_sender_id_fkey(name),
        recipient:profiles!messages_recipient_id_fkey(name),
        task:tasks(title)
      `)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRow);
  },

  send: async (data: {
    senderId: string;
    recipientId: string;
    taskId?: string;
    type?: 'message' | 'reminder';
    content: string;
  }): Promise<void> => {
    const { error } = await supabase.from('messages').insert({
      sender_id: data.senderId,
      recipient_id: data.recipientId,
      task_id: data.taskId || null,
      type: data.type ?? 'message',
      content: data.content.trim(),
    });
    if (error) throw new Error(error.message);
  },

  markAsRead: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('id', id);
    if (error) throw new Error(error.message);
  },
};
