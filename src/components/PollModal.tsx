import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { PollData } from '../types';

interface PollModalProps {
  onClose: () => void;
  onCreatePoll: (poll: PollData) => void;
}

export function PollModal({ onClose, onCreatePoll }: PollModalProps) {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [error, setError] = useState('');

  const updateOption = (index: number, value: string) => {
    setOptions((prev) => prev.map((opt, i) => (i === index ? value : opt)));
    if (error) setError('');
  };

  const addOption = () => {
    if (options.length >= 6) return;
    setOptions((prev) => [...prev, '']);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    const validOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!q) {
      setError('الرجاء كتابة سؤال الاستطلاع.');
      return;
    }
    if (validOpts.length < 2) {
      setError('الرجاء إضافة خيارين على الأقل.');
      return;
    }
    onCreatePoll({
      question: q,
      options: validOpts.map((text, i) => ({
        id: `opt-${Date.now()}-${i}`,
        text,
        voterIds: [],
      })),
      isAnonymous,
      allowMultiple,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إنشاء استطلاع رأي"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E4E8EC] dark:border-[#242F3D]">
          <h2 className="font-display text-lg font-bold text-[#17212B] dark:text-[#F5F5F5]">
            إنشاء استطلاع رأي
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7C8C] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="poll-question" className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-1">
              السؤال
            </label>
            <input
              id="poll-question"
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (error) setError('');
              }}
              placeholder="اطرح سؤالاً واضحاً للأعضاء..."
              className="w-full h-10 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD]">
              الخيارات
            </span>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  placeholder={`خيار ${idx + 1}`}
                  aria-label={`خيار الاستطلاع ${idx + 1}`}
                  className="flex-1 h-9 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    aria-label={`حذف الخيار ${idx + 1}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#DC2626] hover:bg-[#FEE2E2] dark:hover:bg-[#DC2626]/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
            {options.length < 6 && (
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2481CC] dark:text-[#6AB3F3] hover:underline pt-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة خيار</span>
              </button>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-[#F0F2F5] dark:border-[#242F3D]">
            <label className="flex items-center justify-between text-xs text-[#17212B] dark:text-[#F5F5F5] cursor-pointer">
              <span>تصويت مجهول الهوية</span>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 accent-[#2481CC]"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#17212B] dark:text-[#F5F5F5] cursor-pointer">
              <span>السماح باختيار متعدد</span>
              <input
                type="checkbox"
                checked={allowMultiple}
                onChange={(e) => setAllowMultiple(e.target.checked)}
                className="h-4 w-4 accent-[#2481CC]"
              />
            </label>
          </div>

          {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-2">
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
              نشر الاستطلاع
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
