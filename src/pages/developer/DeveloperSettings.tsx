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
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-tight text-[#0D0E10]">
          Developer Settings
        </h1>
        <p className="text-[14px] text-[#55585E] mt-1">
          Manage your personal profile details.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-[12px] bg-[#FFEDEA] text-[#690005] text-[14px]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-[#FFFFFF]/80 backdrop-blur-md border border-[#FFFFFF] shadow-sm rounded-[16px] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-[#0D0E10] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#F5F6F8] border border-[#E2E4E8] text-[14px] text-[#0D0E10] focus:outline-none focus:border-[#0D0E10]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#0D0E10] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user?.email ?? ''}
              className="w-full px-3.5 py-2 rounded-[10px] bg-[#ECEEEF] border border-[#E2E4E8] text-[14px] text-[#686B72] cursor-not-allowed"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E4E8] flex items-center justify-between">
          <span className="text-[13px] text-[#006D30] font-medium">
            {saved ? 'Profile updated successfully.' : ''}
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0D0E10] text-white text-[13px] font-medium hover:bg-[#27292D] transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
