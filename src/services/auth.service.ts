/**
 * MindfulAI Flow - Auth Service
 * Real Supabase authentication and profile management.
 * Public signups always default to 'developer' (enforced by DB trigger).
 */

import { createClient } from '@supabase/supabase-js';
import { supabase } from './supabase';
import type { User, UserRole } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export interface SignUpCredentials {
  email: string;
  password: string;
  name: string;
}

export interface SignInCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
}

function mapProfileToUser(profile: {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar_url?: string | null;
}): User {
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    role: (profile.role === 'manager' ? 'manager' : 'developer') as UserRole,
    avatarUrl: profile.avatar_url ?? undefined,
  };
}

export const authService = {
  /**
   * Register a new user account.
   * Role is always defaulted to 'developer' by the database trigger.
   */
  signUp: async (credentials: SignUpCredentials): Promise<AuthResponse> => {
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email.trim(),
      password: credentials.password,
      options: {
        data: {
          name: credentials.name.trim(),
        },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Registration failed. Please try again.');

    const profile = await authService.getProfileById(data.user.id);
    if (profile) return { user: profile };

    return {
      user: {
        id: data.user.id,
        email: data.user.email ?? credentials.email.trim(),
        name: credentials.name.trim(),
        role: 'developer',
      },
    };
  },

  /**
   * Sign in an existing user with email and password.
   */
  signIn: async (credentials: SignInCredentials): Promise<AuthResponse> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Sign in failed. No user returned.');

    const profile = await authService.getProfileById(data.user.id);
    if (!profile) {
      throw new Error('User profile not found. Please contact an administrator.');
    }

    return { user: profile };
  },

  /**
   * Sign out the current user.
   */
  signOut: async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  /**
   * Send password reset email.
   */
  resetPassword: async (email: string): Promise<void> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) throw new Error(error.message);
  },

  /**
   * Fetch profile by user ID.
   */
  getProfileById: async (userId: string): Promise<User | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, name, role, avatar_url')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return null;
    return mapProfileToUser(data);
  },

  /**
   * Get the currently authenticated user and their profile.
   */
  getCurrentUser: async (): Promise<User | null> => {
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    if (error) throw new Error(error.message);
    if (!session?.user) return null;

    return authService.getProfileById(session.user.id);
  },

  /**
   * Update the current user's profile name.
   */
  updateProfile: async (userId: string, updates: { name: string }): Promise<User> => {
    const { data, error } = await supabase
      .from('profiles')
      .update({ name: updates.name.trim() })
      .eq('id', userId)
      .select('id, email, name, role, avatar_url')
      .single();

    if (error) throw new Error(error.message);
    return mapProfileToUser(data);
  },

  /**
   * Create a new developer account from Manager Team Management
   * without overwriting the currently signed-in manager's session.
   */
  createDeveloperAccount: async (credentials: SignUpCredentials): Promise<User> => {
    const isolatedClient = createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await isolatedClient.auth.signUp({
      email: credentials.email.trim(),
      password: credentials.password,
      options: {
        data: {
          name: credentials.name.trim(),
        },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Failed to create developer account.');

    return {
      id: data.user.id,
      email: data.user.email ?? credentials.email.trim(),
      name: credentials.name.trim(),
      role: 'developer',
    };
  },

  /**
   * List all workspace profiles (for team management and task assignment).
   */
  listProfiles: async (): Promise<User[]> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, name, role, avatar_url')
      .order('name', { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []).map(mapProfileToUser);
  },

  /**
   * Add a new team member profile.
   */
  createProfile: async (input: {
    name: string;
    email: string;
    role: UserRole;
  }): Promise<User> => {
    const { data, error } = await supabase
      .from('profiles')
      .insert({
        id: crypto.randomUUID(),
        name: input.name.trim(),
        email: input.email.trim(),
        role: input.role,
      })
      .select('id, email, name, role, avatar_url')
      .single();

    if (error) throw new Error(error.message);
    return mapProfileToUser(data);
  },

  /**
   * Update an existing team member's profile details.
   */
  updateMemberProfile: async (
    userId: string,
    updates: { name: string; email: string; role: UserRole }
  ): Promise<User> => {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        name: updates.name.trim(),
        email: updates.email.trim(),
        role: updates.role,
      })
      .eq('id', userId)
      .select('id, email, name, role, avatar_url')
      .single();

    if (error) throw new Error(error.message);
    return mapProfileToUser(data);
  },

  /**
   * Remove a team member profile.
   */
  deleteProfile: async (userId: string): Promise<void> => {
    const { error } = await supabase.from('profiles').delete().eq('id', userId);
    if (error) throw new Error(error.message);
  },
};
