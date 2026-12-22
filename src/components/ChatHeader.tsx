import {
  ArrowRight,
  CheckCircle2,
  Info,
  Pin,
  Search,
  Share2,
  VolumeX,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import type { Chat, Message } from '../types';

interface ChatHeaderProps {
  chat: Chat;
  pinnedMessage?: Message;
  isInfoOpen: boolean;
  isSearchOpen: boolean;
  searchQuery: string;
  onBackMobile: () => void;
  onToggleInfo: () => void;
  onToggleSearch: () => void;
  onSearchChange: (q: string) => void;
  onOpenShare: () => void;
  onJumpToPinned: (messageId: string) => void;
  onUnpinMessage: (messageId: string) => void;
}

export function ChatHeader({
  chat,
  pinnedMessage,
  isInfoOpen,
  isSearchOpen,
  searchQuery,
  onBackMobile,
  onToggleInfo,
  onToggleSearch,
  onSearchChange,
  onOpenShare,
  onJumpToPinned,
  onUnpinMessage,
}: ChatHeaderProps) {
  const subtitle = (() => {
    if (chat.type === 'saved') return 'مساحة تخزين شخصية';
    if (chat.type === 'channel') return `${chat.members.length} مشترك`;
    if (chat.type === 'group') return `${chat.members.length} أعضاء`;
    return chat.isOnline ? 'متصل الآن' : 'آخر ظهور قريباً';
  })();

  const isShareable = chat.type === 'group' || chat.type === 'channel';

  return (
    <header className="shrink-0 bg-white dark:bg-[#17212B] border-b border-[#E4E8EC] dark:border-[#242F3D] z-10">
      <div className="flex items-center justify-between gap-3 px-3 sm:px-4 h-14">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="العودة إلى قائمة المحادثات"
            className="md:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleInfo}
            aria-label={`عرض معلومات ${chat.title}`}
            className="flex items-center gap-2.5 min-w-0 text-start rounded-lg py-1 px-1 hover:bg-[#F4F6F8] dark:hover:bg-[#232E3C]/60 transition-colors"
          >
            <Avatar
              name={chat.title}
              src={chat.avatarUrl}
              color={chat.avatarColor}
              size="sm"
              type={chat.type}
              isOnline={chat.isOnline}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[15px] font-semibold text-[#17212B] dark:text-[#F5F5F5] truncate leading-snug py-0.5">
                  {chat.title}
                </h2>
                {chat.isVerified && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2481CC] dark:text-[#5288C1]" />
                )}
                {chat.muted && (
                  <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#8B9AA7]" aria-label="محادثة مكتومة" />
                )}
              </div>
              <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] truncate leading-tight tabular-nums">
                {subtitle}
              </p>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isShareable && (
            <button
              type="button"
              onClick={onOpenShare}
              aria-label="مشاركة رابط المجموعة"
              className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-[#2481CC] dark:text-[#6AB3F3] bg-[#2481CC]/8 dark:bg-[#2481CC]/15 hover:bg-[#2481CC]/15 dark:hover:bg-[#2481CC]/25 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">مشاركة</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSearch}
            aria-label="البحث داخل المحادثة"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isSearchOpen
                ? 'bg-[#2481CC]/12 text-[#2481CC] dark:text-[#6AB3F3]'
                : 'text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]'
            }`}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleInfo}
            aria-label="تفاصيل المحادثة والأعضاء"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isInfoOpen
                ? 'bg-[#2481CC]/12 text-[#2481CC] dark:text-[#6AB3F3]'
                : 'text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]'
            }`}
          >
            <Info className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      {isSearchOpen && (
        <div className="flex items-center gap-2 px-4 py-2 border-t border-[#E4E8EC] dark:border-[#242F3D] bg-[#F8FAFC] dark:bg-[#131C26]">
          <Search className="h-4 w-4 text-[#6B7C8C] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث في رسائل هذه المحادثة..."
            aria-label="نص البحث داخل المحادثة"
            autoFocus
            className="flex-1 bg-transparent text-sm text-[#17212B] dark:text-[#F5F5F5] placeholder:text-[#8B9AA7] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="text-xs text-[#2481CC] hover:underline whitespace-nowrap shrink-0"
            >
              مسح
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSearch}
            aria-label="إغلاق البحث"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#6B7C8C] hover:bg-[#E4E8EC]/60 dark:hover:bg-[#232E3C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {pinnedMessage && (
        <div className="flex items-center justify-between gap-2 px-4 py-1.5 border-t border-[#E4E8EC] dark:border-[#242F3D] bg-white dark:bg-[#17212B]">
          <button
            type="button"
            onClick={() => onJumpToPinned(pinnedMessage.id)}
            className="flex items-center gap-2 min-w-0 flex-1 text-start"
          >
            <Pin className="h-3.5 w-3.5 shrink-0 text-[#2481CC] dark:text-[#6AB3F3]" />
            <div className="min-w-0 flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-[#2481CC] dark:text-[#6AB3F3] whitespace-nowrap shrink-0">
                رسالة مثبتة
              </span>
              <span className="text-[#8B9AA7]" aria-hidden="true">·</span>
              <span className="text-[#54656F] dark:text-[#B4C1CD] truncate">
                {pinnedMessage.text || pinnedMessage.svgTitle || 'وسائط'}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onUnpinMessage(pinnedMessage.id)}
            aria-label="إلغاء تثبيت الرسالة"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#8B9AA7] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] hover:text-[#17212B] dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  );
}
