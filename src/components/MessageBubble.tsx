import { useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  Check,
  CheckCheck,
  Copy,
  Layers,
  Pause,
  Pencil,
  Pin,
  Play,
  Reply,
  Smile,
  Trash2,
  Users,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { formatDuration, formatTimeArabic, getPollStats } from '../utils/chatLogic';
import type { FontScale, Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isGroupOrChannel: boolean;
  showSenderHeader: boolean;
  isHighlighted: boolean;
  fontScale: FontScale;
  myUserId: string;
  isMemberOfInvitedChat?: boolean;
  onReply: (message: Message) => void;
  onEdit: (message: Message) => void;
  onDelete: (messageId: string) => void;
  onTogglePin: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  onVotePoll: (messageId: string, optionId: string) => void;
  onJumpToMessage: (messageId: string) => void;
  onJoinInvitedGroup: (inviteCode: string) => void;
  onOpenImage: (url: string, caption?: string) => void;
  onEditSvgInStudio: (svg: string, title?: string) => void;
}

const QUICK_REACTIONS = ['👍', '❤️', '🔥', '👏', '😂', '🎉'];

const FONT_SIZE_CLASS: Record<FontScale, string> = {
  small: 'text-[13px] leading-[1.55]',
  normal: 'text-[14.5px] leading-[1.6]',
  large: 'text-[16px] leading-[1.65]',
};

export function MessageBubble({
  message,
  isGroupOrChannel,
  showSenderHeader,
  isHighlighted,
  fontScale,
  myUserId,
  isMemberOfInvitedChat,
  onReply,
  onEdit,
  onDelete,
  onTogglePin,
  onReact,
  onVotePoll,
  onJumpToMessage,
  onJoinInvitedGroup,
  onOpenImage,
  onEditSvgInStudio,
}: MessageBubbleProps) {
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);

  const sanitizedSvg = useMemo(() => {
    if (message.kind !== 'svg' || !message.svgContent) return '';
    return DOMPurify.sanitize(message.svgContent, { USE_PROFILES: { svg: true } });
  }, [message.kind, message.svgContent]);

  useEffect(() => {
    if (!isPlayingVoice) return;
    const durationMs = Math.max(2000, (message.voiceDurationSec ?? 12) * 1000);
    const stepMs = 120;
    const increment = (stepMs / durationMs) * 100;
    const timer = window.setInterval(() => {
      setVoiceProgress((prev) => {
        if (prev + increment >= 100) {
          setIsPlayingVoice(false);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlayingVoice, message.voiceDurationSec]);

  if (message.kind === 'system') {
    return (
      <div className="flex justify-center my-2 px-4">
        <div className="px-3 py-1 rounded-full bg-black/20 dark:bg-black/35 text-white text-xs font-medium text-center">
          {message.text}
        </div>
      </div>
    );
  }

  const isOut = message.isOutgoing;
  const bubbleBg = isOut
    ? 'bg-[#EFFDDE] dark:bg-[#2B5278] text-[#17212B] dark:text-[#F5F5F5]'
    : 'bg-white dark:bg-[#182533] text-[#17212B] dark:text-[#F5F5F5]';

  const handleCopy = () => {
    navigator.clipboard?.writeText(message.text || message.svgTitle || '').catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div
      id={`msg-${message.id}`}
      className={`group flex items-end gap-2 px-3 sm:px-5 ${
        isOut ? 'justify-start' : 'justify-end'
      } ${showSenderHeader ? 'mt-3' : 'mt-1'} transition-colors`}
    >
      {/* In RTL: justify-start aligns to the right (outgoing); justify-end aligns to the left (incoming) */}
      {!isOut && isGroupOrChannel && (
        <div className="w-8 shrink-0 order-last">
          {showSenderHeader && (
            <Avatar
              name={message.senderName}
              src={message.senderAvatarUrl}
              color={message.senderColor ?? '#2481CC'}
              size="xs"
            />
          )}
        </div>
      )}

      <div
        className={`relative max-w-[90%] sm:max-w-[74%] md:max-w-[66%] min-w-[110px] ${
          isOut ? 'order-first' : 'order-2'
        }`}
      >
        <div
          className={`relative rounded-2xl shadow-[0_1px_2px_rgba(16,35,47,0.1)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition-all ${bubbleBg} ${
            isOut ? 'rounded-br-md' : 'rounded-bl-md'
          } ${isHighlighted ? 'ring-2 ring-[#2481CC]' : ''} ${
            message.kind === 'image' ? 'p-1.5' : 'px-3 py-2'
          }`}
        >
          {/* Sender name inside group incoming messages */}
          {!isOut && isGroupOrChannel && showSenderHeader && (
            <div
              className={`text-[12.5px] font-semibold mb-0.5 ${message.kind === 'image' ? 'px-1.5 pt-0.5' : ''}`}
              style={{ color: message.senderColor ?? '#2481CC' }}
            >
              {message.senderName}
            </div>
          )}

          {/* Reply quote block */}
          {message.replyTo && (
            <button
              type="button"
              onClick={() => onJumpToMessage(message.replyTo!.id)}
              className={`w-full text-start mb-1.5 rounded-lg px-2.5 py-1.5 bg-[#2481CC]/8 dark:bg-white/8 hover:bg-[#2481CC]/14 dark:hover:bg-white/12 transition-colors ${
                message.kind === 'image' ? 'mx-0.5' : ''
              }`}
            >
              <div className="text-[11.5px] font-semibold text-[#2481CC] dark:text-[#6AB3F3] truncate">
                {message.replyTo.senderName}
              </div>
              <div className="text-[12px] text-[#54656F] dark:text-[#C5D1DC] truncate">
                {message.replyTo.preview}
              </div>
            </button>
          )}

          {/* Image message */}
          {message.kind === 'image' && message.imageUrl && (
            <div>
              <button
                type="button"
                onClick={() => onOpenImage(message.imageUrl!, message.imageCaption || message.text)}
                aria-label="تكبير الصورة"
                className="block w-full overflow-hidden rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2481CC]"
              >
                <img
                  src={message.imageUrl}
                  alt={message.imageCaption || 'صورة مرسلة'}
                  referrerPolicy="no-referrer"
                  className="max-h-[340px] w-full object-cover hover:scale-[1.01] transition-transform duration-200"
                />
              </button>
              {message.imageCaption && (
                <p className={`mt-1.5 px-1.5 ${FONT_SIZE_CLASS[fontScale]}`}>
                  {message.imageCaption}
                </p>
              )}
            </div>
          )}

          {/* Editable Layered SVG Sticker/Card */}
          {message.kind === 'svg' && sanitizedSvg && (
            <div className="space-y-2 w-full min-w-0">
              <div
                className="overflow-hidden rounded-xl bg-white/70 dark:bg-black/20 w-full max-w-[380px] [&_svg]:w-full [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:block"
                dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
              />
              <div className="flex items-center justify-between gap-3 pt-0.5">
                <span className="text-xs font-medium text-[#54656F] dark:text-[#C5D1DC] truncate">
                  {message.svgTitle || message.text}
                </span>
                <button
                  type="button"
                  onClick={() => onEditSvgInStudio(message.svgContent!, message.svgTitle)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#2481CC] dark:text-[#6AB3F3] hover:underline whitespace-nowrap shrink-0"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>تعديل الطبقات</span>
                </button>
              </div>
            </div>
          )}

          {/* Voice note */}
          {message.kind === 'voice' && (
            <div className="flex items-center gap-3 min-w-[210px] sm:min-w-[240px] py-0.5">
              <button
                type="button"
                onClick={() => setIsPlayingVoice((p) => !p)}
                aria-label={isPlayingVoice ? 'إيقاف الرسالة الصوتية' : 'تشغيل الرسالة الصوتية'}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2481CC] text-white hover:bg-[#1E70B3] transition-colors"
              >
                {isPlayingVoice ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[-1px]" />}
              </button>
              <div className="flex-1 space-y-1.5">
                <div className="flex items-end gap-[3px] h-7" aria-hidden="true">
                  {(message.voiceWaveform ?? [30, 55, 70, 45, 80, 60, 40, 75, 50, 65, 35, 85, 55, 40]).map((h, i, arr) => {
                    const threshold = ((i + 1) / arr.length) * 100;
                    const active = voiceProgress >= threshold;
                    return (
                      <span
                        key={i}
                        className={`flex-1 rounded-full transition-colors ${
                          active
                            ? 'bg-[#2481CC] dark:bg-[#6AB3F3]'
                            : 'bg-[#2481CC]/28 dark:bg-white/25'
                        }`}
                        style={{ height: `${Math.max(18, Math.min(100, h))}%` }}
                      />
                    );
                  })}
                </div>
                <div className="text-[11px] text-[#6B7C8C] dark:text-[#B4C1CD] tabular-nums">
                  {formatDuration(
                    isPlayingVoice
                      ? ((message.voiceDurationSec ?? 12) * voiceProgress) / 100
                      : message.voiceDurationSec ?? 12
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Poll */}
          {message.kind === 'poll' && message.poll && (() => {
            const { totalVotes } = getPollStats(message.poll);
            const hasUserVoted = message.poll.options.some((o) => o.voterIds.includes(myUserId));
            return (
              <div className="min-w-[230px] sm:min-w-[290px] space-y-2.5">
                <div>
                  <div className="text-[14.5px] font-semibold leading-snug mb-0.5">
                    {message.poll.question}
                  </div>
                  <div className="text-[11.5px] text-[#6B7C8C] dark:text-[#B4C1CD]">
                    {message.poll.isAnonymous ? 'استطلاع مجهول الهوية' : 'استطلاع ظاهر'}
                    {' · '}
                    {message.poll.allowMultiple ? 'اختيار متعدد' : 'اختيار واحد'}
                  </div>
                </div>

                <div className="space-y-1.5">
                  {message.poll.options.map((opt) => {
                    const count = opt.voterIds.length;
                    const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                    const selected = opt.voterIds.includes(myUserId);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onVotePoll(message.id, opt.id)}
                        className="relative w-full text-start rounded-lg overflow-hidden px-3 py-2 bg-black/4 dark:bg-white/6 hover:bg-black/8 dark:hover:bg-white/10 transition-colors"
                      >
                        {hasUserVoted && (
                          <div
                            className={`absolute inset-y-0 start-0 transition-all duration-300 ${
                              selected
                                ? 'bg-[#2481CC]/22 dark:bg-[#6AB3F3]/28'
                                : 'bg-black/8 dark:bg-white/10'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        )}
                        <div className="relative flex items-center justify-between gap-2 text-[13.5px]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                selected
                                  ? 'border-[#2481CC] bg-[#2481CC] text-white'
                                  : 'border-[#8B9AA7]'
                              }`}
                            >
                              {selected && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                            </span>
                            <span className="truncate font-medium">{opt.text}</span>
                          </div>
                          {hasUserVoted && (
                            <span className="text-xs font-semibold tabular-nums shrink-0 text-[#2481CC] dark:text-[#6AB3F3]">
                              {pct}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="text-[11.5px] text-[#6B7C8C] dark:text-[#B4C1CD] tabular-nums">
                  {totalVotes === 0 ? 'لا توجد أصوات بعد' : `${totalVotes} تصويت`}
                </div>
              </div>
            );
          })()}

          {/* Group Invite Card */}
          {message.kind === 'invite' && message.invite && (
            <div className="min-w-[235px] sm:min-w-[280px] space-y-2.5">
              {message.text && message.text !== message.invite.title && (
                <p className={FONT_SIZE_CLASS[fontScale]}>{message.text}</p>
              )}
              <div className="rounded-xl p-3 bg-white/80 dark:bg-[#101B27] border border-[#E4E8EC] dark:border-[#2C3B4C]">
                <div className="flex items-center gap-3 mb-2.5">
                  <Avatar
                    name={message.invite.title}
                    src={message.invite.avatarUrl}
                    color={message.invite.avatarColor}
                    size="md"
                    type={message.invite.chatType}
                  />
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#17212B] dark:text-[#F5F5F5] truncate">
                      {message.invite.title}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#6B7C8C] dark:text-[#8A9AA9] tabular-nums">
                      <Users className="h-3 w-3 shrink-0" />
                      <span>
                        {message.invite.chatType === 'channel' ? 'قناة' : 'مجموعة'}
                        {' · '}
                        {message.invite.memberCount} أعضاء
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#54656F] dark:text-[#B4C1CD] mb-3 leading-relaxed">
                  {message.invite.description}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#6B7C8C] dark:text-[#8A9AA9] truncate">
                    {message.invite.inviteCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJoinInvitedGroup(message.invite!.inviteCode)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2481CC] hover:bg-[#1E70B3] text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {isMemberOfInvitedChat ? 'فتح المجموعة' : 'انضمام للمجموعة'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Standard text message */}
          {message.kind === 'text' && (
            <p className={`${FONT_SIZE_CLASS[fontScale]} whitespace-pre-wrap break-words`}>
              {message.text}
            </p>
          )}

          {/* Reactions row */}
          {message.reactions.length > 0 && (
            <div className={`flex flex-wrap items-center gap-1 mt-1.5 ${message.kind === 'image' ? 'px-1.5' : ''}`}>
              {message.reactions.map((r) => (
                <button
                  key={r.emoji}
                  type="button"
                  onClick={() => onReact(message.id, r.emoji)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs tabular-nums transition-colors ${
                    r.reactedByMe
                      ? 'bg-[#2481CC]/20 text-[#1A5E96] dark:bg-[#6AB3F3]/25 dark:text-[#E1F0FF]'
                      : 'bg-black/6 dark:bg-white/10 text-[#54656F] dark:text-[#D5DEE6] hover:bg-black/10'
                  }`}
                >
                  <span>{r.emoji}</span>
                  <span className="font-medium">{r.count}</span>
                </button>
              ))}
            </div>
          )}

          {/* Footer timestamp + read state */}
          <div
            className={`flex items-center justify-end gap-1 mt-1 text-[10.5px] leading-none ${
              isOut
                ? 'text-[#4F8A4E] dark:text-[#9EC1E3]'
                : 'text-[#8B9AA7] dark:text-[#7E92A6]'
            } ${message.kind === 'image' ? 'px-1.5 pb-0.5' : ''}`}
          >
            {message.pinned && <Pin className="h-2.5 w-2.5 rotate-45" aria-label="مثبتة" />}
            {message.edited && <span>معدّلة</span>}
            <span className="tabular-nums">{formatTimeArabic(message.timestamp)}</span>
            {isOut &&
              (message.status === 'read' ? (
                <CheckCheck className="h-3.5 w-3.5" aria-label="تمت القراءة" />
              ) : (
                <Check className="h-3.5 w-3.5" aria-label="تم الإرسال" />
              ))}
          </div>
        </div>

        {/* Floating hover/focus actions bar (desktop) */}
        <div
          className={`hidden sm:flex absolute top-0 ${
            isOut ? 'end-full me-1.5' : 'start-full ms-1.5'
          } opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity items-center gap-0.5 p-0.5 rounded-lg bg-white dark:bg-[#1E2C3A] border border-[#E4E8EC] dark:border-[#2C3B4C] shadow-sm z-10`}
        >
          <button
            type="button"
            onClick={() => setShowReactionPicker((v) => !v)}
            aria-label="إضافة تفاعل"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948]"
          >
            <Smile className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onReply(message)}
            aria-label="الرد على الرسالة"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948]"
          >
            <Reply className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="نسخ النص"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#4FAE4E]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onTogglePin(message.id)}
            aria-label={message.pinned ? 'إلغاء التثبيت' : 'تثبيت الرسالة'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948]"
          >
            <Pin className="h-3.5 w-3.5" />
          </button>
          {isOut && message.kind === 'text' && (
            <button
              type="button"
              onClick={() => onEdit(message)}
              aria-label="تعديل الرسالة"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(message.id)}
            aria-label="حذف الرسالة"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#DC2626] hover:bg-[#FEE2E2] dark:hover:bg-[#DC2626]/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Reaction picker popover */}
        {showReactionPicker && (
          <div
            className={`absolute -top-10 ${
              isOut ? 'start-0' : 'end-0'
            } flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-white dark:bg-[#1E2C3A] border border-[#E4E8EC] dark:border-[#2C3B4C] shadow-md z-20`}
          >
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onReact(message.id, emoji);
                  setShowReactionPicker(false);
                }}
                aria-label={`تفاعل ${emoji}`}
                className="flex h-7 w-7 items-center justify-center rounded-full text-base hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948] transition-transform hover:scale-110"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
