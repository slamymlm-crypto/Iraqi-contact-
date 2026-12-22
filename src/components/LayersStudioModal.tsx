import { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { SVG_TEMPLATES } from '../data/seedData';
import {
  buildSvgFileName,
  extractPaletteColors,
  looksLikeSvg,
  moveItem,
  replaceSvgColor,
} from '../utils/svgLayers';

interface LayersStudioModalProps {
  initialSvg?: string;
  initialTitle?: string;
  activeChatTitle: string;
  onClose: () => void;
  onSendSvgToChat: (svg: string, title: string) => void;
}

interface ParsedLayer {
  index: number;
  id: string;
  label: string;
  visible: boolean;
}

interface ParsedText {
  index: number;
  content: string;
}

function parseSvgStructure(svgString: string): {
  layers: ParsedLayer[];
  texts: ParsedText[];
} {
  if (typeof DOMParser === 'undefined') return { layers: [], texts: [] };
  const safe = DOMPurify.sanitize(svgString, { USE_PROFILES: { svg: true } });
  const parser = new DOMParser();
  const doc = parser.parseFromString(safe, 'image/svg+xml');
  const root = doc.querySelector('svg');
  if (!root) return { layers: [], texts: [] };

  const groupEls = Array.from(root.children).filter(
    (el) => el.tagName.toLowerCase() === 'g'
  );
  const layers: ParsedLayer[] = groupEls.map((el, index) => {
    const id = el.getAttribute('id') || `layer-${index + 1}`;
    const label = el.getAttribute('data-label') || id || `طبقة ${index + 1}`;
    const display = el.getAttribute('display');
    const style = el.getAttribute('style') || '';
    const hidden = display === 'none' || /display\s*:\s*none/i.test(style);
    return { index, id, label, visible: !hidden };
  });

  const textEls = Array.from(root.querySelectorAll('text'));
  const texts: ParsedText[] = textEls.map((el, index) => ({
    index,
    content: el.textContent ?? '',
  }));

  return { layers, texts };
}

function mutateSvg(svgString: string, mutator: (root: SVGSVGElement) => void): string {
  const safe = DOMPurify.sanitize(svgString, { USE_PROFILES: { svg: true } });
  const parser = new DOMParser();
  const doc = parser.parseFromString(safe, 'image/svg+xml');
  const root = doc.querySelector('svg');
  if (!root) return safe;
  mutator(root);
  const serializer = new XMLSerializer();
  return DOMPurify.sanitize(serializer.serializeToString(root), {
    USE_PROFILES: { svg: true },
  });
}

export function LayersStudioModal({
  initialSvg,
  initialTitle,
  activeChatTitle,
  onClose,
  onSendSvgToChat,
}: LayersStudioModalProps) {
  const defaultTemplate = SVG_TEMPLATES[0];
  const [title, setTitle] = useState(initialTitle || defaultTemplate.title);
  const [originalSvg, setOriginalSvg] = useState(initialSvg || defaultTemplate.svg);
  const [svgCode, setSvgCode] = useState(() =>
    DOMPurify.sanitize(initialSvg || defaultTemplate.svg, {
      USE_PROFILES: { svg: true },
    })
  );
  const [editorTab, setEditorTab] = useState<'layers' | 'text' | 'colors'>('layers');
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialSvg) {
      const sanitized = DOMPurify.sanitize(initialSvg, { USE_PROFILES: { svg: true } });
      setOriginalSvg(sanitized);
      setSvgCode(sanitized);
      setTitle(initialTitle || 'بطاقة مخصصة');
    }
  }, [initialSvg, initialTitle]);

  const sanitizedPreview = useMemo(
    () => DOMPurify.sanitize(svgCode, { USE_PROFILES: { svg: true } }),
    [svgCode]
  );

  const { layers, texts } = useMemo(() => parseSvgStructure(svgCode), [svgCode]);
  const palette = useMemo(() => extractPaletteColors(svgCode), [svgCode]);

  const selectTemplate = (tplId: string) => {
    const found = SVG_TEMPLATES.find((t) => t.id === tplId);
    if (!found) return;
    const sanitized = DOMPurify.sanitize(found.svg, { USE_PROFILES: { svg: true } });
    setOriginalSvg(sanitized);
    setSvgCode(sanitized);
    setTitle(found.title);
    setUploadError('');
  };

  const handleUploadSvg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      if (!looksLikeSvg(raw)) {
        setUploadError('الملف المختار ليس ملف SVG صالحاً.');
        return;
      }
      const sanitized = DOMPurify.sanitize(raw, { USE_PROFILES: { svg: true } });
      setOriginalSvg(sanitized);
      setSvgCode(sanitized);
      setTitle(file.name.replace(/\.svg$/i, '') || 'رسم مستورد');
      setUploadError('');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleLayerVisibility = (layerIndex: number) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (root) => {
        const groups = Array.from(root.children).filter(
          (el) => el.tagName.toLowerCase() === 'g'
        );
        const target = groups[layerIndex];
        if (!target) return;
        const hidden = target.getAttribute('display') === 'none';
        if (hidden) {
          target.removeAttribute('display');
        } else {
          target.setAttribute('display', 'none');
        }
      })
    );
  };

  const reorderLayer = (layerIndex: number, delta: number) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (root) => {
        const groups = Array.from(root.children).filter(
          (el) => el.tagName.toLowerCase() === 'g'
        );
        const reordered = moveItem(groups, layerIndex, delta);
        if (reordered === groups) return;
        for (const g of groups) {
          root.removeChild(g);
        }
        for (const g of reordered) {
          root.appendChild(g);
        }
      })
    );
  };

  const updateTextNode = (textIndex: number, value: string) => {
    setSvgCode((prev) =>
      mutateSvg(prev, (root) => {
        const textEls = Array.from(root.querySelectorAll('text'));
        const target = textEls[textIndex];
        if (target) target.textContent = value;
      })
    );
  };

  const updateColorHex = (fromHex: string, toHex: string) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(toHex)) return;
    setSvgCode((prev) =>
      DOMPurify.sanitize(replaceSvgColor(prev, fromHex, toHex), {
        USE_PROFILES: { svg: true },
      })
    );
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([sanitizedPreview], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildSvgFileName(title);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="محرر الطبقات والملصقات"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-2xl bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E4E8EC] dark:border-[#242F3D] shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#17212B] dark:text-[#F5F5F5] truncate">
              محرر الطبقات والملصقات
            </h2>
            <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] truncate">
              عدّل ترتيب الطبقات والنصوص والألوان ثم أرسل البطاقة إلى «{activeChatTitle}»
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق محرر الطبقات"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B7C8C] hover:bg-[#F0F2F5] dark:hover:bg-[#232E3C]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Main workspace */}
        <div className="flex-1 overflow-y-auto custom-scroll grid grid-cols-1 lg:grid-cols-12">
          {/* Preview & Templates */}
          <div className="lg:col-span-7 p-4 sm:p-5 flex flex-col gap-4 bg-[#F4F6F8] dark:bg-[#0E1621] border-b lg:border-b-0 lg:border-l border-[#E4E8EC] dark:border-[#242F3D]">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="عنوان البطاقة"
                className="flex-1 h-9 px-3 rounded-lg bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] text-sm font-semibold text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] text-xs font-medium text-[#17212B] dark:text-[#F5F5F5] hover:bg-[#F8FAFC] dark:hover:bg-[#202B36] whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>استيراد SVG</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg,image/svg+xml"
                onChange={handleUploadSvg}
                className="hidden"
              />
            </div>

            {uploadError && (
              <p className="text-xs font-medium text-[#DC2626]">{uploadError}</p>
            )}

            <div className="flex-1 min-h-[220px] flex items-center justify-center rounded-2xl p-4 bg-white dark:bg-[#17212B] border border-[#E4E8EC] dark:border-[#242F3D] [&_svg]:max-h-[300px] [&_svg]:w-full [&_svg]:h-auto">
              <div
                className="w-full"
                dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
              />
            </div>

            {/* Template strip */}
            <div>
              <div className="text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-2">
                قوالب جاهزة متعددة الطبقات
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SVG_TEMPLATES.map((tpl) => {
                  const isCurrent = title === tpl.title;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => selectTemplate(tpl.id)}
                      className={`p-2 rounded-xl text-start border transition-colors ${
                        isCurrent
                          ? 'bg-[#2481CC]/10 border-[#2481CC] text-[#1A5E96] dark:text-[#6AB3F3]'
                          : 'bg-white dark:bg-[#17212B] border-[#E4E8EC] dark:border-[#242F3D] text-[#17212B] dark:text-[#F5F5F5] hover:border-[#2481CC]/50'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{tpl.title}</div>
                      <div className="text-[10.5px] text-[#6B7C8C] dark:text-[#8A9AA9] truncate mt-0.5">
                        {tpl.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Controls column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="grid grid-cols-3 border-b border-[#E4E8EC] dark:border-[#242F3D] px-2">
              {[
                { id: 'layers' as const, label: `الطبقات (${layers.length})` },
                { id: 'text' as const, label: `النصوص (${texts.length})` },
                { id: 'colors' as const, label: `الألوان (${palette.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`py-3 text-xs font-semibold border-b-2 transition-colors tabular-nums ${
                    editorTab === t.id
                      ? 'border-[#2481CC] text-[#2481CC] dark:text-[#6AB3F3]'
                      : 'border-transparent text-[#6B7C8C] dark:text-[#8A9AA9]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 p-4 space-y-2.5 overflow-y-auto custom-scroll max-h-[340px] lg:max-h-none">
              {editorTab === 'layers' && (
                <>
                  {layers.length === 0 ? (
                    <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] text-center py-6">
                      لا يحتوي هذا الرسم على مجموعات طبقات (`&lt;g&gt;`).
                    </p>
                  ) : (
                    layers.map((layer, idx) => (
                      <div
                        key={`${layer.id}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#242F3D]"
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium truncate ${
                              layer.visible
                                ? 'text-[#17212B] dark:text-[#F5F5F5]'
                                : 'text-[#8B9AA7] line-through'
                            }`}
                          >
                            {layer.label}
                          </div>
                          <div className="text-[10.5px] text-[#6B7C8C] font-mono truncate">
                            {layer.id}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => reorderLayer(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`تحريك طبقة ${layer.label} للخلف`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => reorderLayer(idx, 1)}
                            disabled={idx === layers.length - 1}
                            aria-label={`تحريك طبقة ${layer.label} للأمام`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-[#54656F] dark:text-[#B4C1CD] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLayerVisibility(idx)}
                            aria-label={layer.visible ? `إخفاء طبقة ${layer.label}` : `إظهار طبقة ${layer.label}`}
                            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                              layer.visible
                                ? 'text-[#2481CC] hover:bg-[#2481CC]/10'
                                : 'text-[#8B9AA7] hover:bg-black/5'
                            }`}
                          >
                            {layer.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}

              {editorTab === 'text' && (
                <>
                  {texts.length === 0 ? (
                    <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] text-center py-6">
                      لا توجد نصوص قابلة للتحرير داخل هذا الرسم.
                    </p>
                  ) : (
                    texts.map((t) => (
                      <div key={t.index}>
                        <label
                          htmlFor={`svg-text-${t.index}`}
                          className="block text-xs font-semibold text-[#54656F] dark:text-[#B4C1CD] mb-1"
                        >
                          النص {t.index + 1}
                        </label>
                        <input
                          id={`svg-text-${t.index}`}
                          type="text"
                          value={t.content}
                          onChange={(e) => updateTextNode(t.index, e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#2C3B4C] text-sm text-[#17212B] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#2481CC]/40"
                        />
                      </div>
                    ))
                  )}
                </>
              )}

              {editorTab === 'colors' && (
                <div className="grid grid-cols-2 gap-2">
                  {palette.map((item) => (
                    <label
                      key={item.hex}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F4F6F8] dark:bg-[#0E1621] border border-[#E4E8EC] dark:border-[#242F3D] cursor-pointer"
                    >
                      <input
                        type="color"
                        value={item.hex}
                        onChange={(e) => updateColorHex(item.hex, e.target.value)}
                        aria-label={`تغيير اللون ${item.hex}`}
                        className="h-7 w-7 rounded-md border-0 cursor-pointer bg-transparent p-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-medium text-[#17212B] dark:text-[#F5F5F5]">
                          {item.hex}
                        </div>
                        <div className="text-[10.5px] text-[#6B7C8C] tabular-nums">
                          {item.count} استخدام
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-t border-[#E4E8EC] dark:border-[#242F3D] bg-[#F8FAFC] dark:bg-[#131C26] shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSvgCode(originalSvg)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#54656F] dark:text-[#B4C1CD] hover:bg-black/5 dark:hover:bg-white/5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة ضبط</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#D4DBE2] dark:border-[#324152] text-[#17212B] dark:text-[#F5F5F5] hover:bg-white dark:hover:bg-[#1E2C3A]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تصدير SVG</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onSendSvgToChat(sanitizedPreview, title.trim() || 'بطاقة مخصصة');
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-semibold bg-[#2481CC] hover:bg-[#1E70B3] text-white transition-colors"
          >
            <Send className="h-3.5 w-3.5 -scale-x-100" />
            <span>إرسال إلى المحادثة</span>
          </button>
        </div>
      </div>
    </div>
  );
}
