-- MindfulAI Flow - Demo Seed Data
-- Run this in the Supabase SQL Editor AFTER:
--   1. Running supabase/migrations/001_initial_schema.sql
--   2. Creating at least one Manager user (and optionally Developer users) in Authentication -> Users.

DO $$
DECLARE
  v_manager_id UUID;
  v_dev_id UUID;
  v_proj_1 UUID;
  v_proj_2 UUID;
  v_proj_3 UUID;
  v_proj_4 UUID;
BEGIN
  -- 1. Pick an existing manager (fallback to any profile if none promoted yet)
  SELECT id INTO v_manager_id
  FROM public.profiles
  WHERE role = 'manager'
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_manager_id IS NULL THEN
    SELECT id INTO v_manager_id
    FROM public.profiles
    ORDER BY created_at ASC
    LIMIT 1;
  END IF;

  IF v_manager_id IS NULL THEN
    RAISE EXCEPTION 'No users found in public.profiles. Create a user in Authentication -> Users first.';
  END IF;

  -- 2. Pick a developer (fallback to manager if only 1 user exists)
  SELECT id INTO v_dev_id
  FROM public.profiles
  WHERE role = 'developer' AND id <> v_manager_id
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_dev_id IS NULL THEN
    v_dev_id := v_manager_id;
  END IF;

  -- 3. Insert Demo Projects
  INSERT INTO public.projects (name, description, status, owner_id, start_date, due_date)
  VALUES (
    'Enterprise SSO Rollout',
    'SAML 2.0 and OIDC enterprise single sign-on integration with role mapping and automated certificate validation.',
    'Active',
    v_manager_id,
    CURRENT_DATE - INTERVAL '20 days',
    CURRENT_DATE + INTERVAL '14 days'
  )
  RETURNING id INTO v_proj_1;

  INSERT INTO public.projects (name, description, status, owner_id, start_date, due_date)
  VALUES (
    'API Rate Limiter v2',
    'Distributed Redis token-bucket rate limiting across public gateway endpoints.',
    'Active',
    v_manager_id,
    CURRENT_DATE - INTERVAL '12 days',
    CURRENT_DATE + INTERVAL '18 days'
  )
  RETURNING id INTO v_proj_2;

  INSERT INTO public.projects (name, description, status, owner_id, start_date, due_date)
  VALUES (
    'Customer Analytics Dashboard',
    'Real-time usage telemetry, retention cohorts, and exportable executive reports.',
    'Active',
    v_manager_id,
    CURRENT_DATE - INTERVAL '25 days',
    CURRENT_DATE + INTERVAL '7 days'
  )
  RETURNING id INTO v_proj_3;

  INSERT INTO public.projects (name, description, status, owner_id, start_date, due_date)
  VALUES (
    'Design System v3 Migration',
    'Unified Tailwind v4 tokens, accessible form primitives, and dark-mode contrast audit.',
    'Completed',
    v_manager_id,
    CURRENT_DATE - INTERVAL '45 days',
    CURRENT_DATE - INTERVAL '5 days'
  )
  RETURNING id INTO v_proj_4;

  -- 4. Insert Project Memberships
  INSERT INTO public.project_members (project_id, user_id)
  VALUES
    (v_proj_1, v_manager_id),
    (v_proj_1, v_dev_id),
    (v_proj_2, v_manager_id),
    (v_proj_2, v_dev_id),
    (v_proj_3, v_manager_id),
    (v_proj_3, v_dev_id),
    (v_proj_4, v_manager_id),
    (v_proj_4, v_dev_id)
  ON CONFLICT DO NOTHING;

  -- 5. Insert Demo Tasks (mix of todo, in_progress, review, done, and overdue)
  INSERT INTO public.tasks (project_id, title, description, status, priority, assignee_id, reporter_id, due_date)
  VALUES
    (v_proj_1, 'Configure SAML metadata parser', 'Validate IdP XML certificates and extract assertion URLs.', 'done', 'high', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '4 days'),
    (v_proj_1, 'Implement OIDC callback handler', 'Handle state/nonce verification and token exchange.', 'done', 'high', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '2 days'),
    (v_proj_1, 'Add role-mapping admin UI', 'Allow workspace admins to map IdP groups to MindfulAI roles.', 'in_progress', 'urgent', v_dev_id, v_manager_id, CURRENT_DATE + INTERVAL '3 days'),
    (v_proj_1, 'Write SSO integration tests', 'End-to-end test suite for SAML and OIDC login flows.', 'todo', 'medium', v_dev_id, v_manager_id, CURRENT_DATE + INTERVAL '8 days'),

    (v_proj_2, 'Design Redis token-bucket Lua script', 'Atomic rate-limit check and decrement.', 'done', 'high', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '3 days'),
    (v_proj_2, 'Add X-RateLimit response headers', 'Include Remaining, Limit, and Reset headers on all API routes.', 'review', 'medium', v_dev_id, v_manager_id, CURRENT_DATE + INTERVAL '2 days'),
    (v_proj_2, 'Load-test gateway at 10k RPS', 'Verify p99 latency stays under 15ms.', 'in_progress', 'urgent', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '1 day'),

    (v_proj_3, 'Build cohort retention SQL view', 'Weekly active user retention materialized view.', 'done', 'medium', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '6 days'),
    (v_proj_3, 'Implement CSV & PDF report export', 'Background job for exporting executive summaries.', 'in_progress', 'high', v_dev_id, v_manager_id, CURRENT_DATE + INTERVAL '4 days'),
    (v_proj_3, 'Add date-range filter to charts', 'Support 7d, 30d, and 90d presets.', 'todo', 'low', v_dev_id, v_manager_id, CURRENT_DATE + INTERVAL '6 days'),

    (v_proj_4, 'Audit button & input contrast ratios', 'Ensure WCAG AA compliance across all surfaces.', 'done', 'medium', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '10 days'),
    (v_proj_4, 'Migrate legacy CSS variables to Tailwind v4', 'Remove deprecated stylesheets and verify bundle size.', 'done', 'low', v_dev_id, v_manager_id, CURRENT_DATE - INTERVAL '6 days');
END $$;
