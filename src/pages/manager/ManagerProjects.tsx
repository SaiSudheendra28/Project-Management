/**
 * MindfulAI Flow - Manager Projects (2._pm_projects)
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Calendar, Users, X } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { projectService, type ProjectView } from '@/services/project.service';
import { authService } from '@/services/auth.service';
import { useAuth } from '@/contexts/AuthContext';
import type { User } from '@/types';

export function ManagerProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [developers, setDevelopers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Completed'>('All');

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const [data, profileList] = await Promise.all([
        projectService.list(),
        authService.listProfiles(),
      ]);
      setProjects(data);
      setDevelopers(profileList.filter((p) => p.role === 'developer'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !user) return;
    try {
      setCreating(true);
      await projectService.create({
        name: newName,
        description: newDesc,
        ownerId: user.id,
        dueDate: newDueDate || undefined,
        memberIds: selectedMemberIds,
      });
      setNewName('');
      setNewDesc('');
      setNewDueDate('');
      setSelectedMemberIds([]);
      setShowCreate(false);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project.');
    } finally {
      setCreating(false);
    }
  };

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
            Projects
          </h1>
          <p className="text-[14px] text-[#B6ACBE] mt-1">
            Manage and monitor all workspace initiatives.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-medium hover:bg-[#D8B4CE] transition-colors self-start sm:self-auto"
        >
          {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showCreate ? 'Cancel' : 'Create Project'}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5 space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-[#F5F1F7]">New Project</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Enterprise SSO Rollout"
                className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief project scope..."
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#F5F1F7] mb-2">
              Assign Team Members ({selectedMemberIds.length} selected)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 rounded-[10px] bg-[#17141D] border border-[#292331]">
              {developers.length === 0 ? (
                <p className="text-[12px] text-[#B6ACBE] p-1">No developers available.</p>
              ) : (
                developers.map((dev) => {
                  const checked = selectedMemberIds.includes(dev.id);
                  return (
                    <label
                      key={dev.id}
                      className="flex items-center gap-2 p-2 rounded-[8px] hover:bg-[#1E1A26] cursor-pointer text-[13px] text-[#F5F1F7]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedMemberIds((prev) =>
                            checked ? prev.filter((id) => id !== dev.id) : [...prev, dev.id]
                          )
                        }
                        className="rounded border-[#292331] bg-[#1D1925] text-[#C9A2D0]"
                      />
                      <span className="truncate">{dev.name}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-medium hover:bg-[#D8B4CE] disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#B6ACBE] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-4 py-2 rounded-[10px] bg-[#1D1925] border border-[#292331] text-[14px] text-[#F5F1F7] placeholder-[#B6ACBE] focus:outline-none focus:border-[#C9A2D0]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#1D1925] p-1 rounded-[10px] border border-[#292331] self-start">
          {(['All', 'Active', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors ${
                statusFilter === tab
                  ? 'bg-[#C9A2D0] text-[#0C0A10]'
                  : 'text-[#B6ACBE] hover:text-[#F5F1F7]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-[14px] text-[#B6ACBE] py-8">Loading projects...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#1D1925] rounded-[16px] p-8 text-center text-[14px] text-[#B6ACBE]">
          No projects match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <Link
              key={project.id}
              to={`/manager/projects/${project.id}`}
              className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5 hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[16px] font-semibold text-[#F5F1F7]">
                    {project.name}
                  </h2>
                  <StatusBadge status={project.status} />
                </div>
                <p className="text-[13px] text-[#B6ACBE] mt-2 line-clamp-2">
                  {project.description || 'No description provided.'}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[12px] text-[#B6ACBE] mb-1.5">
                    <span>Progress</span>
                    <span className="font-medium text-[#F5F1F7]">{project.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#292331] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C9A2D0] rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#292331] text-[12px] text-[#B6ACBE]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    {project.memberIds.length} members
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Due {project.dueDate}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
