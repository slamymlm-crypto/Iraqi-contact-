import { useState } from 'react';
import { Moon, RotateCcw, Sun, X } from 'lucide-react';
import { Avatar } from './Avatar';
import type { AppSettings, FontScale, UserProfile, WallpaperTheme } from '../types';

interface SettingsModalProps {
  profile: UserProfile;
  settings: AppSettings;
  onClose: () => void;
  onSaveProfile: (profile: UserProfile) => void;
  onUpdateSettings: (settings: AppSettings) => void;
  onResetDemoData: () => void;
}

const WALLPAPERS: Array<{ id: WallpaperTheme; label: string; preview: string }> = [
  { id: 'classic', label: 'أزرق كلاسيكي', preview: 'linear-gradient(135deg,#DCEAF2,#E4F0E8)' },
  { id: 'sage', label: 'أخضر هادئ', preview: 'linear-gradient(135deg,#D7E7DC,#E7F0E6)' },
  { id: 'sand', label: 'رملي دافئ', preview: 'linear-gradient(135deg,#EFE9DE,#E7DFD0)' },
  { id: 'minimal', label: 'لون بسيط', preview: 'linear-gradient(135deg,#EEF2F5,#E6ECF0)' },
];

const FONT_SCALES: Array<{ id: FontScale; label: string }> = [
  { id: 'small', label: 'صغير' },
  { id: 'normal', label: 'متوسط' },
  { id: 'large', label: 'كبير' },
];

export function SettingsModal({
  profile,
  settings,
  onClose,
  onSaveProfile,
  onUpdateSettings,
  onResetDemoData,
}: SettingsModalProps) {
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      name: name.trim() || profile.name,
      username: username.trim().replace(/^@/, '') || profile.username,
      bio: bio.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="الإعدادات والملف الشخصي"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E4E8EC] dark:border-[#242F3D]">
          <h2 className="font-display text-lg font-bold text-[#17212B] dark:text-[#F5F5F5]">
            الإعدادات والملف الشخصي
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7C8C] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {/* Profile */}
          <div className="flex items-center gap-3.5">
            <Avatar
              name={name || profile.name}
              src={profile.avatarUrl}
              color={profile.avatarColor}
              size="lg"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label="الاسم الكامل"
                placeholder="الاسم الكامل"
                className="w-full h-9 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm font-medium text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
              />
              <input
                type="text"
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-label="اسم المستخدم"
                placeholder="username"
                className="w-full h-8 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-xs font-mono text-[#54656F] dark:text-[#B4C1CD] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-bio" className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-1">
              النبذة التعريفية
            </label>
            <textarea
              id="profile-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40 resize-none"
            />
          </div>

          {/* Theme toggle */}
          <div className="space-y-2 pt-2 border-t border-[#F0F2F5] dark:border-[#242F3D]">
            <span className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
              المظهر
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                className={`flex items-center justify-center gap-2 h-10 rounded-xl border text-xs font-semibold transition-colors ${
                  settings.theme === 'light'
                    ? 'border-[#2481CC] bg-[#2481CC]/10 text-[#2481CC]'
                    : 'border-[#E4E8EC] dark:border-[#242F3D] text-[#54656F] dark:text-[#B4C1CD]'
                }`}
              >
                <Sun className="h-4 w-4" />
                <span>الوضع النهاري</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                className={`flex items-center justify-center gap-2 h-10 rounded-xl border text-xs font-semibold transition-colors ${
                  settings.theme === 'dark'
                    ? 'border-[#2481CC] bg-[#2481CC]/20 text-[#6AB3F3]'
                    : 'border-[#E4E8EC] dark:border-[#242F3D] text-[#54656F] dark:text-[#B4C1CD]'
                }`}
              >
                <Moon className="h-4 w-4" />
                <span>الوضع الليلي</span>
              </button>
            </div>
          </div>

          {/* Wallpaper */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
              خلفية المحادثات
            </span>
            <div className="grid grid-cols-2 gap-2">
              {WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, wallpaper: wp.id })}
                  className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs font-medium transition-colors ${
                    settings.wallpaper === wp.id
                      ? 'border-[#2481CC] bg-[#2481CC]/8 text-[#2481CC] dark:text-[#6AB3F3]'
                      : 'border-[#E4E8EC] dark:border-[#242F3D] text-[#17212B] dark:text-[#F5F5F5]'
                  }`}
                >
                  <span
                    className="h-6 w-6 rounded-md shrink-0 border border-black/10"
                    style={{ background: wp.preview }}
                  />
                  <span>{wp.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Font scale */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
              حجم خط الرسائل
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621]">
              {FONT_SCALES.map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, fontScale: fs.id })}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    settings.fontScale === fs.id
                      ? 'bg-white dark:bg-[#1E2C3A] text-[#2481CC] dark:text-[#6AB3F3] shadow-sm'
                      : 'text-[#6B7C8C] dark:text-[#8A9AA9]'
                  }`}
                >
                  {fs.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#F0F2F5] dark:border-[#242F3D]">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DC2626] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>استعادة المحادثات الافتراضية</span>
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#54656F] dark:text-[#B4C1CD] hover:bg-black/5 dark:hover:bg-white/5"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2481CC] hover:bg-[#1E70B3] text-white"
            >
              حفظ التغييرات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
