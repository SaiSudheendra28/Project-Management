/**
 * MindfulAI Flow - WorkspaceLayout
 * Shared responsive shell for Manager and Developer workspaces.
 * Preserves Stitch design tokens: #ECEEEF app background, #FFFFFF/80 glassmorphic surfaces,
 * #0D0E10 primary ink, #55585E muted ink, #E2E4E8 outline.
 */

import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';

interface WorkspaceLayoutProps {
  role: UserRole;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
}

const MANAGER_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/manager/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/manager/projects', icon: FolderKanban },
  { label: 'Tasks', to: '/manager/tasks', icon: CheckSquare },
  { label: 'Team', to: '/manager/team', icon: Users },
  { label: 'Settings', to: '/manager/settings', icon: Settings },
];

const DEVELOPER_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/developer/dashboard', icon: LayoutDashboard },
  { label: 'My Tasks', to: '/developer/tasks', icon: CheckSquare },
  { label: 'My Projects', to: '/developer/projects', icon: FolderKanban },
  { label: 'Settings', to: '/developer/settings', icon: Settings },
];

export function WorkspaceLayout({ role }: WorkspaceLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const navItems = role === 'manager' ? MANAGER_NAV : DEVELOPER_NAV;
  const initials =
    user?.name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'U';

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF]/80 backdrop-blur-md border-r border-[#E2E4E8]">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E4E8]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#0D0E10] text-white flex items-center justify-center font-semibold text-sm">
            M
          </div>
          <div>
            <span className="font-semibold text-[15px] text-[#0D0E10] tracking-tight block leading-tight">
              MindfulAI Flow
            </span>
            <span className="text-[11px] font-medium text-[#686B72] uppercase tracking-wider">
              {role === 'manager' ? 'Manager' : 'Developer'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-[#55585E] hover:bg-[#F2F3F5]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-[14px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#0D0E10] text-white'
                    : 'text-[#55585E] hover:bg-[#F2F3F5] hover:text-[#0D0E10]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-[#E2E4E8] space-y-2">
        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#ECEEEF] text-[#0D0E10] flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#0D0E10] truncate">
                {user?.name ?? 'User'}
              </p>
              <p className="text-[11px] text-[#686B72] truncate">{user?.email ?? ''}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="p-1.5 rounded-md text-[#55585E] hover:bg-[#F2F3F5] hover:text-[#0D0E10]"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#ECEEEF] text-[#0D0E10] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden h-14 px-4 bg-[#FFFFFF]/80 backdrop-blur-md border-b border-[#E2E4E8] flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-md text-[#0D0E10] hover:bg-[#F2F3F5]"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold text-[15px] text-[#0D0E10]">MindfulAI Flow</span>
          <div className="w-8 h-8 rounded-full bg-[#ECEEEF] text-[#0D0E10] flex items-center justify-center text-xs font-semibold">
            {initials}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
