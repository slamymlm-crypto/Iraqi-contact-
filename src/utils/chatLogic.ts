import type { Chat, ChatFolder, ChatMember, Contact, Message, PollData } from '../types';

export const INVITE_BASE_URL = 'https://sahab.app/join/';

export function generateInviteCode(seedText?: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 2166136261;
  const source = `${seedText ?? 'grp'}-${Date.now()}-${Math.random()}`;
  for (let i = 0; i < source.length; i++) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let code = '';
  let val = Math.abs(hash);
  for (let i = 0; i < 8; i++) {
    code += alphabet[val % alphabet.length];
    val = Math.floor(val / alphabet.length) + (i + 7) * 31;
  }
  return code;
}

export function buildInviteUrl(inviteCode: string): string {
  return `${INVITE_BASE_URL}${inviteCode.trim().toUpperCase()}`;
}

export function extractInviteCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/(?:sahab\.app\/join\/|\/join\/)([A-Za-z0-9_-]{4,24})/i);
  if (match?.[1]) {
    return match[1].toUpperCase();
  }

  if (/^[A-Za-z0-9_-]{4,24}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }

  return null;
}

export function filterAndSortChats(
  chats: Chat[],
  folder: ChatFolder,
  searchQuery: string
): Chat[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return [...chats]
    .filter((chat) => {
      if (folder === 'direct' && chat.type !== 'direct' && chat.type !== 'saved') return false;
      if (folder === 'group' && chat.type !== 'group') return false;
      if (folder === 'channel' && chat.type !== 'channel') return false;
      if (folder === 'unread' && chat.unreadCount <= 0) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        chat.title,
        chat.description,
        chat.lastMessagePreview,
        chat.inviteCode ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
    });
}

export function toggleMessageReaction(message: Message, emoji: string): Message {
  const existing = message.reactions.find((r) => r.emoji === emoji);
  if (existing) {
    if (existing.reactedByMe) {
      const nextCount = existing.count - 1;
      return {
        ...message,
        reactions:
          nextCount <= 0
            ? message.reactions.filter((r) => r.emoji !== emoji)
            : message.reactions.map((r) =>
                r.emoji === emoji ? { ...r, count: nextCount, reactedByMe: false } : r
              ),
      };
    }
    return {
      ...message,
      reactions: message.reactions.map((r) =>
        r.emoji === emoji ? { ...r, count: r.count + 1, reactedByMe: true } : r
      ),
    };
  }
  return {
    ...message,
    reactions: [...message.reactions, { emoji, count: 1, reactedByMe: true }],
  };
}

export function voteOnPoll(poll: PollData, optionId: string, voterId: string): PollData {
  const nextOptions = poll.options.map((option) => {
    const hasVoted = option.voterIds.includes(voterId);
    if (option.id === optionId) {
      if (hasVoted) {
        return {
          ...option,
          voterIds: option.voterIds.filter((id) => id !== voterId),
        };
      }
      return {
        ...option,
        voterIds: [...option.voterIds, voterId],
      };
    }
    if (!poll.allowMultiple && hasVoted) {
      return {
        ...option,
        voterIds: option.voterIds.filter((id) => id !== voterId),
      };
    }
    return option;
  });

  return {
    ...poll,
    options: nextOptions,
  };
}

export function getPollStats(poll: PollData): { totalVotes: number; maxVotes: number } {
  const uniqueVoters = new Set<string>();
  let maxVotes = 0;
  for (const opt of poll.options) {
    for (const v of opt.voterIds) uniqueVoters.add(v);
    if (opt.voterIds.length > maxVotes) maxVotes = opt.voterIds.length;
  }
  return {
    totalVotes: poll.allowMultiple
      ? uniqueVoters.size
      : poll.options.reduce((sum, opt) => sum + opt.voterIds.length, 0),
    maxVotes,
  };
}

export function createGroupChat(params: {
  title: string;
  description: string;
  type: 'group' | 'channel';
  isPublic: boolean;
  avatarColor: string;
  owner: ChatMember;
  selectedContacts: Contact[];
}): Chat {
  const now = new Date().toISOString();
  const id = `${params.type}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const inviteCode = generateInviteCode(params.title);

  const members: ChatMember[] = [
    params.owner,
    ...params.selectedContacts.map((c) => ({
      id: c.id,
      name: c.name,
      username: c.username,
      role: 'member' as const,
      avatarUrl: c.avatarUrl,
      avatarColor: c.avatarColor,
    })),
  ];

  const createdLabel =
    params.type === 'channel'
      ? `تم إنشاء القناة «${params.title.trim()}»`
      : `تم إنشاء المجموعة «${params.title.trim()}» وإضافة ${members.length} أعضاء`;

  const systemMessage: Message = {
    id: `msg-sys-${Date.now()}`,
    chatId: id,
    senderId: 'system',
    senderName: 'النظام',
    isOutgoing: false,
    kind: 'system',
    text: createdLabel,
    timestamp: now,
    status: 'read',
    reactions: [],
  };

  return {
    id,
    type: params.type,
    title: params.title.trim(),
    description: params.description.trim() || (params.type === 'channel' ? 'قناة جديدة لنشر الأخبار والمحتوى.' : 'مجموعة دردشة جماعية ومشاركة ملفات.'),
    avatarColor: params.avatarColor,
    unreadCount: 0,
    pinned: false,
    muted: false,
    isPublic: params.isPublic,
    inviteCode,
    members,
    lastMessageAt: now,
    lastMessagePreview: createdLabel,
    messages: [systemMessage],
  };
}

export function addMembersToChat(chat: Chat, contactsToAdd: Contact[]): Chat {
  const existingIds = new Set(chat.members.map((m) => m.id));
  const newMembers = contactsToAdd
    .filter((c) => !existingIds.has(c.id))
    .map((c) => ({
      id: c.id,
      name: c.name,
      username: c.username,
      role: 'member' as const,
      avatarUrl: c.avatarUrl,
      avatarColor: c.avatarColor,
    }));

  if (newMembers.length === 0) return chat;

  const now = new Date().toISOString();
  const names = newMembers.map((m) => m.name).join('، ');
  const sysMsg: Message = {
    id: `msg-sys-${Date.now()}`,
    chatId: chat.id,
    senderId: 'system',
    senderName: 'النظام',
    isOutgoing: false,
    kind: 'system',
    text: `تمت إضافة ${names} إلى المحادثة`,
    timestamp: now,
    status: 'read',
    reactions: [],
  };

  return {
    ...chat,
    members: [...chat.members, ...newMembers],
    messages: [...chat.messages, sysMsg],
    lastMessageAt: now,
    lastMessagePreview: sysMsg.text,
  };
}

export function toggleMemberAdminRole(chat: Chat, memberId: string): Chat {
  return {
    ...chat,
    members: chat.members.map((m) => {
      if (m.id !== memberId || m.role === 'owner') return m;
      return { ...m, role: m.role === 'admin' ? 'member' : 'admin' };
    }),
  };
}

export function removeMemberFromChat(chat: Chat, memberId: string): Chat {
  const target = chat.members.find((m) => m.id === memberId);
  if (!target || target.role === 'owner') return chat;
  const now = new Date().toISOString();
  const sysMsg: Message = {
    id: `msg-sys-${Date.now()}`,
    chatId: chat.id,
    senderId: 'system',
    senderName: 'النظام',
    isOutgoing: false,
    kind: 'system',
    text: `تمت إزالة ${target.name}`,
    timestamp: now,
    status: 'read',
    reactions: [],
  };
  return {
    ...chat,
    members: chat.members.filter((m) => m.id !== memberId),
    messages: [...chat.messages, sysMsg],
    lastMessageAt: now,
    lastMessagePreview: sysMsg.text,
  };
}

export function formatTimeArabic(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'م' : 'ص';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${minutes} ${period}`;
}

export function formatDateDivider(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const dateKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  if (todayKey === dateKey) return 'اليوم';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;
  if (yKey === dateKey) return 'أمس';

  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
  }).format(d);
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => (p.length > 3 && p.startsWith('ال') ? p.slice(2) : p));
  if (parts.length === 0) return '؟';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)} ${parts[1].slice(0, 1)}`;
}

/**
 * Generates a deterministic QR-inspired visual matrix (17x17) from an invite code
 * so every group share card renders a clean, unique geometric code badge.
 */
export function buildInviteMatrix(code: string, size = 15): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4;
        const isCenter = r === 2 && c === 2;
        if (r0 + r < size && c0 + c < size) {
          matrix[r0 + r][c0 + c] = isBorder || isCenter;
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let seed = 1337;
  for (let i = 0; i < code.length; i++) {
    seed = (seed * 31 + code.charCodeAt(i) * (i + 3)) % 1000003;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      seed = (seed * 1103515245 + 12345 + r * 97 + c * 53) & 0x7fffffff;
      matrix[r][c] = (seed % 100) < 48;
    }
  }

  return matrix;
}
