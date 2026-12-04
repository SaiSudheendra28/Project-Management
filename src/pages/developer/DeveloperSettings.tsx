/**
 * MindfulAI Flow - Developer Settings (12._dev_settings)
 */

import { useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/auth.service';

export function DeveloperSettings() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) return;
    try {
      setSaving(true);
      setError(null);
      await authService.updateProfile(user.id, { name });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#F5F1F7]">
          Developer Settings
        </h1>
        <p className="text-[14px] text-[#B6ACBE] mt-1">
          Manage your personal profile details.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30 text-[14px]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-[#1D1925] border border-[#292331] shadow-sm rounded-[16px] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#17141D] border border-[#292331] text-[14px] text-[#F5F1F7] focus:outline-none focus:border-[#C9A2D0]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#F5F1F7] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user?.email ?? ''}
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#241F2C] border border-[#292331] text-[14px] text-[#B6ACBE] cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#292331] flex items-center justify-between">
          <span className="text-[13px] text-[#4ADE80] font-medium">
            {saved ? 'Profile updated successfully.' : ''}
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#C9A2D0] text-[#0C0A10] text-[13px] font-semibold hover:bg-[#D8B4CE] transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
