import { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Send, Users, X } from 'lucide-react';
import { Avatar } from './Avatar';
import { buildInviteMatrix, buildInviteUrl } from '../utils/chatLogic';
import type { Chat } from '../types';

interface ShareGroupModalProps {
  group: Chat;
  otherChats: Chat[];
  onClose: () => void;
  onRegenerateCode: (groupId: string) => void;
  onShareToChat: (targetChatId: string, group: Chat) => void;
}

export function ShareGroupModal({
  group,
  otherChats,
  onClose,
  onRegenerateCode,
  onShareToChat,
}: ShareGroupModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [sharedToIds, setSharedToIds] = useState<string[]>([]);

  const code = group.inviteCode ?? 'SAHAB01';
  const inviteUrl = buildInviteUrl(code);
  const matrix = useMemo(() => buildInviteMatrix(code, 15), [code]);

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(inviteUrl).catch(() => {});
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1600);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1600);
  };

  const handleShareChat = (targetId: string) => {
    onShareToChat(targetId, group);
    setSharedToIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`مشاركة ${group.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E4E8EC] dark:border-[#242F3D]">
          <h2 className="font-display text-lg font-bold text-[#17212B] dark:text-[#F5F5F5]">
            مشاركة رابط {group.type === 'channel' ? 'القناة' : 'المجموعة'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المشاركة"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7C8C] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          {/* Visual QR-inspired Invite Card */}
          <div className="flex flex-col items-center text-center rounded-2xl p-5 bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#242F3D]">
            <div className="bg-white p-3 rounded-2xl shadow-sm mb-3">
              <svg
                width="135"
                height="135"
                viewBox="0 0 15 15"
                aria-label={`رمز دعوة ${group.title}`}
                className="block"
              >
                {matrix.map((row, r) =>
                  row.map((cell, c) =>
                    cell ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c}
                        y={r}
                        width={0.92}
                        height={0.92}
                        rx={0.18}
                        fill={group.avatarColor || '#2481CC'}
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>
            <h3 className="text-base font-bold text-[#17212B] dark:text-[#F5F5F5]">
              {group.title}
            </h3>
            <div className="flex items-center gap-1 text-xs text-[#6B7C8C] dark:text-[#8A9AA9] mt-0.5 tabular-nums">
              <Users className="h-3.5 w-3.5" />
              <span>
                {group.type === 'channel' ? 'قناة' : 'مجموعة'} · {group.members.length} أعضاء
              </span>
            </div>
          </div>

          {/* Invite Link Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
              رابط الدعوة المباشر
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                dir="ltr"
                value={inviteUrl}
                aria-label="رابط الدعوة"
                className="flex-1 h-10 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-xs font-mono text-[#2481CC] dark:text-[#6AB3F3]"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-[#2481CC] hover:bg-[#1E70B3] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedUrl ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 text-xs text-[#54656F] dark:text-[#B4C1CD] hover:text-[#2481CC]"
              >
                <span className="font-mono font-semibold">{code}</span>
                <span aria-hidden="true">·</span>
                <span>{copiedCode ? 'تم نسخ الرمز' : 'نسخ الرمز فقط'}</span>
              </button>
              <button
                type="button"
                onClick={() => onRegenerateCode(group.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7C8C] hover:text-[#DC2626] transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>تجديد الرابط</span>
              </button>
            </div>
          </div>

          {/* Share directly inside other chats */}
          {otherChats.length > 0 && (
            <div className="space-y-2 pt-1 border-t border-[#F0F2F5] dark:border-[#242F3D]">
              <div className="text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
                إرسال بطاقة الدعوة داخل محادثة أخرى
              </div>
              <div className="space-y-1 max-h-44 overflow-y-auto custom-scroll">
                {otherChats.map((target) => {
                  const isSent = sharedToIds.includes(target.id);
                  return (
                    <div
                      key={target.id}
                      className="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-[#F4F6F8] dark:hover:bg-[#202B36] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar
                          name={target.title}
                          src={target.avatarUrl}
                          color={target.avatarColor}
                          size="sm"
                          type={target.type}
                        />
                        <span className="text-sm font-medium text-[#17212B] dark:text-[#F5F5F5] truncate">
                          {target.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleShareChat(target.id)}
                        disabled={isSent}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSent
                            ? 'bg-[#4FAE4E]/15 text-[#3B8B3A] dark:text-[#7AD479]'
                            : 'bg-[#2481CC]/12 text-[#2481CC] dark:text-[#6AB3F3] hover:bg-[#2481CC] hover:text-white'
                        }`}
                      >
                        {isSent ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>تم الإرسال</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-3 w-3 -scale-x-100" />
                            <span>إرسال</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
