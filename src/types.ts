export type ChatType = 'direct' | 'group' | 'channel' | 'saved';

export type ChatFolder = 'all' | 'direct' | 'group' | 'channel' | 'unread';

export type MessageKind = 'text' | 'image' | 'svg' | 'voice' | 'poll' | 'invite' | 'system';

export type WallpaperTheme = 'classic' | 'sage' | 'sand' | 'minimal';

export type FontScale = 'small' | 'normal' | 'large';

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatarUrl?: string;
  avatarColor: string;
}

export interface Contact {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatarUrl?: string;
  avatarColor: string;
  statusText: string;
  isOnline: boolean;
}

export interface ChatMember {
  id: string;
  name: string;
  username: string;
  role: 'owner' | 'admin' | 'member';
  avatarUrl?: string;
  avatarColor: string;
}

export interface Reaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  voterIds: string[];
}

export interface PollData {
  question: string;
  options: PollOption[];
  isAnonymous: boolean;
  allowMultiple: boolean;
}

export interface GroupInviteData {
  chatId: string;
  title: string;
  description: string;
  inviteCode: string;
  memberCount: number;
  chatType: 'group' | 'channel';
  avatarUrl?: string;
  avatarColor: string;
}

export interface MessageReplyRef {
  id: string;
  senderName: string;
  preview: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderColor?: string;
  senderAvatarUrl?: string;
  isOutgoing: boolean;
  kind: MessageKind;
  text: string;
  timestamp: string; // ISO string
  status: 'sent' | 'read';
  edited?: boolean;
  pinned?: boolean;
  replyTo?: MessageReplyRef;
  reactions: Reaction[];
  imageUrl?: string;
  imageCaption?: string;
  svgContent?: string;
  svgTitle?: string;
  voiceDurationSec?: number;
  voiceWaveform?: number[];
  poll?: PollData;
  invite?: GroupInviteData;
}

export interface Chat {
  id: string;
  type: ChatType;
  title: string;
  subtitle?: string;
  description: string;
  avatarUrl?: string;
  avatarColor: string;
  unreadCount: number;
  pinned: boolean;
  muted: boolean;
  isOnline?: boolean;
  isVerified?: boolean;
  isPublic?: boolean;
  inviteCode?: string;
  members: ChatMember[];
  lastMessageAt: string;
  lastMessagePreview: string;
  lastMessageSender?: string;
  draft?: string;
  messages: Message[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  wallpaper: WallpaperTheme;
  fontScale: FontScale;
}

export interface SvgTemplate {
  id: string;
  title: string;
  subtitle: string;
  svg: string;
}

export interface AppState {
  profile: UserProfile;
  contacts: Contact[];
  chats: Chat[];
  activeChatId: string | null;
  settings: AppSettings;
}
