import type { AppState, SvgTemplate } from '../types';

export const IMG_ME = '/src/assets/images/avatar_user_me_1797937699572.jpg';
export const IMG_SARA = '/src/assets/images/avatar_sara_1797937701301.jpg';
export const IMG_TARIQ = '/src/assets/images/avatar_tariq_1797937701862.jpg';
export const IMG_CHANNEL = '/src/assets/images/channel_design_1797937700680.jpg';
export const IMG_COURTYARD = '/src/assets/images/media_architecture_1797937702078.jpg';

export const SVG_TEMPLATES: SvgTemplate[] = [
  {
    id: 'group-banner',
    title: 'بطاقة ترحيب بالمجموعة',
    subtitle: '4 طبقات قابلة للتعديل · نص وألوان',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="600" height="320">
  <g id="layer-bg" data-label="الخلفية">
    <rect width="600" height="320" rx="24" fill="#0F2D4A" />
  </g>
  <g id="layer-shapes" data-label="الأشكال الهندسية">
    <circle cx="90" cy="70" r="110" fill="#1D5D9B" opacity="0.55" />
    <circle cx="520" cy="270" r="120" fill="#2481CC" opacity="0.45" />
    <rect x="34" y="34" width="532" height="252" rx="18" fill="none" stroke="#8CC8F5" stroke-width="2" opacity="0.45" />
  </g>
  <g id="layer-badge" data-label="شارة الطائرة الورقية">
    <circle cx="300" cy="108" r="36" fill="#2481CC" />
    <path d="M282 108 L318 92 L308 124 L298 113 L282 108 Z" fill="#FFFFFF" />
  </g>
  <g id="layer-text" data-label="النصوص الرئيسية">
    <text x="300" y="196" text-anchor="middle" font-family="Cairo, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">أهلاً بكم في المجموعة</text>
    <text x="300" y="236" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="18" fill="#CBE6FB">شاركوا أفكاركم وملفاتكم بكل سهولة</text>
  </g>
</svg>`,
  },
  {
    id: 'quote-card',
    title: 'ملصق اقتباس اليوم',
    subtitle: '3 طبقات · تباين دافئ وواضح',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="600" height="320">
  <g id="layer-canvas" data-label="لوحة الخلفية">
    <rect width="600" height="320" rx="24" fill="#F4F1EA" />
  </g>
  <g id="layer-accent" data-label="الزخرفة والإطار">
    <rect x="28" y="28" width="544" height="264" rx="16" fill="#FFFFFF" stroke="#D9D1C0" stroke-width="2" />
    <rect x="260" y="56" width="80" height="6" rx="3" fill="#2481CC" />
  </g>
  <g id="layer-copy" data-label="الاقتباس والمصدر">
    <text x="300" y="146" text-anchor="middle" font-family="Cairo, sans-serif" font-size="30" font-weight="700" fill="#17212B">البساطة هي قمة الإتقان</text>
    <text x="300" y="194" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="18" fill="#52606D">حين نجعل التواصل أسهل وأوضح</text>
    <text x="300" y="246" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="15" font-weight="600" fill="#2481CC">سحاب · اقتباس الأسبوع</text>
  </g>
</svg>`,
  },
  {
    id: 'event-invite',
    title: 'دعوة لاجتماع أو لقاء',
    subtitle: '4 طبقات · بطاقة فعالية جاهزة',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="600" height="320">
  <g id="layer-bg" data-label="الخلفية">
    <rect width="600" height="320" rx="24" fill="#12372A" />
  </g>
  <g id="layer-geometry" data-label="الخطوط الهندسية">
    <path d="M0 240 Q180 180 340 245 T600 220 L600 320 L0 320 Z" fill="#1E5240" />
    <circle cx="510" cy="84" r="56" fill="#4FAE4E" opacity="0.28" />
  </g>
  <g id="layer-divider" data-label="الفاصل العلوي">
    <rect x="210" y="54" width="180" height="34" rx="17" fill="#2E6F56" />
    <text x="300" y="77" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="14" font-weight="600" fill="#E8F8E7">موعد اللقاء الأسبوعي</text>
  </g>
  <g id="layer-content" data-label="التفاصيل والنصوص">
    <text x="300" y="158" text-anchor="middle" font-family="Cairo, sans-serif" font-size="36" font-weight="700" fill="#FFFFFF">جلسة نقاش التصميم</text>
    <text x="300" y="206" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="19" fill="#D4EED8">الخميس · الساعة 8:00 مساءً</text>
    <text x="300" y="266" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="15" fill="#A9DAB0">عبر مجموعة فريق التصميم والمعمار</text>
  </g>
</svg>`,
  },
  {
    id: 'sticker-thanks',
    title: 'ملصق شكر سريع',
    subtitle: '3 طبقات · ملصق دائري للمحادثات',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 260" width="420" height="260">
  <g id="layer-shadow" data-label="القاعدة">
    <rect x="24" y="24" width="372" height="212" rx="40" fill="#E4F2FE" stroke="#2481CC" stroke-width="5" />
  </g>
  <g id="layer-ornament" data-label="العلامات الجانبية">
    <circle cx="80" cy="84" r="14" fill="#4FAE4E" />
    <circle cx="340" cy="176" r="14" fill="#F59E0B" />
    <rect x="130" y="176" width="160" height="10" rx="5" fill="#2481CC" opacity="0.25" />
  </g>
  <g id="layer-text" data-label="نص الملصق">
    <text x="210" y="124" text-anchor="middle" font-family="Cairo, sans-serif" font-size="44" font-weight="700" fill="#17212B">شكراً لكم</text>
    <text x="210" y="160" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="17" font-weight="600" fill="#2481CC">جهد رائع من الجميع</text>
  </g>
</svg>`,
  },
];

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

export const INITIAL_STATE: AppState = {
  profile: {
    id: 'me',
    name: 'كريم الحسن',
    username: 'kareem_h',
    bio: 'مصمم منتجات رقمية ومهتم بتطبيقات التواصل السريعة.',
    avatarUrl: IMG_ME,
    avatarColor: '#2481CC',
  },
  contacts: [
    {
      id: 'sara',
      name: 'سارة المنصور',
      username: 'sara_m',
      bio: 'مصممة تجربة مستخدم ومحررة بصرية.',
      avatarUrl: IMG_SARA,
      avatarColor: '#3B82F6',
      statusText: 'متصلة الآن',
      isOnline: true,
    },
    {
      id: 'tariq',
      name: 'طارق العلي',
      username: 'tariq_arch',
      bio: 'مهندس معماري وباحث في التصميم الحضري.',
      avatarUrl: IMG_TARIQ,
      avatarColor: '#0F766E',
      statusText: 'آخر ظهور منذ 12 دقيقة',
      isOnline: false,
    },
    {
      id: 'lina',
      name: 'لينا الخطيب',
      username: 'lina_dev',
      bio: 'مطورة واجهات أمامية وتقنيات الويب.',
      avatarColor: '#7C3AED',
      statusText: 'متصلة الآن',
      isOnline: true,
    },
    {
      id: 'omar',
      name: 'عمر الدباس',
      username: 'omar_d',
      bio: 'كاتب محتوى ومدير مجتمعات تقنية.',
      avatarColor: '#D97706',
      statusText: 'آخر ظهور قبل ساعة',
      isOnline: false,
    },
    {
      id: 'noor',
      name: 'نور الزهراء',
      username: 'noor_z',
      bio: 'مختصة تصوير فوتوغرافي وإخراج فني.',
      avatarColor: '#DB2777',
      statusText: 'متصلة الآن',
      isOnline: true,
    },
  ],
  chats: [
    {
      id: 'grp-design',
      type: 'group',
      title: 'فريق التصميم والمعمار',
      description: 'مجموعة العمل لمراجعة التصاميم ومشاركة الملصقات ومناقشة تفاصيل الإصدار الجديد.',
      avatarColor: '#2481CC',
      unreadCount: 2,
      pinned: true,
      muted: false,
      isPublic: false,
      inviteCode: 'DSGN2026',
      members: [
        {
          id: 'me',
          name: 'كريم الحسن',
          username: 'kareem_h',
          role: 'owner',
          avatarUrl: IMG_ME,
          avatarColor: '#2481CC',
        },
        {
          id: 'sara',
          name: 'سارة المنصور',
          username: 'sara_m',
          role: 'admin',
          avatarUrl: IMG_SARA,
          avatarColor: '#3B82F6',
        },
        {
          id: 'tariq',
          name: 'طارق العلي',
          username: 'tariq_arch',
          role: 'member',
          avatarUrl: IMG_TARIQ,
          avatarColor: '#0F766E',
        },
        {
          id: 'lina',
          name: 'لينا الخطيب',
          username: 'lina_dev',
          role: 'member',
          avatarColor: '#7C3AED',
        },
      ],
      lastMessageAt: minutesAgo(4),
      lastMessageSender: 'سارة المنصور',
      lastMessagePreview: 'ما رأيكم أن نعتمد بطاقة الترحيب الجديدة للمجموعة؟',
      messages: [
        {
          id: 'm-grp-sys',
          chatId: 'grp-design',
          senderId: 'system',
          senderName: 'النظام',
          isOutgoing: false,
          kind: 'system',
          text: 'أنشأ كريم الحسن مجموعة «فريق التصميم والمعمار»',
          timestamp: hoursAgo(26),
          status: 'read',
          reactions: [],
        },
        {
          id: 'm-grp-1',
          chatId: 'grp-design',
          senderId: 'tariq',
          senderName: 'طارق العلي',
          senderColor: '#0F766E',
          senderAvatarUrl: IMG_TARIQ,
          isOutgoing: false,
          kind: 'image',
          text: 'التقطت هذه الصورة اليوم للفناء المعماري، الإضاءة الطبيعية ملهمة جداً للوحة ألوان التطبيق.',
          imageUrl: IMG_COURTYARD,
          imageCaption: 'التقطت هذه الصورة اليوم للفناء المعماري، الإضاءة الطبيعية ملهمة جداً للوحة ألوان التطبيق.',
          timestamp: hoursAgo(5),
          status: 'read',
          reactions: [
            { emoji: '🔥', count: 3, reactedByMe: true },
            { emoji: '❤️', count: 2, reactedByMe: false },
          ],
        },
        {
          id: 'm-grp-2',
          chatId: 'grp-design',
          senderId: 'me',
          senderName: 'كريم الحسن',
          isOutgoing: true,
          kind: 'text',
          text: 'رائعة يا طارق! توازن الظلال مع الحجر الفاتح يعطينا فكرة ممتازة لخلفية الوضع الرملي.',
          timestamp: hoursAgo(4.5),
          status: 'read',
          pinned: true,
          replyTo: {
            id: 'm-grp-1',
            senderName: 'طارق العلي',
            preview: 'صورة: الفناء المعماري والإضاءة الطبيعية',
          },
          reactions: [{ emoji: '👍', count: 2, reactedByMe: false }],
        },
        {
          id: 'm-grp-3',
          chatId: 'grp-design',
          senderId: 'lina',
          senderName: 'لينا الخطيب',
          senderColor: '#7C3AED',
          isOutgoing: false,
          kind: 'poll',
          text: 'استطلاع رأي',
          timestamp: hoursAgo(2),
          status: 'read',
          reactions: [],
          poll: {
            question: 'ما هي الخلفية المفضلة للمحادثات في النسخة الأولى؟',
            isAnonymous: false,
            allowMultiple: false,
            options: [
              { id: 'opt-1', text: 'الأزرق الكلاسيكي الهادئ', voterIds: ['sara', 'tariq'] },
              { id: 'opt-2', text: 'الأخضر المائي الناعم', voterIds: ['lina'] },
              { id: 'opt-3', text: 'الرملي الدافئ البسيط', voterIds: [] },
            ],
          },
        },
        {
          id: 'm-grp-4',
          chatId: 'grp-design',
          senderId: 'sara',
          senderName: 'سارة المنصور',
          senderColor: '#2481CC',
          senderAvatarUrl: IMG_SARA,
          isOutgoing: false,
          kind: 'svg',
          text: 'بطاقة ترحيب بالمجموعة',
          svgTitle: 'بطاقة ترحيب بالمجموعة',
          svgContent: SVG_TEMPLATES[0].svg,
          timestamp: minutesAgo(14),
          status: 'read',
          reactions: [{ emoji: '🎉', count: 2, reactedByMe: false }],
        },
        {
          id: 'm-grp-5',
          chatId: 'grp-design',
          senderId: 'sara',
          senderName: 'سارة المنصور',
          senderColor: '#2481CC',
          senderAvatarUrl: IMG_SARA,
          isOutgoing: false,
          kind: 'text',
          text: 'ما رأيكم أن نعتمد بطاقة الترحيب الجديدة للمجموعة؟ يمكنكم تعديل نصوصها وألوانها من محرر الطبقات مباشرة.',
          timestamp: minutesAgo(4),
          status: 'read',
          reactions: [],
        },
      ],
    },
    {
      id: 'chat-sara',
      type: 'direct',
      title: 'سارة المنصور',
      description: 'مصممة تجربة مستخدم ومحررة بصرية.',
      avatarUrl: IMG_SARA,
      avatarColor: '#3B82F6',
      unreadCount: 0,
      pinned: true,
      muted: false,
      isOnline: true,
      members: [
        {
          id: 'me',
          name: 'كريم الحسن',
          username: 'kareem_h',
          role: 'owner',
          avatarUrl: IMG_ME,
          avatarColor: '#2481CC',
        },
        {
          id: 'sara',
          name: 'سارة المنصور',
          username: 'sara_m',
          role: 'member',
          avatarUrl: IMG_SARA,
          avatarColor: '#3B82F6',
        },
      ],
      lastMessageAt: minutesAgo(28),
      lastMessagePreview: 'أرسلت لك رابط الدعوة لمجموعة القهوة والبرمجة!',
      messages: [
        {
          id: 'm-sara-1',
          chatId: 'chat-sara',
          senderId: 'sara',
          senderName: 'سارة المنصور',
          isOutgoing: false,
          kind: 'voice',
          text: 'رسالة صوتية',
          voiceDurationSec: 23,
          voiceWaveform: [28, 45, 72, 60, 35, 80, 92, 65, 50, 74, 88, 54, 38, 62, 79, 44, 30, 56, 68, 40, 26],
          timestamp: hoursAgo(1.5),
          status: 'read',
          reactions: [{ emoji: '👍', count: 1, reactedByMe: true }],
        },
        {
          id: 'm-sara-2',
          chatId: 'chat-sara',
          senderId: 'me',
          senderName: 'كريم الحسن',
          isOutgoing: true,
          kind: 'text',
          text: 'ممتاز، هل يمكنك مشاركة دعوة مجموعة القهوة والبرمجة هنا لأرسلها لبقية الفريق؟',
          timestamp: minutesAgo(40),
          status: 'read',
          reactions: [],
        },
        {
          id: 'm-sara-3',
          chatId: 'chat-sara',
          senderId: 'sara',
          senderName: 'سارة المنصور',
          isOutgoing: false,
          kind: 'invite',
          text: 'أرسلت لك رابط الدعوة لمجموعة القهوة والبرمجة!',
          timestamp: minutesAgo(28),
          status: 'read',
          reactions: [],
          invite: {
            chatId: 'grp-coffee',
            title: 'نادي القهوة والبرمجة',
            description: 'مساحة ودية لمناقشة المشاريع الجانبية وتبادل النصائح البرمجية.',
            inviteCode: 'CODE2026',
            memberCount: 3,
            chatType: 'group',
            avatarColor: '#D97706',
          },
        },
      ],
    },
    {
      id: 'grp-coffee',
      type: 'group',
      title: 'نادي القهوة والبرمجة',
      description: 'مساحة ودية لمناقشة المشاريع الجانبية وتبادل النصائح البرمجية وأفضل المقاهي للعمل.',
      avatarColor: '#D97706',
      unreadCount: 1,
      pinned: false,
      muted: false,
      isPublic: true,
      inviteCode: 'CODE2026',
      members: [
        {
          id: 'me',
          name: 'كريم الحسن',
          username: 'kareem_h',
          role: 'admin',
          avatarUrl: IMG_ME,
          avatarColor: '#2481CC',
        },
        {
          id: 'omar',
          name: 'عمر الدباس',
          username: 'omar_d',
          role: 'owner',
          avatarColor: '#D97706',
        },
        {
          id: 'noor',
          name: 'نور الزهراء',
          username: 'noor_z',
          role: 'member',
          avatarColor: '#DB2777',
        },
      ],
      lastMessageAt: hoursAgo(3),
      lastMessageSender: 'عمر الدباس',
      lastMessagePreview: 'هل جربتم ميزة إنشاء المجموعات ومشاركة الرابط المباشر؟',
      messages: [
        {
          id: 'm-cof-1',
          chatId: 'grp-coffee',
          senderId: 'omar',
          senderName: 'عمر الدباس',
          senderColor: '#D97706',
          isOutgoing: false,
          kind: 'text',
          text: 'مساء الخير جميعاً! هل جربتم ميزة إنشاء المجموعات ومشاركة الرابط المباشر؟',
          timestamp: hoursAgo(3),
          status: 'read',
          reactions: [{ emoji: '☕', count: 2, reactedByMe: false }],
        },
      ],
    },
    {
      id: 'ch-design',
      type: 'channel',
      title: 'إلهام التصميم العربي',
      description: 'قناة يومية لمشاركة نماذج الخطوط العربية وتصاميم الواجهات والملصقات الهندسية.',
      avatarUrl: IMG_CHANNEL,
      avatarColor: '#0F4C81',
      unreadCount: 0,
      pinned: false,
      muted: true,
      isVerified: true,
      isPublic: true,
      inviteCode: 'ARABICUI',
      members: [
        {
          id: 'me',
          name: 'كريم الحسن',
          username: 'kareem_h',
          role: 'owner',
          avatarUrl: IMG_ME,
          avatarColor: '#2481CC',
        },
        {
          id: 'sara',
          name: 'سارة المنصور',
          username: 'sara_m',
          role: 'admin',
          avatarUrl: IMG_SARA,
          avatarColor: '#3B82F6',
        },
      ],
      lastMessageAt: hoursAgo(9),
      lastMessagePreview: 'قاعدة الأسبوع: حافظ على تباين مريح ومساحات بيضاء متوازنة.',
      messages: [
        {
          id: 'm-ch-1',
          chatId: 'ch-design',
          senderId: 'ch-design',
          senderName: 'إلهام التصميم العربي',
          isOutgoing: false,
          kind: 'svg',
          text: 'ملصق اقتباس اليوم',
          svgTitle: 'ملصق اقتباس اليوم',
          svgContent: SVG_TEMPLATES[1].svg,
          timestamp: hoursAgo(9.2),
          status: 'read',
          reactions: [
            { emoji: '❤️', count: 14, reactedByMe: true },
            { emoji: '👏', count: 7, reactedByMe: false },
          ],
        },
        {
          id: 'm-ch-2',
          chatId: 'ch-design',
          senderId: 'ch-design',
          senderName: 'إلهام التصميم العربي',
          isOutgoing: false,
          kind: 'text',
          text: 'قاعدة الأسبوع: حافظ على تباين مريح ومساحات بيضاء متوازنة ليقرأ المستخدم الرسائل الطويلة دون إجهاد.',
          timestamp: hoursAgo(9),
          status: 'read',
          reactions: [{ emoji: '🔥', count: 9, reactedByMe: false }],
        },
      ],
    },
    {
      id: 'chat-tariq',
      type: 'direct',
      title: 'طارق العلي',
      description: 'مهندس معماري وباحث في التصميم الحضري.',
      avatarUrl: IMG_TARIQ,
      avatarColor: '#0F766E',
      unreadCount: 0,
      pinned: false,
      muted: false,
      isOnline: false,
      members: [
        {
          id: 'me',
          name: 'كريم الحسن',
          username: 'kareem_h',
          role: 'owner',
          avatarUrl: IMG_ME,
          avatarColor: '#2481CC',
        },
        {
          id: 'tariq',
          name: 'طارق العلي',
          username: 'tariq_arch',
          role: 'member',
          avatarUrl: IMG_TARIQ,
          avatarColor: '#0F766E',
        },
      ],
      lastMessageAt: hoursAgo(22),
      lastMessagePreview: 'ممتاز، سأرفع باقي الصور في المجموعة مساء اليوم.',
      messages: [
        {
          id: 'm-t-1',
          chatId: 'chat-tariq',
          senderId: 'tariq',
          senderName: 'طارق العلي',
          isOutgoing: false,
          kind: 'text',
          text: 'ممتاز، سأرفع باقي الصور في المجموعة مساء اليوم.',
          timestamp: hoursAgo(22),
          status: 'read',
          reactions: [],
        },
      ],
    },
    {
      id: 'saved',
      type: 'saved',
      title: 'الرسائل المحفوظة',
      description: 'مساحتك الخاصة لحفظ الروابط والملاحظات والملصقات المعدّلة.',
      avatarColor: '#2AABEE',
      unreadCount: 0,
      pinned: false,
      muted: false,
      members: [
        {
          id: 'me',
          name: 'كريم الحسن',
          username: 'kareem_h',
          role: 'owner',
          avatarUrl: IMG_ME,
          avatarColor: '#2481CC',
        },
      ],
      lastMessageAt: hoursAgo(30),
      lastMessagePreview: 'ملاحظة: مشاركة رابط الدعوة للمجموعة مع الأصدقاء الجدد.',
      messages: [
        {
          id: 'm-sv-1',
          chatId: 'saved',
          senderId: 'me',
          senderName: 'كريم الحسن',
          isOutgoing: true,
          kind: 'text',
          text: 'ملاحظة: مشاركة رابط الدعوة للمجموعة مع الأصدقاء الجدد.',
          timestamp: hoursAgo(30),
          status: 'read',
          reactions: [],
        },
      ],
    },
  ],
  activeChatId: 'grp-design',
  settings: {
    theme: 'light',
    wallpaper: 'classic',
    fontScale: 'normal',
  },
};
