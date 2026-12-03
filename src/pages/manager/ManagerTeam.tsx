/**
 * MindfulAI Flow - Manager Team Management (6._pm_team)
 */

import { useEffect, useState } from 'react';
import { Mail, Shield } from 'lucide-react';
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

export function ManagerTeam() {
  const [members, setMembers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<TaskView[]>([]);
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
        setMembers(profileList);
        setTasks(taskList);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load team members.');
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
    return <div className="text-[14px] text-[#55585E] py-8">Loading team...</div>;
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
          Team Management
        </h1>
        <p className="text-[14px] text-[#55585E] mt-1">
          Workspace members, roles, and current task assignments.
        </p>
      </div>

      {members.length === 0 ? (
        <div className="bg-[#FFFFFF]/80 rounded-[16px] p-8 text-center text-[14px] text-[#55585E]">
          No team members found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {members.map((member) => {
            const assignedCount = tasks.filter(
              (t) => t.assigneeId === member.id && t.status !== 'done'
            ).length;
            return (
              <div
                key={member.id}
                className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#ECEEEF] text-[#0D0E10] flex items-center justify-center font-semibold text-sm shrink-0">
                    {getInitials(member.name)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-semibold text-[#0D0E10] truncate">
                      {member.name}
                    </h2>
                    <p className="text-[13px] text-[#55585E] flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      {member.email}
                    </p>
                    <p className="text-[12px] text-[#686B72] mt-1">
                      {assignedCount} active tasks
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <StatusBadge status="Active" />
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#55585E] capitalize">
                    <Shield className="w-3.5 h-3.5" />
                    {member.role}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
