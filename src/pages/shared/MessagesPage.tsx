/**
 * MindfulAI Flow - Messages & Task Reminders
 * Shared between Manager and Developer workspaces.
 */

import { useEffect, useState } from 'react';
import { BellRing, Check, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/auth.service';
import { messageService, type MessageView } from '@/services/message.service';
import { taskService, type TaskView } from '@/services/task.service';
import type { User } from '@/types';

export function MessagesPage() {
  const { user } = useAuth();
  const isManager = user?.role === 'manager';

  const [messages, setMessages] = useState<MessageView[]>([]);
  const [profiles, setProfiles] = useState<User[]>([]);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [recipientId, setRecipientId] = useState('');
  const [taskId, setTaskId] = useState('');
  const [type, setType] = useState<'message' | 'reminder'>('message');
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError(null);
      const [msgList, profileList, taskList] = await Promise.all([
        messageService.list(),
        authService.listProfiles(),
        taskService.list(isManager ? undefined : { assigneeId: user.id }),
      ]);
      setMessages(msgList);
      const others = profileList.filter((p) => p.id !== user.id);
      setProfiles(others);
      if (others.length > 0 && !recipientId) {
        setRecipientId(others[0].id);
      }
      setTasks(taskList.filter((t) => t.status !== 'done'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !recipientId || !content.trim()) return;
    try {
      setSending(true);
      setError(null);
      await messageService.send({
        senderId: user.id,
        recipientId,
        taskId: taskId || undefined,
        type: isManager ? type : 'message',
        content,
      });
      setContent('');
      setTaskId('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleQuickReminder = () => {
    const overdue = tasks.find((t) => t.isOverdue) ?? tasks[0];
    setType('reminder');
    if (overdue) {
      setTaskId(overdue.id);
      if (overdue.assigneeId && overdue.assigneeId !== user?.id) {
        setRecipientId(overdue.assigneeId);
      }
      setContent(
        `Reminder: Please provide an update on "${overdue.title}"${
          overdue.dueDate ? ` (due ${overdue.dueDate})` : ''
        }.`
      );
    } else {
      setContent('Reminder: Please review your pending tasks and update their status.');
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await messageService.markAsRead(id);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark as read.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
            Messages & Reminders
          </h1>
          <p className="text-[14px] text-[#B6ACBE] mt-1">
            {isManager
              ? 'Send direct updates or task reminders to team members.'
              : 'Communicate with your manager and view task reminders.'}
          </p>
        </div>
        {isManager && (
          <button
            type="button"
            onClick={handleQuickReminder}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#241F2C] border border-[#C9A2D0]/40 text-[#E5C6DC] text-[13px] font-medium hover:bg-[#2F283A] transition-colors self-start sm:self-auto"
          >
            <BellRing className="w-4 h-4" />
            Quick Overdue / Task Reminder
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compose Form */}
        <form
          onSubmit={handleSend}
          className="bg-[#1D1925] border border-[#292331] rounded-[16px] p-5 space-y-4 h-fit"
        >
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">New Message</h2>

          <div>
            <label className="block text-[13px] font-medium text-[#B6ACBE] mb-1">
              Recipient
            </label>
            <select
              required
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
            >
              {profiles.length === 0 ? (
                <option value="">No other users found</option>
              ) : (
                profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))
              )}
            </select>
          </div>

          {isManager && (
            <div>
              <label className="block text-[13px] font-medium text-[#B6ACBE] mb-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'message' | 'reminder')}
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
              >
                <option value="message">Direct Message</option>
                <option value="reminder">Task Reminder / Notice</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-[13px] font-medium text-[#B6ACBE] mb-1">
              Related Task (Optional)
            </label>
            <select
              value={taskId}
              onChange={(e) => setTaskId(e.target.value)}
              className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
            >
              <option value="">None</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} {t.isOverdue ? '(Overdue)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#B6ACBE] mb-1">
              Message
            </label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your message or reminder..."
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7] placeholder-[#B6ACBE] focus:outline-none focus:border-[#C9A2D0]"
            />
          </div>

          <button
            type="submit"
            disabled={sending || profiles.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-semibold hover:bg-[#D8B4CE] transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Sending...' : type === 'reminder' ? 'Send Reminder' : 'Send Message'}
          </button>
        </form>

        {/* Message Feed */}
        <div className="lg:col-span-2 bg-[#1D1925] border border-[#292331] rounded-[16px] p-5 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">Inbox & Sent</h2>

          {loading ? (
            <p className="text-[14px] text-[#B6ACBE] py-6">Loading messages...</p>
          ) : messages.length === 0 ? (
            <div className="py-10 text-center text-[14px] text-[#B6ACBE]">
              No messages yet. Start a conversation on the left.
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => {
                const isIncoming = msg.recipientId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-[12px] border transition-colors ${
                      msg.type === 'reminder'
                        ? 'bg-[#241F2C]/70 border-[#C9A2D0]/35'
                        : 'bg-[#17141D] border-[#292331]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        {msg.type === 'reminder' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#C9A2D0]/20 text-[#E5C6DC] border border-[#C9A2D0]/30">
                            <BellRing className="w-3 h-3" />
                            Reminder
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#292331] text-[#B6ACBE]">
                            <MessageSquare className="w-3 h-3" />
                            Message
                          </span>
                        )}
                        <span className="text-[13px] font-semibold text-[#F5F1F7]">
                          {isIncoming ? `From ${msg.senderName}` : `To ${msg.recipientName}`}
                        </span>
                        {!msg.isRead && isIncoming && (
                          <span className="w-2 h-2 rounded-full bg-[#C9A2D0]" title="Unread" />
                        )}
                      </div>

                      {isIncoming && !msg.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(msg.id)}
                          className="inline-flex items-center gap-1 text-[12px] text-[#C9A2D0] hover:text-[#E5C6DC]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Mark read
                        </button>
                      )}
                    </div>

                    {msg.taskTitle && (
                      <p className="text-[12px] text-[#C9A2D0] mt-1.5">
                        Task: {msg.taskTitle}
                      </p>
                    )}

                    <p className="text-[14px] text-[#F5F1F7] mt-2 whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    <p className="text-[11px] text-[#B6ACBE] mt-2">
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
