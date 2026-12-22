import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Image as ImageIcon,
  Layers,
  Mic,
  Paperclip,
  Pencil,
  Reply,
  Send,
  Share2,
  Smile,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { formatDuration } from '../utils/chatLogic';
import type { Chat, Message } from '../types';

interface ChatComposerProps {
  draft: string;
  replyTo: Message | null;
  editingMessage: Message | null;
  shareableGroups: Chat[];
  onDraftChange: (value: string) => void;
  onSendText: (text: string) => void;
  onSendImage: (dataUrl: string, caption: string) => void;
  onSendVoice: (durationSec: number) => void;
  onShareGroupIntoChat: (targetGroupId: string) => void;
  onOpenPollModal: () => void;
  onOpenLayersStudio: () => void;
  onCancelReplyOrEdit: () => void;
}

const EMOJI_GRID = [
  '😀', '😊', '😂', '🥰', '😎', '🤔', '🙌', '👏',
  '👍', '❤️', '🔥', '🎉', '✨', '🚀', '☕', '💡',
  '📌', '✅', '🙏', '🤝', '🌟', '💬', '🎨', '📸',
];

export function ChatComposer({
  draft,
  replyTo,
  editingMessage,
  shareableGroups,
  onDraftChange,
  onSendText,
  onSendImage,
  onSendVoice,
  onShareGroupIntoChat,
  onOpenPollModal,
  onOpenLayersStudio,
  onCancelReplyOrEdit,
}: ChatComposerProps) {
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const [showGroupPicker, setShowGroupPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (replyTo || editingMessage) {
      textareaRef.current?.focus();
    }
  }, [replyTo, editingMessage]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [draft]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecordingSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendText(trimmed);
    setShowEmoji(false);
    setShowAttach(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendImage(reader.result, draft.trim());
        onDraftChange('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
    setShowAttach(false);
  };

  const finishRecording = () => {
    const dur = Math.max(1, recordingSec);
    setIsRecording(false);
    setRecordingSec(0);
    onSendVoice(dur);
  };

  return (
    <div className="shrink-0 bg-white dark:bg-[#17212B] border-t border-[#E4E8EC] dark:border-[#242F3D] px-2.5 sm:px-4 py-2 relative z-10">
      {/* Reply or edit context strip */}
      {(replyTo || editingMessage) && (
        <div className="flex items-center justify-between gap-2 pb-2 mb-1.5 border-b border-[#F0F2F5] dark:border-[#242F3D]">
          <div className="flex items-center gap-2.5 min-w-0">
            {editingMessage ? (
              <Pencil className="h-4 w-4 shrink-0 text-[#2481CC] dark:text-[#6AB3F3]" />
            ) : (
              <Reply className="h-4 w-4 shrink-0 text-[#2481CC] dark:text-[#6AB3F3]" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#2481CC] dark:text-[#6AB3F3]">
                {editingMessage ? 'تعديل الرسالة' : `الرد على ${replyTo?.senderName}`}
              </div>
              <div className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] truncate">
                {editingMessage?.text || replyTo?.text || replyTo?.svgTitle || 'رسالة وسائط'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelReplyOrEdit}
            aria-label="إلغاء"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8B9AA7] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Attachment menu */}
      {showAttach && (
        <div className="absolute bottom-full mb-2 start-3 w-60 rounded-2xl bg-white dark:bg-[#1E2C3A] border border-[#E4E8EC] dark:border-[#2C3B4C] shadow-lg p-1.5 z-30">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#F4F6F8] dark:hover:bg-[#2A3948] transition-colors"
          >
            <ImageIcon className="h-4 w-4 text-[#2481CC]" />
            <span>إرسال صورة</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAttach(false);
              onOpenLayersStudio();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#F4F6F8] dark:hover:bg-[#2A3948] transition-colors"
          >
            <Layers className="h-4 w-4 text-[#7C3AED]" />
            <span>بطاقة أو ملصق بطبقات</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAttach(false);
              onOpenPollModal();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#F4F6F8] dark:hover:bg-[#2A3948] transition-colors"
          >
            <BarChart3 className="h-4 w-4 text-[#0F766E]" />
            <span>إنشاء استطلاع رأي</span>
          </button>
          {shareableGroups.length > 0 && (
            <div className="border-t border-[#F0F2F5] dark:border-[#2C3B4C] mt-1 pt-1">
              <button
                type="button"
                onClick={() => setShowGroupPicker((v) => !v)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#F4F6F8] dark:hover:bg-[#2A3948] transition-colors"
              >
                <Share2 className="h-4 w-4 text-[#D97706]" />
                <span>مشاركة دعوة مجموعة</span>
              </button>
              {showGroupPicker && (
                <div className="mt-1 space-y-0.5 ps-3 pe-1 pb-1 max-h-36 overflow-y-auto custom-scroll">
                  {shareableGroups.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onShareGroupIntoChat(g.id);
                        setShowAttach(false);
                        setShowGroupPicker(false);
                      }}
                      className="w-full text-start px-2.5 py-1.5 rounded-lg text-xs text-[#54656F] dark:text-[#C5D1DC] hover:bg-[#2481CC]/10 hover:text-[#2481CC] truncate"
                    >
                      {g.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Emoji picker */}
      {showEmoji && (
        <div className="absolute bottom-full mb-2 start-12 w-64 rounded-2xl bg-white dark:bg-[#1E2C3A] border border-[#E4E8EC] dark:border-[#2C3B4C] shadow-lg p-2.5 z-30">
          <div className="grid grid-cols-8 gap-1">
            {EMOJI_GRID.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onDraftChange(`${draft}${emoji}`)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-lg hover:bg-[#F0F2F5] dark:hover:bg-[#2A3948]"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {isRecording ? (
        <div className="flex items-center justify-between gap-3 h-10 px-2">
          <button
            type="button"
            onClick={() => {
              setIsRecording(false);
              setRecordingSec(0);
            }}
            aria-label="إلغاء التسجيل"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#DC2626] hover:bg-[#FEE2E2] dark:hover:bg-[#DC2626]/20"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2.5 text-sm font-medium text-[#17212B] dark:text-[#F5F5F5]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
            <span>جاري التسجيل...</span>
            <span className="tabular-nums text-[#6B7C8C] dark:text-[#8A9AA9]">
              {formatDuration(recordingSec)}
            </span>
          </div>

          <button
            type="button"
            onClick={finishRecording}
            aria-label="إرسال الرسالة الصوتية"
            className="flex h-9 items-center gap-1.5 px-3.5 rounded-full bg-[#2481CC] hover:bg-[#1E70B3] text-white text-xs font-semibold transition-colors"
          >
            <Square className="h-3 w-3 fill-current" />
            <span>إرسال</span>
          </button>
        </div>
      ) : (
        <div className="flex items-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              setShowAttach((v) => !v);
              setShowEmoji(false);
            }}
            aria-label="إرفاق ملف أو استطلاع أو دعوة"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
              showAttach
                ? 'bg-[#2481CC]/12 text-[#2481CC]'
                : 'text-[#54656F] dark:text-[#8A9AA9] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]'
            }`}
          >
            <Paperclip className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onOpenLayersStudio}
            aria-label="محرر الطبقات والملصقات"
            className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#54656F] dark:text-[#8A9AA9] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C] transition-colors"
          >
            <Layers className="h-5 w-5" />
          </button>

          <div className="flex-1 flex items-end rounded-2xl bg-[#F0F2F5] dark:bg-[#242F3D] px-3 py-1.5 focus-within:ring-2 focus-within:ring-[#2481CC]/30 transition-shadow">
            <textarea
              ref={textareaRef}
              rows={1}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="اكتب رسالة..."
              aria-label="مربع كتابة الرسالة"
              className="flex-1 resize-none bg-transparent text-[14.5px] leading-6 text-[#17212B] dark:text-[#F5F5F5] placeholder:text-[#7D8B99] focus:outline-none max-h-[132px]"
            />
            <button
              type="button"
              onClick={() => {
                setShowEmoji((v) => !v);
                setShowAttach(false);
              }}
              aria-label="اختيار رمز تعبيري"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6B7C8C] dark:text-[#8A9AA9] hover:text-[#17212B] dark:hover:text-white ms-1"
            >
              <Smile className="h-5 w-5" />
            </button>
          </div>

          {draft.trim() ? (
            <button
              type="button"
              onClick={handleSubmit}
              aria-label="إرسال الرسالة"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2481CC] hover:bg-[#1E70B3] text-white transition-colors"
            >
              <Send className="h-[18px] w-[18px] -scale-x-100" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsRecording(true)}
              aria-label="تسجيل رسالة صوتية"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2481CC]/10 dark:bg-[#2481CC]/20 text-[#2481CC] dark:text-[#6AB3F3] hover:bg-[#2481CC]/20 transition-colors"
            >
              <Mic className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
