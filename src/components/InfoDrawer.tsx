import { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  Bell,
  BellOff,
  Check,
  Copy,
  Link2,
  LogOut,
  Share2,
  Shield,
  Trash2,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { buildInviteUrl } from '../utils/chatLogic';
import type { Chat, Contact } from '../types';

interface InfoDrawerProps {
  chat: Chat;
  contacts: Contact[];
  onClose: () => void;
  onToggleMute: () => void;
  onOpenShare: () => void;
  onAddMembers: (contactIds: string[]) => void;
  onToggleAdmin: (memberId: string) => void;
  onRemoveMember: (memberId: string) => void;
  onClearMessages: () => void;
  onDeleteOrLeaveChat: () => void;
  onOpenImage: (url: string, caption?: string) => void;
}

export function InfoDrawer({
  chat,
  contacts,
  onClose,
  onToggleMute,
  onOpenShare,
  onAddMembers,
  onToggleAdmin,
  onRemoveMember,
  onClearMessages,
  onDeleteOrLeaveChat,
  onOpenImage,
}: InfoDrawerProps) {
  const [activeTab, setActiveTab] = useState<'members' | 'media' | 'stickers'>(
    chat.type === 'group' || chat.type === 'channel' ? 'members' : 'media'
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [showAddPicker, setShowAddPicker] = useState(false);

  const isGroupOrChannel = chat.type === 'group' || chat.type === 'channel';
  const inviteUrl = chat.inviteCode ? buildInviteUrl(chat.inviteCode) : '';

  const availableContacts = useMemo(() => {
    const memberIds = new Set(chat.members.map((m) => m.id));
    return contacts.filter((c) => !memberIds.has(c.id));
  }, [chat.members, contacts]);

  const mediaMessages = useMemo(
    () => chat.messages.filter((m) => m.kind === 'image' && m.imageUrl),
    [chat.messages]
  );

  const svgMessages = useMemo(
    () =>
      chat.messages
        .filter((m) => m.kind === 'svg' && m.svgContent)
        .map((m) => ({
          ...m,
          safeSvg: DOMPurify.sanitize(m.svgContent!, { USE_PROFILES: { svg: true } }),
        })),
    [chat.messages]
  );

  const copyInvite = () => {
    if (!inviteUrl) return;
    navigator.clipboard?.writeText(inviteUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1600);
  };

  const roleLabel = (role: 'owner' | 'admin' | 'member') => {
    if (role === 'owner') return 'المنشئ';
    if (role === 'admin') return 'مشرف';
    return 'عضو';
  };

  return (
    <aside className="fixed inset-y-0 start-0 z-30 w-full max-w-[340px] lg:static lg:w-[320px] xl:w-[340px] shrink-0 bg-white dark:bg-[#17212B] border-r border-[#E4E8EC] dark:border-[#242F3D] flex flex-col h-full shadow-xl lg:shadow-none">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-[#E4E8EC] dark:border-[#242F3D] shrink-0">
        <h3 className="text-[15px] font-semibold text-[#17212B] dark:text-[#F5F5F5]">
          {isGroupOrChannel ? (chat.type === 'channel' ? 'معلومات القناة' : 'معلومات المجموعة') : 'معلومات المحادثة'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق لوحة المعلومات"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#54656F] dark:text-[#98A6B5] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scroll">
        {/* Profile summary */}
        <div className="flex flex-col items-center text-center px-5 pt-6 pb-5 border-b border-[#F0F2F5] dark:border-[#242F3D]">
          <Avatar
            name={chat.title}
            src={chat.avatarUrl}
            color={chat.avatarColor}
            size="xl"
            type={chat.type}
            className="mb-3"
          />
          <h4 className="font-display text-lg font-bold text-[#17212B] dark:text-[#F5F5F5]">
            {chat.title}
          </h4>
          <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] mt-0.5 tabular-nums">
            {chat.type === 'group'
              ? `${chat.members.length} أعضاء · ${chat.isPublic ? 'مجموعة عامة' : 'مجموعة خاصة'}`
              : chat.type === 'channel'
              ? `${chat.members.length} مشترك · ${chat.isPublic ? 'قناة عامة' : 'قناة خاصة'}`
              : chat.type === 'saved'
              ? 'مساحة شخصية'
              : chat.isOnline
              ? 'متصل الآن'
              : 'آخر ظهور قريباً'}
          </p>
          {chat.description && (
            <p className="text-xs text-[#54656F] dark:text-[#B4C1CD] mt-3 leading-relaxed">
              {chat.description}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-2 mt-4 w-full">
            <button
              type="button"
              onClick={onToggleMute}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-[#F0F2F5] dark:bg-[#232E3C] text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#E4E8EC] dark:hover:bg-[#2D3B4C] transition-colors"
            >
              {chat.muted ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
              <span>{chat.muted ? 'تفعيل الإشعارات' : 'كتم'}</span>
            </button>
            {isGroupOrChannel && (
              <button
                type="button"
                onClick={onOpenShare}
                className="flex-1 flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-[#2481CC] text-white hover:bg-[#1E70B3] transition-colors"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>مشاركة الدعوة</span>
              </button>
            )}
          </div>
        </div>

        {/* Invite link block for groups/channels */}
        {isGroupOrChannel && inviteUrl && (
          <div className="px-4 py-3.5 border-b border-[#F0F2F5] dark:border-[#242F3D]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#17212B] dark:text-[#F5F5F5] mb-2">
              <Link2 className="h-3.5 w-3.5 text-[#2481CC]" />
              <span>رابط الدعوة المباشر</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#242F3D] px-3 py-2">
              <span className="flex-1 font-mono text-xs text-[#2481CC] dark:text-[#6AB3F3] truncate" dir="ltr">
                {inviteUrl}
              </span>
              <button
                type="button"
                onClick={copyInvite}
                aria-label="نسخ رابط الدعوة"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-black/5 dark:hover:bg-white/10"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#4FAE4E]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        )}

        {/* Section tabs */}
        <div className="flex items-center border-b border-[#E4E8EC] dark:border-[#242F3D] px-2">
          {isGroupOrChannel && (
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`flex-1 py-2.5 text-xs font-semibold border-b-2 transition-colors tabular-nums ${
                activeTab === 'members'
                  ? 'border-[#2481CC] text-[#2481CC] dark:text-[#6AB3F3]'
                  : 'border-transparent text-[#6B7C8C] dark:text-[#8A9AA9]'
              }`}
            >
              الأعضاء ({chat.members.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`flex-1 py-2.5 text-xs font-semibold border-b-2 transition-colors tabular-nums ${
              activeTab === 'media'
                ? 'border-[#2481CC] text-[#2481CC] dark:text-[#6AB3F3]'
                : 'border-transparent text-[#6B7C8C] dark:text-[#8A9AA9]'
            }`}
          >
            الصور ({mediaMessages.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stickers')}
            className={`flex-1 py-2.5 text-xs font-semibold border-b-2 transition-colors tabular-nums ${
              activeTab === 'stickers'
                ? 'border-[#2481CC] text-[#2481CC] dark:text-[#6AB3F3]'
                : 'border-transparent text-[#6B7C8C] dark:text-[#8A9AA9]'
            }`}
          >
            الملصقات ({svgMessages.length})
          </button>
        </div>

        {/* Members Tab */}
        {activeTab === 'members' && isGroupOrChannel && (
          <div className="p-3 space-y-2">
            {availableContacts.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowAddPicker((v) => !v)}
                  className="w-full flex items-center justify-center gap-1.5 h-9 rounded-lg border border-dashed border-[#2481CC]/50 text-[#2481CC] dark:text-[#6AB3F3] text-xs font-medium hover:bg-[#2481CC]/6 transition-colors"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>إضافة أعضاء جدد</span>
                </button>
                {showAddPicker && (
                  <div className="mt-2 rounded-xl border border-[#E4E8EC] dark:border-[#2C3B4C] p-2 space-y-1 bg-[#F8FAFC] dark:bg-[#131C26]">
                    {availableContacts.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          onAddMembers([c.id]);
                          if (availableContacts.length === 1) setShowAddPicker(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white dark:hover:bg-[#1E2C3A] text-start transition-colors"
                      >
                        <Avatar name={c.name} src={c.avatarUrl} color={c.avatarColor} size="xs" />
                        <span className="flex-1 text-xs font-medium text-[#17212B] dark:text-[#F5F5F5] truncate">
                          {c.name}
                        </span>
                        <span className="text-[11px] text-[#2481CC]">إضافة</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="divide-y divide-[#F0F2F5] dark:divide-[#242F3D]/70">
              {chat.members.map((member) => (
                <div key={member.id} className="flex items-center gap-2.5 py-2">
                  <Avatar
                    name={member.name}
                    src={member.avatarUrl}
                    color={member.avatarColor}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-medium text-[#17212B] dark:text-[#F5F5F5] truncate">
                      {member.name}
                    </div>
                    <div className="text-[11.5px] text-[#6B7C8C] dark:text-[#8A9AA9]">
                      <span dir="ltr">@{member.username}</span> · {roleLabel(member.role)}
                    </div>
                  </div>
                  {member.role !== 'owner' && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleAdmin(member.id)}
                        aria-label={member.role === 'admin' ? `إزالة إشراف ${member.name}` : `ترقية ${member.name} إلى مشرف`}
                        className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                          member.role === 'admin'
                            ? 'text-[#2481CC] bg-[#2481CC]/12'
                            : 'text-[#8B9AA7] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]'
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveMember(member.id)}
                        aria-label={`إزالة ${member.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#DC2626] hover:bg-[#FEE2E2] dark:hover:bg-[#DC2626]/20 transition-colors"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Media Tab */}
        {activeTab === 'media' && (
          <div className="p-3">
            {mediaMessages.length === 0 ? (
              <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] text-center py-8">
                لا توجد صور مشتركة في هذه المحادثة بعد.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {mediaMessages.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenImage(m.imageUrl!, m.imageCaption)}
                    className="aspect-square overflow-hidden rounded-lg bg-[#F0F2F5] dark:bg-[#242F3D]"
                  >
                    <img
                      src={m.imageUrl}
                      alt={m.imageCaption || 'صورة'}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Stickers / SVG Tab */}
        {activeTab === 'stickers' && (
          <div className="p-3">
            {svgMessages.length === 0 ? (
              <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] text-center py-8">
                لا توجد بطاقات أو ملصقات مرسلة بعد.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {svgMessages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl overflow-hidden border border-[#E4E8EC] dark:border-[#242F3D] bg-[#F8FAFC] dark:bg-[#0E1621] p-1 [&_svg]:w-full [&_svg]:h-auto"
                    dangerouslySetInnerHTML={{ __html: m.safeSvg }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Danger zone footer */}
      <div className="p-3 border-t border-[#E4E8EC] dark:border-[#242F3D] space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={onClearMessages}
          className="w-full flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-medium text-[#54656F] dark:text-[#B4C1CD] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>مسح سجل الرسائل</span>
        </button>
        {chat.type !== 'saved' && (
          <button
            type="button"
            onClick={onDeleteOrLeaveChat}
            className="w-full flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2] dark:hover:bg-[#DC2626]/15 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{isGroupOrChannel ? 'مغادرة وحذف المجموعة' : 'حذف المحادثة'}</span>
          </button>
        )}
      </div>
    </aside>
  );
}
