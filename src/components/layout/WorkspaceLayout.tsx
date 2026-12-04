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
  MessageSquare,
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
  { label: 'Messages', to: '/manager/messages', icon: MessageSquare },
  { label: 'Settings', to: '/manager/settings', icon: Settings },
];

const DEVELOPER_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/developer/dashboard', icon: LayoutDashboard },
  { label: 'My Tasks', to: '/developer/tasks', icon: CheckSquare },
  { label: 'My Projects', to: '/developer/projects', icon: FolderKanban },
  { label: 'Messages', to: '/developer/messages', icon: MessageSquare },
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
    <div className="flex flex-col h-full bg-[#15121B] border-r border-[#292331]">
      {/* Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#292331]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#3979E8] flex items-center justify-center text-white shrink-0">
            <svg
              aria-hidden="true"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
              <circle cx="12" cy="5" r="1.5" fill="currentColor" />
              <circle cx="12" cy="19" r="1.5" fill="currentColor" />
              <circle cx="5" cy="12" r="1.5" fill="currentColor" />
              <circle cx="19" cy="12" r="1.5" fill="currentColor" />
              <path d="M12 6.5v3M12 14.5v3M6.5 12h3M14.5 12h3" />
            </svg>
          </div>
          <div>
            <span className="font-semibold text-[15px] text-[#F5F1F7] tracking-tight block leading-tight">
              MindfulAI <span className="text-[#3979E8]">Flow</span>
            </span>
            <span className="text-[11px] font-medium text-[#C9A2D0] uppercase tracking-wider">
              {role === 'manager' ? 'Manager' : 'Developer'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-[#B6ACBE] hover:bg-[#1D1924]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[14px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#C9A2D0]/15 text-[#F5F1F7] border border-[#C9A2D0]/30'
                    : 'text-[#B6ACBE] hover:bg-[#1D1924] hover:text-[#F5F1F7]'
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
      <div className="p-3 border-t border-[#292331] space-y-2">
        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#241F2C] border border-[#3B3447] text-[#E5C6DC] flex items-center justify-center text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#F5F1F7] truncate">
                {user?.name ?? 'User'}
              </p>
              <p className="text-[11px] text-[#B6ACBE] truncate">{user?.email ?? ''}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="p-1.5 rounded-md text-[#B6ACBE] hover:bg-[#1D1924] hover:text-[#F5F1F7]"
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
    <div className="min-h-screen bg-[#0C0A10] text-[#F5F1F7] flex">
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
        <header className="lg:hidden h-14 px-4 bg-[#15121B] border-b border-[#292331] flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-md text-[#F5F1F7] hover:bg-[#1D1924]"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold text-[15px] text-[#F5F1F7]">MindfulAI Flow</span>
          <div className="w-8 h-8 rounded-full bg-[#241F2C] border border-[#3B3447] text-[#E5C6DC] flex items-center justify-center text-xs font-semibold">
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
