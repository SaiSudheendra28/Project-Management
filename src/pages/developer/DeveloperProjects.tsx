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
    return <div className="text-[14px] text-[#55585E] py-8">Loading projects...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-[12px] bg-[#FFEDEA] text-[#690005] text-[14px]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#0D0E10]">
          My Projects
        </h1>
        <p className="text-[14px] text-[#55585E] mt-1">
          Projects where you are an active contributor or have assigned tasks.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-[#FFFFFF]/80 rounded-[16px] p-8 text-center text-[14px] text-[#55585E]">
          You are not assigned to any projects yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5 flex flex-col justify-between gap-4"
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
