/**
 * MindfulAI Flow - RoleBasedRoute
 * Restricts route access based on authenticated user's role.
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';

interface RoleBasedRouteProps {
  children?: React.ReactNode;
  roles: UserRole[];
}

export const RoleBasedRoute = ({ children, roles }: RoleBasedRouteProps): React.ReactNode => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    const fallback = user.role === 'manager' ? '/manager/dashboard' : '/developer/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <>{children ?? <Outlet />}</>;
};
