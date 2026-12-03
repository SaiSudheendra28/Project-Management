/**
 * MindfulAI Flow - Manager Projects (2._pm_projects)
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Calendar, Users, X } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { projectService, type ProjectView } from '@/services/project.service';
import { useAuth } from '@/contexts/AuthContext';

export function ManagerProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Completed'>('All');

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [creating, setCreating] = useState(false);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await projectService.list();
      setProjects(data);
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
      });
      setNewName('');
      setNewDesc('');
      setNewDueDate('');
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
          <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#0D0E10]">
            Projects
          </h1>
          <p className="text-[14px] text-[#55585E] mt-1">
            Manage and monitor all workspace initiatives.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0D0E10] text-white text-[13px] font-medium hover:bg-[#27292D] transition-colors self-start sm:self-auto"
        >
          {showCreate ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showCreate ? 'Cancel' : 'Create Project'}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#FFEDEA] text-[#690005] text-[14px]">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5 space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-[#0D0E10]">New Project</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#0D0E10] mb-1">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Enterprise SSO Rollout"
                className="w-full px-3.5 py-2 rounded-[10px] bg-[#F5F6F8] border border-[#E2E4E8] text-[14px] text-[#0D0E10]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#0D0E10] mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[10px] bg-[#F5F6F8] border border-[#E2E4E8] text-[14px] text-[#0D0E10]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#0D0E10] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief project scope..."
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#F5F6F8] border border-[#E2E4E8] text-[14px] text-[#0D0E10]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-[10px] bg-[#0D0E10] text-white text-[13px] font-medium hover:bg-[#27292D] disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#686B72] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-9 pr-4 py-2 rounded-[10px] bg-[#FFFFFF]/80 border border-[#E2E4E8] text-[14px] text-[#0D0E10] placeholder-[#686B72] focus:outline-none focus:border-[#0D0E10]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#FFFFFF]/80 p-1 rounded-[10px] border border-[#E2E4E8] self-start">
          {(['All', 'Active', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors ${
                statusFilter === tab
                  ? 'bg-[#0D0E10] text-white'
                  : 'text-[#55585E] hover:text-[#0D0E10]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-[14px] text-[#55585E] py-8">Loading projects...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#FFFFFF]/80 rounded-[16px] p-8 text-center text-[14px] text-[#55585E]">
          No projects match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <Link
              key={project.id}
              to={`/manager/projects/${project.id}`}
              className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5 hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[16px] font-semibold text-[#0D0E10]">
                    {project.name}
                  </h2>
                  <StatusBadge status={project.status} />
                </div>
                <p className="text-[13px] text-[#55585E] mt-2 line-clamp-2">
                  {project.description || 'No description provided.'}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[12px] text-[#686B72] mb-1.5">
                    <span>Progress</span>
                    <span className="font-medium text-[#0D0E10]">{project.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E2E4E8] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D0E10] rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E2E4E8] text-[12px] text-[#686B72]">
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
