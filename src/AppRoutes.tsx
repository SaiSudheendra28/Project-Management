/**
 * MindfulAI Flow - Application Routes
 * React Router configuration with Manager and Developer workspace routes.
 * Authentication integration pending Supabase setup.
 */

import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { RoleBasedRoute } from '@/components/layout/RoleBasedRoute';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';

import Login from '@/pages/auth/Login';

// Manager pages (1-7)
import { ManagerDashboard } from '@/pages/manager/ManagerDashboard';
import { ManagerProjects } from '@/pages/manager/ManagerProjects';
import { ManagerProjectDetails } from '@/pages/manager/ManagerProjectDetails';
import { ManagerTasks } from '@/pages/manager/ManagerTasks';
import { ManagerTaskDetails } from '@/pages/manager/ManagerTaskDetails';
import { ManagerTeam } from '@/pages/manager/ManagerTeam';
import { ManagerSettings } from '@/pages/manager/ManagerSettings';

// Developer pages (8-12)
import { DeveloperDashboard } from '@/pages/developer/DeveloperDashboard';
import { DeveloperTasks } from '@/pages/developer/DeveloperTasks';
import { DeveloperTaskDetails } from '@/pages/developer/DeveloperTaskDetails';
import { DeveloperProjects } from '@/pages/developer/DeveloperProjects';
import { DeveloperSettings } from '@/pages/developer/DeveloperSettings';
import { MessagesPage } from '@/pages/shared/MessagesPage';

const router = createBrowserRouter([
  // Public auth routes
  { path: '/login', element: <Login /> },

  // Protected workspace routes
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <Navigate to="/manager/dashboard" replace /> },

      // Manager workspace
      {
        path: 'manager',
        element: (
          <RoleBasedRoute roles={['manager']}>
            <WorkspaceLayout role="manager" />
          </RoleBasedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <ManagerDashboard /> },
          { path: 'projects', element: <ManagerProjects /> },
          { path: 'projects/:projectId', element: <ManagerProjectDetails /> },
          { path: 'tasks', element: <ManagerTasks /> },
          { path: 'tasks/:taskId', element: <ManagerTaskDetails /> },
          { path: 'team', element: <ManagerTeam /> },
          { path: 'messages', element: <MessagesPage /> },
          { path: 'settings', element: <ManagerSettings /> },
        ],
      },

      // Developer workspace
      {
        path: 'developer',
        element: (
          <RoleBasedRoute roles={['developer']}>
            <WorkspaceLayout role="developer" />
          </RoleBasedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <DeveloperDashboard /> },
          { path: 'tasks', element: <DeveloperTasks /> },
          { path: 'tasks/:taskId', element: <DeveloperTaskDetails /> },
          { path: 'projects', element: <DeveloperProjects /> },
          { path: 'messages', element: <MessagesPage /> },
          { path: 'settings', element: <DeveloperSettings /> },
        ],
      },
    ],
  },

  { path: '*', element: <Navigate to="/login" replace /> },
]);

export default router;
