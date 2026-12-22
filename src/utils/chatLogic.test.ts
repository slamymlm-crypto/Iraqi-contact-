import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMembersToChat,
  buildInviteMatrix,
  buildInviteUrl,
  createGroupChat,
  extractInviteCode,
  filterAndSortChats,
  formatDuration,
  getInitials,
  getPollStats,
  removeMemberFromChat,
  toggleMemberAdminRole,
  toggleMessageReaction,
  voteOnPoll,
} from './chatLogic';
import type { Chat, Contact, Message, PollData } from '../types';

const owner = {
  id: 'me',
  name: 'أحمد',
  username: 'ahmad',
  role: 'owner' as const,
  avatarColor: '#2481CC',
};

const contacts: Contact[] = [
  {
    id: 'c1',
    name: 'سارة المنصور',
    username: 'sara',
    bio: 'مصممة واجهات',
    avatarColor: '#3B82F6',
    statusText: 'متصل',
    isOnline: true,
  },
  {
    id: 'c2',
    name: 'طارق العلي',
    username: 'tariq',
    bio: 'مهندس معماري',
    avatarColor: '#10B981',
    statusText: 'آخر ظهور منذ ٥ دقائق',
    isOnline: false,
  },
];

test('extractInviteCode handles full URLs, relative paths, and bare codes', () => {
  assert.equal(extractInviteCode('https://sahab.app/join/ab12cd34'), 'AB12CD34');
  assert.equal(extractInviteCode('sahab.app/join/design99'), 'DESIGN99');
  assert.equal(extractInviteCode('team_01'), 'TEAM_01');
  assert.equal(extractInviteCode('   '), null);
  assert.equal(extractInviteCode('مرحبا كيف حالك'), null);
});

test('createGroupChat builds group with invite code, owner, and members', () => {
  const group = createGroupChat({
    title: 'فريق المشروع',
    description: 'تنسيق المهام الأسبوعية',
    type: 'group',
    isPublic: false,
    avatarColor: '#2481CC',
    owner,
    selectedContacts: contacts,
  });

  assert.equal(group.type, 'group');
  assert.equal(group.members.length, 3);
  assert.ok(group.inviteCode && group.inviteCode.length === 8);
  assert.ok(buildInviteUrl(group.inviteCode).includes(group.inviteCode));
  assert.equal(group.messages.length, 1);
  assert.equal(group.messages[0].kind, 'system');
});

test('addMembersToChat, toggleMemberAdminRole, and removeMemberFromChat manage group membership', () => {
  const group = createGroupChat({
    title: 'مجموعة التطوير',
    description: '',
    type: 'group',
    isPublic: true,
    avatarColor: '#2481CC',
    owner,
    selectedContacts: [contacts[0]],
  });

  const expanded = addMembersToChat(group, [contacts[0], contacts[1]]);
  assert.equal(expanded.members.length, 3);

  const promoted = toggleMemberAdminRole(expanded, 'c2');
  assert.equal(promoted.members.find((m) => m.id === 'c2')?.role, 'admin');

  const ownerStillOwner = toggleMemberAdminRole(promoted, 'me');
  assert.equal(ownerStillOwner.members.find((m) => m.id === 'me')?.role, 'owner');

  const removed = removeMemberFromChat(ownerStillOwner, 'c1');
  assert.equal(removed.members.length, 2);
  assert.equal(removed.members.find((m) => m.id === 'c1'), undefined);
});

test('filterAndSortChats prioritizes pinned chats and respects folders and search', () => {
  const base: Chat[] = [
    {
      ...createGroupChat({
        title: 'أخبار التقنية',
        description: '',
        type: 'channel',
        isPublic: true,
        avatarColor: '#111',
        owner,
        selectedContacts: [],
      }),
      id: 'ch1',
      pinned: false,
      unreadCount: 3,
      lastMessageAt: '2026-12-22T10:00:00Z',
    },
    {
      ...createGroupChat({
        title: 'فريق التصميم',
        description: 'مجموعة UI',
        type: 'group',
        isPublic: false,
        avatarColor: '#222',
        owner,
        selectedContacts: contacts,
      }),
      id: 'gr1',
      pinned: true,
      unreadCount: 0,
      lastMessageAt: '2026-12-21T10:00:00Z',
    },
  ];

  const sortedAll = filterAndSortChats(base, 'all', '');
  assert.equal(sortedAll[0].id, 'gr1');

  const onlyUnread = filterAndSortChats(base, 'unread', '');
  assert.equal(onlyUnread.length, 1);
  assert.equal(onlyUnread[0].id, 'ch1');

  const searchDesign = filterAndSortChats(base, 'all', 'التصميم');
  assert.equal(searchDesign.length, 1);
  assert.equal(searchDesign[0].id, 'gr1');
});

test('toggleMessageReaction adds, increments, and removes reaction cleanly', () => {
  const msg: Message = {
    id: 'm1',
    chatId: 'c1',
    senderId: 'sara',
    senderName: 'سارة',
    isOutgoing: false,
    kind: 'text',
    text: 'رائع!',
    timestamp: '2026-12-22T10:00:00Z',
    status: 'read',
    reactions: [],
  };

  const r1 = toggleMessageReaction(msg, '👍');
  assert.deepEqual(r1.reactions, [{ emoji: '👍', count: 1, reactedByMe: true }]);

  const r2 = toggleMessageReaction(r1, '👍');
  assert.deepEqual(r2.reactions, []);
});

test('voteOnPoll handles single choice and stats accurately', () => {
  const poll: PollData = {
    question: 'موعد الاجتماع؟',
    allowMultiple: false,
    isAnonymous: false,
    options: [
      { id: 'o1', text: 'الأحد', voterIds: ['u1'] },
      { id: 'o2', text: 'الاثنين', voterIds: [] },
    ],
  };

  const v1 = voteOnPoll(poll, 'o1', 'me');
  assert.equal(v1.options[0].voterIds.length, 2);

  const v2 = voteOnPoll(v1, 'o2', 'me');
  assert.equal(v2.options[0].voterIds.includes('me'), false);
  assert.equal(v2.options[1].voterIds.includes('me'), true);

  const stats = getPollStats(v2);
  assert.equal(stats.totalVotes, 2);
  assert.equal(stats.maxVotes, 1);
});

test('formatDuration, getInitials, and buildInviteMatrix produce valid deterministic output', () => {
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(0), '0:00');
  assert.equal(getInitials('لينا الخطيب'), 'ل خ');
  assert.equal(getInitials('عمر الدباس'), 'ع د');
  assert.equal(getInitials('نور الزهراء'), 'ن ز');
  const m1 = buildInviteMatrix('SAHAB123', 15);
  const m2 = buildInviteMatrix('SAHAB123', 15);
  assert.equal(m1.length, 15);
  assert.deepEqual(m1, m2);
});
