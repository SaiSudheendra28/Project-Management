/**
 * MindfulAI Flow - Temporary Mock Data
 *
 * Placeholder data used until Supabase integration is completed.
 * Clearly separated from UI components so it can be replaced with real
 * service calls later. Do NOT present this as real backend data.
 */

import type { Project, Task, User } from '@/types'

export interface MockUser extends User {
  initials: string
}

export interface MockProject extends Project {
  totalTasks: number
  completedTasks: number
  status: 'Active' | 'Completed'
  dueDate: string
  startDate: string
  progress: number
}

export interface MockTask extends Task {
  projectName: string
  assigneeName: string
  assigneeInitials: string
}

export const MOCK_CURRENT_USER: MockUser = {
  id: 'user-1',
  name: 'Alex Rivera',
  email: 'alex.rivera@mindfulai.io',
  role: 'manager',
  avatarUrl: undefined,
  initials: 'AR',
}

export const MOCK_DEVELOPER_USER: MockUser = {
  id: 'user-2',
  name: 'Jordan Vance',
  email: 'jordan.vance@mindfulai.io',
  role: 'developer',
  avatarUrl: undefined,
  initials: 'JV',
}

export const MOCK_PROJECTS: MockProject[] = [
  {
    id: 'proj-1',
    name: 'Enterprise SSO Rollout',
    description:
      'SAML 2.0 and OIDC enterprise single sign-on integration with role mapping and automated certificate validation.',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-2', 'user-3'],
    createdAt: '2026-11-02T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    startDate: 'Nov 02, 2026',
    dueDate: 'Dec 18, 2026',
    status: 'Active',
    totalTasks: 6,
    completedTasks: 3,
    progress: 50,
  },
  {
    id: 'proj-2',
    name: 'API Rate Limiter v2',
    description:
      'Distributed Redis token-bucket rate limiting across public gateway endpoints.',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-2'],
    createdAt: '2026-11-10T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    startDate: 'Nov 10, 2026',
    dueDate: 'Dec 22, 2026',
    status: 'Active',
    totalTasks: 5,
    completedTasks: 2,
    progress: 40,
  },
  {
    id: 'proj-3',
    name: 'Customer Telemetry Pipeline',
    description:
      'Real-time event ingestion and aggregation worker for workspace usage metrics.',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-3'],
    createdAt: '2026-11-16T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    startDate: 'Nov 16, 2026',
    dueDate: 'Jan 09, 2027',
    status: 'Active',
    totalTasks: 4,
    completedTasks: 2,
    progress: 50,
  },
  {
    id: 'proj-4',
    name: 'Billing Webhook Engine',
    description:
      'Idempotent Stripe webhook processor with automated retry queue.',
    ownerId: 'user-1',
    memberIds: ['user-1'],
    createdAt: '2026-10-05T00:00:00Z',
    updatedAt: '2026-11-25T00:00:00Z',
    startDate: 'Oct 05, 2026',
    dueDate: 'Nov 25, 2026',
    status: 'Completed',
    totalTasks: 3,
    completedTasks: 3,
    progress: 100,
  },
]

export const MOCK_TEAM_MEMBERS: MockUser[] = [
  {
    id: 'user-2',
    name: 'Jordan Vance',
    email: 'jordan.vance@mindfulai.io',
    role: 'developer',
    avatarUrl: undefined,
    initials: 'JV',
  },
  {
    id: 'user-3',
    name: 'Maya Lin',
    email: 'maya.lin@mindfulai.io',
    role: 'developer',
    avatarUrl: undefined,
    initials: 'ML',
  },
  {
    id: 'user-4',
    name: 'Devon Brooks',
    email: 'devon.brooks@mindfulai.io',
    role: 'developer',
    avatarUrl: undefined,
    initials: 'DB',
  },
  {
    id: 'user-5',
    name: 'Priya Nair',
    email: 'priya.nair@mindfulai.io',
    role: 'developer',
    avatarUrl: undefined,
    initials: 'PN',
  },
  {
    id: 'user-6',
    name: 'Lucas Meyer',
    email: 'lucas.meyer@mindfulai.io',
    role: 'developer',
    avatarUrl: undefined,
    initials: 'LM',
  },
]

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------
export const MOCK_TASKS: MockTask[] = [
  {
    id: 'task-1',
    projectId: 'proj-1',
    title: 'Configure SAML Metadata Parser',
    description:
      'Implement XML schema validation and signature verification for enterprise IdP metadata uploads (Okta, Azure AD, OneLogin). Must reject expired X.509 certificates and log parsing errors to audit stream.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'user-2',
    reporterId: 'user-1',
    dueDate: '2026-11-28',
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-28T00:00:00Z',
    projectName: 'Enterprise SSO Rollout',
    assigneeName: 'Jordan Vance',
    assigneeInitials: 'JV',
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    title: 'Implement OIDC Token Refresh',
    description:
      'Add OIDC refresh-token lifecycle management with secure storage and rotation.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'user-2',
    reporterId: 'user-1',
    dueDate: '2026-12-08',
    createdAt: '2026-11-18T00:00:00Z',
    updatedAt: '2026-11-18T00:00:00Z',
    projectName: 'Enterprise SSO Rollout',
    assigneeName: 'Jordan Vance',
    assigneeInitials: 'JV',
  },
  {
    id: 'task-3',
    projectId: 'proj-1',
    title: 'Verify Tenant Role Claims',
    description:
      'Validate tenant-level role claim mapping from IdP assertions.',
    status: 'done',
    priority: 'medium',
    assigneeId: 'user-2',
    reporterId: 'user-1',
    dueDate: '2026-11-20',
    createdAt: '2026-11-06T00:00:00Z',
    updatedAt: '2026-11-20T00:00:00Z',
    projectName: 'Enterprise SSO Rollout',
    assigneeName: 'Jordan Vance',
    assigneeInitials: 'JV',
  },
  {
    id: 'task-4',
    projectId: 'proj-1',
    title: 'Schema Migration for Event Batches',
    description:
      'Migrate event-batch schema to support telemetry payloads.',
    status: 'done',
    priority: 'low',
    assigneeId: 'user-3',
    reporterId: 'user-1',
    dueDate: '2026-11-27',
    createdAt: '2026-11-17T00:00:00Z',
    updatedAt: '2026-11-27T00:00:00Z',
    projectName: 'Customer Telemetry Pipeline',
    assigneeName: 'Maya Lin',
    assigneeInitials: 'ML',
  },
  {
    id: 'task-5',
    projectId: 'proj-2',
    title: 'Benchmark Burst Thresholds',
    description:
      'Benchmark Redis burst thresholds across gateway endpoints.',
    status: 'todo',
    priority: 'high',
    assigneeId: 'user-4',
    reporterId: 'user-1',
    dueDate: '2026-11-30',
    createdAt: '2026-11-12T00:00:00Z',
    updatedAt: '2026-11-12T00:00:00Z',
    projectName: 'API Rate Limiter v2',
    assigneeName: 'Devon Brooks',
    assigneeInitials: 'DB',
  },
  {
    id: 'task-6',
    projectId: 'proj-2',
    title: 'Add Redis Fallback Circuit Breaker',
    description:
      'Add circuit breaker around Redis with fallback to in-memory store.',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'user-2',
    reporterId: 'user-1',
    dueDate: '2026-12-14',
    createdAt: '2026-11-22T00:00:00Z',
    updatedAt: '2026-11-22T00:00:00Z',
    projectName: 'API Rate Limiter v2',
    assigneeName: 'Jordan Vance',
    assigneeInitials: 'JV',
  },
]

// ---------------------------------------------------------------------------
// Helper filters (mock, to be replaced by service calls)
// ---------------------------------------------------------------------------
export const getTasksByProject = (projectId: string) =>
  MOCK_TASKS.filter((t) => t.projectId === projectId)

export const getTasksByAssignee = (assigneeId: string) =>
  MOCK_TASKS.filter((t) => t.assigneeId === assigneeId)

export const getProjectById = (id: string) =>
  MOCK_PROJECTS.find((p) => p.id === id)

export const getUserById = (id: string) =>
  [...MOCK_TEAM_MEMBERS, MOCK_CURRENT_USER].find((u) => u.id === id)

