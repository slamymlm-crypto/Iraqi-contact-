import { useState } from 'react';
import { Check, Link2, Megaphone, MessageSquare, Users, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { extractInviteCode } from '../utils/chatLogic';
import type { Chat, Contact } from '../types';

export type NewChatTab = 'group' | 'channel' | 'direct' | 'join';

interface NewChatModalProps {
  initialTab: NewChatTab;
  contacts: Contact[];
  existingChats: Chat[];
  onClose: () => void;
  onCreateGroup: (params: {
    title: string;
    description: string;
    type: 'group' | 'channel';
    isPublic: boolean;
    avatarColor: string;
    memberIds: string[];
  }) => void;
  onStartDirectChat: (contactId: string) => void;
  onJoinByInviteCode: (code: string) => boolean;
}

const AVATAR_COLORS = [
  '#2481CC',
  '#0F766E',
  '#7C3AED',
  '#D97706',
  '#DB2777',
  '#0F4C81',
];

export function NewChatModal({
  initialTab,
  contacts,
  existingChats,
  onClose,
  onCreateGroup,
  onStartDirectChat,
  onJoinByInviteCode,
}: NewChatModalProps) {
  const [tab, setTab] = useState<NewChatTab>(initialTab);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inviteInput, setInviteInput] = useState('');
  const [error, setError] = useState('');

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError(tab === 'channel' ? 'الرجاء إدخال اسم القناة.' : 'الرجاء إدخال اسم المجموعة.');
      return;
    }
    setError('');
    onCreateGroup({
      title: trimmed,
      description: description.trim(),
      type: tab === 'channel' ? 'channel' : 'group',
      isPublic,
      avatarColor,
      memberIds: selectedIds,
    });
    onClose();
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = extractInviteCode(inviteInput);
    if (!code) {
      setError('الرجاء إدخال رابط دعوة أو رمز مجموعة صالح (مثال: DSGN2026).');
      return;
    }
    const found = onJoinByInviteCode(code);
    if (!found) {
      setError('لم يتم العثور على مجموعة بهذا الرمز. جرّب DSGN2026 أو CODE2026 أو ARABICUI.');
      return;
    }
    setError('');
    onClose();
  };

  const joinableExamples = existingChats
    .filter((c) => (c.type === 'group' || c.type === 'channel') && c.inviteCode)
    .slice(0, 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إنشاء مجموعة أو محادثة جديدة"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E4E8EC] dark:border-[#242F3D]">
          <h2 className="font-display text-lg font-bold text-[#17212B] dark:text-[#F5F5F5]">
            محادثة أو مجموعة جديدة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7C8C] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Mode tabs */}
        <div className="grid grid-cols-4 gap-1 p-2 bg-[#F4F6F8] dark:bg-[#0E1621] border-b border-[#E4E8EC] dark:border-[#242F3D]">
          {[
            { id: 'group' as const, label: 'مجموعة', icon: Users },
            { id: 'channel' as const, label: 'قناة', icon: Megaphone },
            { id: 'direct' as const, label: 'محادثة', icon: MessageSquare },
            { id: 'join' as const, label: 'انضمام', icon: Link2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#1E2C3A] text-[#2481CC] dark:text-[#6AB3F3] shadow-sm'
                    : 'text-[#6B7C8C] dark:text-[#8A9AA9] hover:text-[#17212B] dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5">
          {(tab === 'group' || tab === 'channel') && (
            <form id="create-group-form" onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <Avatar
                    name={title || (tab === 'channel' ? 'ق' : 'م')}
                    color={avatarColor}
                    size="lg"
                    type={tab}
                  />
                  <div className="grid grid-cols-3 gap-1.5">
                    {AVATAR_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setAvatarColor(hex)}
                        aria-label={`اختيار اللون ${hex}`}
                        className={`h-4 w-4 rounded-full transition-transform ${
                          avatarColor === hex ? 'scale-125 ring-2 ring-offset-1 ring-[#2481CC] dark:ring-offset-[#17212B]' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex-1 space-y-3 min-w-0">
                  <div>
                    <label htmlFor="grp-title" className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-1">
                      {tab === 'channel' ? 'اسم القناة' : 'اسم المجموعة'}
                    </label>
                    <input
                      id="grp-title"
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={tab === 'channel' ? 'مثال: أخبار التقنية اليومية' : 'مثال: فريق إطلاق المنتج'}
                      className="w-full h-10 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
                    />
                  </div>
                  <div>
                    <label htmlFor="grp-desc" className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-1">
                      وصف مختصر (اختياري)
                    </label>
                    <input
                      id="grp-desc"
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="ما هو هدف هذه المجموعة؟"
                      className="w-full h-10 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
                    />
                  </div>
                </div>
              </div>

              {/* Privacy selector */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621]">
                <div>
                  <div className="text-xs font-semibold text-[#17212B] dark:text-[#F5F5F5]">
                    نوع {tab === 'channel' ? 'القناة' : 'المجموعة'}
                  </div>
                  <div className="text-[11.5px] text-[#6B7C8C] dark:text-[#8A9AA9]">
                    {isPublic
                      ? 'يمكن لأي شخص العثور عليها والانضمام عبر الرابط.'
                      : 'الانضمام متاح فقط عبر رابط الدعوة الخاص.'}
                  </div>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPublic(false)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      !isPublic ? 'bg-[#2481CC] text-white' : 'text-[#6B7C8C]'
                    }`}
                  >
                    خاصة
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPublic(true)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      isPublic ? 'bg-[#2481CC] text-white' : 'text-[#6B7C8C]'
                    }`}
                  >
                    عامة
                  </button>
                </div>
              </div>

              {/* Member picker */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
                    إضافة أعضاء ({selectedIds.length})
                  </span>
                </div>
                <div className="divide-y divide-[#F0F2F5] dark:divide-[#242F3D] rounded-xl border border-[#E4E8EC] dark:border-[#242F3D] overflow-hidden">
                  {contacts.map((contact) => {
                    const checked = selectedIds.includes(contact.id);
                    return (
                      <button
                        key={contact.id}
                        type="button"
                        onClick={() => toggleMember(contact.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-start transition-colors ${
                          checked
                            ? 'bg-[#2481CC]/8 dark:bg-[#2481CC]/18'
                            : 'hover:bg-[#F8FAFC] dark:hover:bg-[#202B36]'
                        }`}
                      >
                        <Avatar
                          name={contact.name}
                          src={contact.avatarUrl}
                          color={contact.avatarColor}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-[#17212B] dark:text-[#F5F5F5] truncate">
                            {contact.name}
                          </div>
                          <div className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] truncate">
                            <span dir="ltr">@{contact.username}</span> · {contact.statusText}
                          </div>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            checked
                              ? 'bg-[#2481CC] border-[#2481CC] text-white'
                              : 'border-[#C5D1DC] dark:border-[#415366]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
            </form>
          )}

          {tab === 'direct' && (
            <div className="space-y-2">
              <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] mb-3">
                اختر جهة اتصال لبدء محادثة فردية فورية.
              </p>
              <div className="divide-y divide-[#F0F2F5] dark:divide-[#242F3D] rounded-xl border border-[#E4E8EC] dark:border-[#242F3D] overflow-hidden">
                {contacts.map((contact) => (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => {
                      onStartDirectChat(contact.id);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 text-start hover:bg-[#F4F6F8] dark:hover:bg-[#202B36] transition-colors"
                  >
                    <Avatar
                      name={contact.name}
                      src={contact.avatarUrl}
                      color={contact.avatarColor}
                      size="sm"
                      isOnline={contact.isOnline}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#17212B] dark:text-[#F5F5F5] truncate">
                        {contact.name}
                      </div>
                      <div className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] truncate">
                        {contact.bio}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#2481CC] whitespace-nowrap shrink-0">
                      مراسلة
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'join' && (
            <form id="join-group-form" onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label htmlFor="invite-code-input" className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-1.5">
                  رابط الدعوة أو رمز المجموعة
                </label>
                <input
                  id="invite-code-input"
                  type="text"
                  dir="ltr"
                  value={inviteInput}
                  onChange={(e) => {
                    setInviteInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="https://sahab.app/join/DSGN2026"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm font-mono text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
                />
              </div>

              {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

              {joinableExamples.length > 0 && (
                <div className="pt-2">
                  <div className="text-xs font-semibold text-[#6B7C8C] dark:text-[#8A9AA9] mb-2">
                    رموز مجموعات متاحة حالياً للتجربة السريعة:
                  </div>
                  <div className="space-y-1.5">
                    {joinableExamples.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setInviteInput(g.inviteCode!)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] hover:bg-[#2481CC]/10 transition-colors text-start"
                      >
                        <span className="text-xs font-medium text-[#17212B] dark:text-[#F5F5F5] truncate">
                          {g.title}
                        </span>
                        <span className="font-mono text-xs text-[#2481CC] dark:text-[#6AB3F3] shrink-0">
                          {g.inviteCode}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer actions */}
        {(tab === 'group' || tab === 'channel' || tab === 'join') && (
          <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[#E4E8EC] dark:border-[#242F3D] bg-[#F8FAFC] dark:bg-[#131C26]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#54656F] dark:text-[#B4C1CD] hover:bg-black/5 dark:hover:bg-white/5"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form={tab === 'join' ? 'join-group-form' : 'create-group-form'}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#2481CC] hover:bg-[#1E70B3] text-white transition-colors"
            >
              {tab === 'join'
                ? 'فتح والانضمام'
                : tab === 'channel'
                ? 'إنشاء القناة'
                : 'إنشاء المجموعة'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
