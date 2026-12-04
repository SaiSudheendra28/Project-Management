/**
 * MindfulAI Flow - Manager Team Management (6._pm_team)
 * Displays developers only (managers cannot edit/delete themselves or other managers),
 * with per-developer task completion progress bars and a developer profile modal.
 */

import { useEffect, useState } from 'react';
import { Mail, Shield, X, CheckCircle2, Clock, UserPlus } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { authService } from '@/services/auth.service';
import { taskService, type TaskView } from '@/services/task.service';
import type { User } from '@/types';

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'U'
  );
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export function ManagerTeam() {
  const [developers, setDevelopers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<TaskView[]>([]);
  const [selectedDev, setSelectedDev] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [savingDev, setSavingDev] = useState(false);
  const [showAddDev, setShowAddDev] = useState(false);
  const [newDevName, setNewDevName] = useState('');
  const [newDevEmail, setNewDevEmail] = useState('');
  const [newDevPassword, setNewDevPassword] = useState('');
  const [addingDev, setAddingDev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [profileList, taskList] = await Promise.all([
          authService.listProfiles(),
          taskService.list(),
        ]);
        if (!active) return;
        setDevelopers(profileList.filter((p) => p.role === 'developer'));
        setTasks(taskList);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load developers.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="text-[14px] text-[#B6ACBE] py-8">Loading team...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
        {error}
      </div>
    );
  }

  const selectedDevTasks = selectedDev
    ? tasks.filter((t) => t.assigneeId === selectedDev.id)
    : [];
  const selectedCompleted = selectedDevTasks.filter((t) => t.status === 'done').length;
  const selectedPct =
    selectedDevTasks.length > 0
      ? Math.round((selectedCompleted / selectedDevTasks.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
            Team Management
          </h1>
          <p className="text-[14px] text-[#B6ACBE] mt-1">
            Developer workload, task completion progress, and individual profiles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddDev((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-semibold hover:bg-[#D8B4CE] transition-colors self-start sm:self-auto"
        >
          {showAddDev ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          {showAddDev ? 'Cancel' : 'Add Developer'}
        </button>
      </div>

      {showAddDev && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newDevName.trim() || !newDevEmail.trim() || !newDevPassword) return;
            try {
              setAddingDev(true);
              setError(null);
              const created = await authService.createDeveloperAccount({
                name: newDevName,
                email: newDevEmail,
                password: newDevPassword,
              });
              setDevelopers((prev) => [...prev, created]);
              setNewDevName('');
              setNewDevEmail('');
              setNewDevPassword('');
              setShowAddDev(false);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Failed to add developer.');
            } finally {
              setAddingDev(false);
            }
          }}
          className="bg-[#1D1925] border border-[#292331] rounded-[16px] p-5 space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">Add New Developer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] text-[#B6ACBE] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={newDevName}
                onChange={(e) => setNewDevName(e.target.value)}
                placeholder="e.g. Jordan Vance"
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#B6ACBE] mb-1">Email *</label>
              <input
                type="email"
                required
                value={newDevEmail}
                onChange={(e) => setNewDevEmail(e.target.value)}
                placeholder="jordan@mindfulai.io"
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#B6ACBE] mb-1">
                Temporary Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newDevPassword}
                onChange={(e) => setNewDevPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={addingDev}
              className="px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-semibold hover:bg-[#D8B4CE] disabled:opacity-50"
            >
              {addingDev ? 'Adding...' : 'Create Developer Account'}
            </button>
          </div>
        </form>
      )}

      {developers.length === 0 ? (
        <div className="bg-[#1D1925] border border-[#292331] rounded-[16px] p-8 text-center text-[14px] text-[#B6ACBE]">
          No developers found in this workspace.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {developers.map((dev) => {
            const devTasks = tasks.filter((t) => t.assigneeId === dev.id);
            const completedCount = devTasks.filter((t) => t.status === 'done').length;
            const pct =
              devTasks.length > 0 ? Math.round((completedCount / devTasks.length) * 100) : 0;

            return (
              <button
                key={dev.id}
                type="button"
                onClick={() => {
                  setSelectedDev(dev);
                  setEditName(dev.name);
                }}
                className="text-left bg-[#1D1925] border border-[#292331] hover:border-[#C9A2D0]/50 shadow-sm rounded-[16px] p-5 space-y-4 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#241F2C] text-[#E5C6DC] flex items-center justify-center font-semibold text-sm shrink-0">
                      {getInitials(dev.name)}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-semibold text-[#F5F1F7] truncate">
                        {dev.name}
                      </h2>
                      <p className="text-[13px] text-[#B6ACBE] flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        {dev.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <StatusBadge status="Active" />
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#B6ACBE] capitalize">
                      <Shield className="w-3.5 h-3.5" />
                      {dev.role}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-[12px] text-[#B6ACBE] mb-1.5">
                    <span>
                      {completedCount} of {devTasks.length} tasks completed
                    </span>
                    <span className="font-semibold text-[#E5C6DC]">{pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#292331] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C9A2D0] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Developer Profile Modal */}
      {selectedDev && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[#1D1925] border border-[#292331] rounded-[16px] max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[#292331] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#241F2C] text-[#E5C6DC] flex items-center justify-center font-semibold text-sm">
                  {getInitials(selectedDev.name)}
                </div>
                <div>
                  <h2 className="text-[17px] font-semibold text-[#F5F1F7]">
                    {selectedDev.name}
                  </h2>
                  <p className="text-[12px] text-[#B6ACBE]">{selectedDev.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDev(null)}
                className="p-1.5 rounded-md text-[#B6ACBE] hover:bg-[#241F2C] hover:text-[#F5F1F7]"
                aria-label="Close profile"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!selectedDev || !editName.trim()) return;
                  try {
                    setSavingDev(true);
                    const updated = await authService.updateProfile(selectedDev.id, {
                      name: editName,
                    });
                    setDevelopers((prev) =>
                      prev.map((d) => (d.id === updated.id ? updated : d))
                    );
                    setSelectedDev(updated);
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : 'Failed to update developer.'
                    );
                  } finally {
                    setSavingDev(false);
                  }
                }}
                className="flex items-end gap-2 pb-3 border-b border-[#292331]"
              >
                <div className="flex-1">
                  <label className="block text-[11px] text-[#B6ACBE] mb-1">
                    Edit Developer Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-[8px] bg-[#17141D] border border-[#292331] text-[13px] text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingDev}
                  className="px-3.5 py-1.5 rounded-[8px] bg-[#C9A2D0] text-[#0C0A10] text-[12px] font-semibold hover:bg-[#D8B4CE] disabled:opacity-50"
                >
                  {savingDev ? 'Saving...' : 'Save'}
                </button>
              </form>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-[10px] bg-[#17141D] border border-[#292331]">
                  <span className="text-[11px] text-[#B6ACBE]">Assigned</span>
                  <p className="text-[18px] font-semibold text-[#F5F1F7] mt-0.5">
                    {selectedDevTasks.length}
                  </p>
                </div>
                <div className="p-3 rounded-[10px] bg-[#17141D] border border-[#292331]">
                  <span className="text-[11px] text-[#B6ACBE]">Completed</span>
                  <p className="text-[18px] font-semibold text-[#4ADE80] mt-0.5">
                    {selectedCompleted}
                  </p>
                </div>
                <div className="p-3 rounded-[10px] bg-[#17141D] border border-[#292331]">
                  <span className="text-[11px] text-[#B6ACBE]">Completion Rate</span>
                  <p className="text-[18px] font-semibold text-[#E5C6DC] mt-0.5">
                    {selectedPct}%
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-[14px] font-semibold text-[#F5F1F7]">Assigned Tasks</h3>
                {selectedDevTasks.length === 0 ? (
                  <p className="text-[13px] text-[#B6ACBE] py-4">No tasks assigned yet.</p>
                ) : (
                  selectedDevTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-[10px] bg-[#17141D] border border-[#292331] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#F5F1F7] truncate">
                          {t.title}
                        </p>
                        <p className="text-[11px] text-[#B6ACBE] mt-0.5">
                          Started {formatDate(t.createdAt)} •{' '}
                          {t.status === 'done'
                            ? `Completed ${formatDate(t.updatedAt)}`
                            : `Due ${formatDate(t.dueDate)}`}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[12px] text-[#B6ACBE] shrink-0">
                        {t.status === 'done' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80]" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-[#C9A2D0]" />
                        )}
                        {t.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
