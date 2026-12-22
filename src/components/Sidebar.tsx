import {
  Bookmark,
  CheckCheck,
  CheckCircle2,
  Layers,
  Link2,
  Megaphone,
  MessageSquarePlus,
  Moon,
  Pin,
  Search,
  Settings,
  Sun,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { filterAndSortChats, formatTimeArabic } from '../utils/chatLogic';
import type { Chat, ChatFolder, UserProfile } from '../types';

interface SidebarProps {
  profile: UserProfile;
  chats: Chat[];
  activeChatId: string | null;
  folder: ChatFolder;
  searchQuery: string;
  theme: 'light' | 'dark';
  onFolderChange: (folder: ChatFolder) => void;
  onSearchChange: (q: string) => void;
  onSelectChat: (chatId: string) => void;
  onOpenNewChat: (tab: 'group' | 'channel' | 'direct' | 'join') => void;
  onOpenLayersStudio: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  onOpenSaved: () => void;
}

const FOLDERS: Array<{ id: ChatFolder; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'direct', label: 'فردية' },
  { id: 'group', label: 'مجموعات' },
  { id: 'channel', label: 'قنوات' },
  { id: 'unread', label: 'غير مقروء' },
];

export function Sidebar({
  profile,
  chats,
  activeChatId,
  folder,
  searchQuery,
  theme,
  onFolderChange,
  onSearchChange,
  onSelectChat,
  onOpenNewChat,
  onOpenLayersStudio,
  onOpenSettings,
  onToggleTheme,
  onOpenSaved,
}: SidebarProps) {
  const filtered = filterAndSortChats(chats, folder, searchQuery);
  const unreadTotal = chats.reduce((sum, c) => sum + c.unreadCount, 0);
  const groupCount = chats.filter((c) => c.type === 'group').length;

  return (
    <aside className="flex h-full w-full md:w-[360px] lg:w-[400px] shrink-0 bg-white dark:bg-[#17212B] border-l border-[#E4E8EC] dark:border-[#242F3D]">
      {/* Slim icon rail (desktop) */}
      <nav
        aria-label="التنقل السريع"
        className="hidden sm:flex flex-col items-center justify-between w-[64px] shrink-0 py-3 bg-[#F4F6F8] dark:bg-[#0E1621] border-l border-[#E4E8EC] dark:border-[#242F3D]"
      >
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="الملف الشخصي والإعدادات"
            className="mb-2 rounded-full ring-2 ring-transparent hover:ring-[#2481CC]/40 transition-all"
          >
            <Avatar
              name={profile.name}
              src={profile.avatarUrl}
              color={profile.avatarColor}
              size="sm"
            />
          </button>

          <button
            type="button"
            onClick={() => onFolderChange('all')}
            aria-label="جميع المحادثات"
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
              folder === 'all'
                ? 'bg-[#2481CC] text-white'
                : 'text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <MessageSquarePlus className="h-5 w-5" />
            {unreadTotal > 0 && folder !== 'all' && (
              <span className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-[#2481CC]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onFolderChange('group')}
            aria-label="المجموعات"
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
              folder === 'group'
                ? 'bg-[#2481CC] text-white'
                : 'text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Users className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => onFolderChange('channel')}
            aria-label="القنوات"
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
              folder === 'channel'
                ? 'bg-[#2481CC] text-white'
                : 'text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Megaphone className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onOpenLayersStudio}
            aria-label="محرر الطبقات والملصقات"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Layers className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onOpenSaved}
            aria-label="الرسائل المحفوظة"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Bookmark className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="الإعدادات"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#54656F] dark:text-[#8A9AA9] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Main chat list column */}
      <div className="flex flex-col flex-1 min-w-0 h-full">
        {/* Top brand & quick actions */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <h1 className="font-display text-xl font-bold tracking-tight text-[#17212B] dark:text-[#F5F5F5] whitespace-nowrap">
            سحاب
          </h1>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onOpenNewChat('join')}
              aria-label="الانضمام إلى مجموعة برابط"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
            >
              <Link2 className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenLayersStudio}
              aria-label="فتح محرر الطبقات"
              className="sm:hidden flex h-9 w-9 items-center justify-center rounded-full text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
            >
              <Layers className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="sm:hidden flex h-9 w-9 items-center justify-center rounded-full text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="فتح الإعدادات"
              className="sm:hidden flex h-9 w-9 items-center justify-center rounded-full text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onOpenNewChat('group')}
              aria-label="إنشاء مجموعة أو محادثة جديدة"
              className="flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#2481CC] hover:bg-[#1E70B3] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Users className="h-3.5 w-3.5" />
              <span>مجموعة جديدة</span>
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="px-3 pb-2">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-3 h-4 w-4 text-[#8B9AA7]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="بحث في المحادثات والمجموعات..."
              aria-label="البحث في المحادثات والمجموعات"
              className="w-full h-10 ps-9 pe-8 rounded-xl bg-[#F0F2F5] dark:bg-[#242F3D] text-sm text-[#17212B] dark:text-[#F5F5F5] placeholder:text-[#7D8B99] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/35 transition-shadow"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح نص البحث"
                className="absolute end-2 flex h-6 w-6 items-center justify-center rounded-full text-[#8B9AA7] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Segmented folder tabs */}
        <div
          role="tablist"
          aria-label="مجلدات المحادثات"
          className="flex items-center gap-1 px-3 pb-2 border-b border-[#E4E8EC] dark:border-[#242F3D] overflow-x-auto custom-scroll"
        >
          {FOLDERS.map((tab) => {
            const isActive = folder === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFolderChange(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-[#2481CC]/12 text-[#2481CC] dark:bg-[#2481CC]/20 dark:text-[#6AB3F3]'
                    : 'text-[#6B7C8C] dark:text-[#8A9AA9] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]'
                }`}
              >
                {tab.label}
                {tab.id === 'unread' && unreadTotal > 0 ? ` (${unreadTotal})` : ''}
                {tab.id === 'group' && groupCount > 0 ? ` (${groupCount})` : ''}
              </button>
            );
          })}
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto custom-scroll divide-y divide-[#F0F2F5] dark:divide-[#1E2A36]/70">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Search className="h-9 w-9 text-[#A0AEB9] mb-3" />
              <p className="text-sm font-medium text-[#17212B] dark:text-[#F5F5F5] mb-1">
                لا توجد محادثات مطابقة
              </p>
              <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] mb-4">
                جرّب البحث بكلمة أخرى أو إنشاء مجموعة جديدة.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onFolderChange('all');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#D4DBE2] dark:border-[#324152] text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#F4F6F8] dark:hover:bg-[#232E3C]"
                >
                  عرض الكل
                </button>
                <button
                  type="button"
                  onClick={() => onOpenNewChat('group')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#2481CC] text-white hover:bg-[#1E70B3]"
                >
                  إنشاء مجموعة
                </button>
              </div>
            </div>
          ) : (
            filtered.map((chat) => {
              const isSelected = chat.id === activeChatId;
              const lastMsg = chat.messages[chat.messages.length - 1];
              const timeStr = formatTimeArabic(chat.lastMessageAt);

              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-start transition-colors ${
                    isSelected
                      ? 'bg-[#2481CC]/12 dark:bg-[#2B5278]/55'
                      : 'hover:bg-[#F4F6F8] dark:hover:bg-[#202B36]'
                  }`}
                >
                  <Avatar
                    name={chat.title}
                    src={chat.avatarUrl}
                    color={chat.avatarColor}
                    size="md"
                    type={chat.type}
                    isOnline={chat.isOnline}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <div className="flex items-center gap-1 min-w-0">
                        {chat.type === 'group' && (
                          <Users className="h-3.5 w-3.5 shrink-0 text-[#6B7C8C] dark:text-[#8A9AA9]" />
                        )}
                        {chat.type === 'channel' && (
                          <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#6B7C8C] dark:text-[#8A9AA9]" />
                        )}
                        <span className="text-[14.5px] font-semibold text-[#17212B] dark:text-[#F5F5F5] truncate">
                          {chat.title}
                        </span>
                        {chat.isVerified && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2481CC] dark:text-[#6AB3F3]" />
                        )}
                        {chat.muted && (
                          <VolumeX className="h-3 w-3 shrink-0 text-[#9AA8B5]" />
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {lastMsg?.isOutgoing && (
                          <CheckCheck className="h-3.5 w-3.5 text-[#4FAE4E] dark:text-[#6AB3F3]" />
                        )}
                        <span className="text-[11px] text-[#7D8B99] dark:text-[#8A9AA9] tabular-nums">
                          {timeStr}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] text-[#6B7C8C] dark:text-[#8A9AA9] truncate">
                        {chat.draft ? (
                          <>
                            <span className="text-[#DC2626] font-medium">مسودة: </span>
                            {chat.draft}
                          </>
                        ) : chat.lastMessageSender && chat.type === 'group' ? (
                          <>
                            <span className="text-[#17212B] dark:text-[#D5DEE6] font-medium">
                              {chat.lastMessageSender.split(' ')[0]}:{' '}
                            </span>
                            {chat.lastMessagePreview}
                          </>
                        ) : (
                          chat.lastMessagePreview
                        )}
                      </p>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {chat.pinned && (
                          <Pin className="h-3.5 w-3.5 text-[#8B9AA7] rotate-45" aria-label="محادثة مثبتة" />
                        )}
                        {chat.unreadCount > 0 && (
                          <span
                            className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold text-white tabular-nums ${
                              chat.muted ? 'bg-[#9AA8B5] dark:bg-[#4E6172]' : 'bg-[#2481CC]'
                            }`}
                          >
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
