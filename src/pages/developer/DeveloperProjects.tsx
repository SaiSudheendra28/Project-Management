/**
 * MindfulAI Flow - Developer My Projects (11._dev_my_projects)
 */

import { useEffect, useState } from 'react';
import { Calendar, Users } from 'lucide-react';
import { StatusBadge } from '@/components/workspace/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { projectService, type ProjectView } from '@/services/project.service';

export function DeveloperProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);
        const data = await projectService.listForDeveloper(user.id);
        if (!active) return;
        setProjects(data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load projects.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return <div className="text-[14px] text-[#B6ACBE] py-8">Loading projects...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
          My Projects
        </h1>
        <p className="text-[14px] text-[#B6ACBE] mt-1">
          Projects where you are an active contributor or have assigned tasks.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-[#1D1925] rounded-[16px] p-8 text-center text-[14px] text-[#B6ACBE]">
          You are not assigned to any projects yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-5 flex flex-col justify-between gap-4"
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
