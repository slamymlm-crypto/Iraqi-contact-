import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Users, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { MessageBubble } from './components/MessageBubble';
import { ChatComposer } from './components/ChatComposer';
import { InfoDrawer } from './components/InfoDrawer';
import { NewChatModal, type NewChatTab } from './components/NewChatModal';
import { ShareGroupModal } from './components/ShareGroupModal';
import { PollModal } from './components/PollModal';
import { LayersStudioModal } from './components/LayersStudioModal';
import { SettingsModal } from './components/SettingsModal';
import { INITIAL_STATE } from './data/seedData';
import {
  addMembersToChat,
  createGroupChat,
  formatDateDivider,
  generateInviteCode,
  removeMemberFromChat,
  toggleMemberAdminRole,
  toggleMessageReaction,
  voteOnPoll,
} from './utils/chatLogic';
import type {
  AppSettings,
  AppState,
  Chat,
  ChatFolder,
  Message,
  PollData,
  UserProfile,
} from './types';

const STORAGE_KEY = 'sahab_messenger_state_v1';

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.chats) || !parsed.profile) {
      return INITIAL_STATE;
    }
    return {
      profile: parsed.profile,
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : INITIAL_STATE.contacts,
      chats: parsed.chats,
      activeChatId: parsed.activeChatId ?? parsed.chats[0]?.id ?? null,
      settings: parsed.settings ?? INITIAL_STATE.settings,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [folder, setFolder] = useState<ChatFolder>('all');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatSearchQuery, setInChatSearchQuery] = useState('');
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [newChatModal, setNewChatModal] = useState<NewChatTab | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);
  const [layersStudioState, setLayersStudioState] = useState<{
    open: boolean;
    svg?: string;
    title?: string;
  }>({ open: false });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [state]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state.settings.theme]);

  const activeChat = useMemo(
    () => state.chats.find((c) => c.id === state.activeChatId) ?? null,
    [state.chats, state.activeChatId]
  );

  // Auto-scroll to bottom when active chat changes or message count grows
  useEffect(() => {
    if (!inChatSearchOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChat?.id, activeChat?.messages.length, inChatSearchOpen]);

  const visibleMessages = useMemo(() => {
    if (!activeChat) return [];
    const q = inChatSearchQuery.trim().toLowerCase();
    if (!q) return activeChat.messages;
    return activeChat.messages.filter((m) =>
      `${m.text} ${m.imageCaption ?? ''} ${m.svgTitle ?? ''} ${m.poll?.question ?? ''} ${m.invite?.title ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [activeChat, inChatSearchQuery]);

  const pinnedMessage = useMemo(() => {
    if (!activeChat) return undefined;
    for (let i = activeChat.messages.length - 1; i >= 0; i--) {
      if (activeChat.messages[i].pinned) return activeChat.messages[i];
    }
    return undefined;
  }, [activeChat]);

  const shareableGroups = useMemo(
    () => state.chats.filter((c) => c.type === 'group' || c.type === 'channel'),
    [state.chats]
  );

  const wallpaperClass = `chat-wallpaper-${state.settings.wallpaper}`;

  const updateChat = (chatId: string, updater: (chat: Chat) => Chat) => {
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) => (c.id === chatId ? updater(c) : c)),
    }));
  };

  const selectChat = (chatId: string) => {
    setState((prev) => ({
      ...prev,
      activeChatId: chatId,
      chats: prev.chats.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c)),
    }));
    setMobileShowChat(true);
    setReplyTo(null);
    setEditingMessage(null);
    setInChatSearchOpen(false);
    setInChatSearchQuery('');
  };

  const appendOutgoingMessage = (
    chatId: string,
    partial: Partial<Message> & Pick<Message, 'kind' | 'text'>,
    previewText?: string
  ) => {
    const now = new Date().toISOString();
    const newMsg: Message = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      chatId,
      senderId: state.profile.id,
      senderName: state.profile.name,
      isOutgoing: true,
      timestamp: now,
      status: 'read',
      reactions: [],
      replyTo: replyTo
        ? {
            id: replyTo.id,
            senderName: replyTo.senderName,
            preview: replyTo.text || replyTo.svgTitle || 'رسالة وسائط',
          }
        : undefined,
      ...partial,
    };

    updateChat(chatId, (chat) => ({
      ...chat,
      draft: '',
      messages: [...chat.messages, newMsg],
      lastMessageAt: now,
      lastMessageSender: state.profile.name,
      lastMessagePreview: previewText ?? partial.text,
    }));
    setReplyTo(null);
  };

  const handleSendText = (text: string) => {
    if (!activeChat) return;
    if (editingMessage) {
      updateChat(activeChat.id, (chat) => ({
        ...chat,
        draft: '',
        messages: chat.messages.map((m) =>
          m.id === editingMessage.id ? { ...m, text, edited: true } : m
        ),
        lastMessagePreview:
          chat.messages[chat.messages.length - 1]?.id === editingMessage.id
            ? text
            : chat.lastMessagePreview,
      }));
      setEditingMessage(null);
      return;
    }
    appendOutgoingMessage(activeChat.id, { kind: 'text', text });
  };

  const handleSendImage = (dataUrl: string, caption: string) => {
    if (!activeChat) return;
    appendOutgoingMessage(
      activeChat.id,
      {
        kind: 'image',
        text: caption || 'صورة',
        imageUrl: dataUrl,
        imageCaption: caption || undefined,
      },
      caption ? `صورة: ${caption}` : 'صورة مرسلة'
    );
  };

  const handleSendSvg = (svgContent: string, title: string) => {
    if (!activeChat) return;
    appendOutgoingMessage(
      activeChat.id,
      {
        kind: 'svg',
        text: title,
        svgContent,
        svgTitle: title,
      },
      `بطاقة ملصق: ${title}`
    );
    showToast('تم إرسال البطاقة إلى المحادثة');
  };

  const handleSendVoice = (durationSec: number) => {
    if (!activeChat) return;
    const bars = Array.from({ length: 20 }, (_, i) => 28 + ((i * 29 + durationSec * 13) % 66));
    appendOutgoingMessage(
      activeChat.id,
      {
        kind: 'voice',
        text: 'رسالة صوتية',
        voiceDurationSec: durationSec,
        voiceWaveform: bars,
      },
      'رسالة صوتية'
    );
  };

  const handleCreatePoll = (poll: PollData) => {
    if (!activeChat) return;
    appendOutgoingMessage(
      activeChat.id,
      {
        kind: 'poll',
        text: poll.question,
        poll,
      },
      `استطلاع: ${poll.question}`
    );
  };

  const handleShareGroupIntoChat = (targetChatId: string, groupToShare: Chat) => {
    const inviteCode = groupToShare.inviteCode ?? generateInviteCode(groupToShare.title);
    appendOutgoingMessage(
      targetChatId,
      {
        kind: 'invite',
        text: `دعوة للانضمام إلى «${groupToShare.title}»`,
        invite: {
          chatId: groupToShare.id,
          title: groupToShare.title,
          description: groupToShare.description,
          inviteCode,
          memberCount: groupToShare.members.length,
          chatType: groupToShare.type === 'channel' ? 'channel' : 'group',
          avatarUrl: groupToShare.avatarUrl,
          avatarColor: groupToShare.avatarColor,
        },
      },
      `دعوة: ${groupToShare.title}`
    );
    if (!groupToShare.inviteCode) {
      updateChat(groupToShare.id, (g) => ({ ...g, inviteCode }));
    }
    showToast(`تمت مشاركة دعوة «${groupToShare.title}»`);
  };

  const handleCreateGroup = (params: {
    title: string;
    description: string;
    type: 'group' | 'channel';
    isPublic: boolean;
    avatarColor: string;
    memberIds: string[];
  }) => {
    const selectedContacts = state.contacts.filter((c) => params.memberIds.includes(c.id));
    const newGroup = createGroupChat({
      title: params.title,
      description: params.description,
      type: params.type,
      isPublic: params.isPublic,
      avatarColor: params.avatarColor,
      owner: {
        id: state.profile.id,
        name: state.profile.name,
        username: state.profile.username,
        role: 'owner',
        avatarUrl: state.profile.avatarUrl,
        avatarColor: state.profile.avatarColor,
      },
      selectedContacts,
    });

    setState((prev) => ({
      ...prev,
      chats: [newGroup, ...prev.chats],
      activeChatId: newGroup.id,
    }));
    setMobileShowChat(true);
    setFolder('all');
    showToast(
      params.type === 'channel'
        ? `تم إنشاء قناة «${newGroup.title}»`
        : `تم إنشاء مجموعة «${newGroup.title}»`
    );
  };

  const handleStartDirectChat = (contactId: string) => {
    const contact = state.contacts.find((c) => c.id === contactId);
    if (!contact) return;
    const existing = state.chats.find(
      (c) => c.type === 'direct' && c.members.some((m) => m.id === contact.id)
    );
    if (existing) {
      selectChat(existing.id);
      return;
    }
    const now = new Date().toISOString();
    const newChat: Chat = {
      id: `chat-${contact.id}-${Date.now()}`,
      type: 'direct',
      title: contact.name,
      description: contact.bio,
      avatarUrl: contact.avatarUrl,
      avatarColor: contact.avatarColor,
      unreadCount: 0,
      pinned: false,
      muted: false,
      isOnline: contact.isOnline,
      members: [
        {
          id: state.profile.id,
          name: state.profile.name,
          username: state.profile.username,
          role: 'owner',
          avatarUrl: state.profile.avatarUrl,
          avatarColor: state.profile.avatarColor,
        },
        {
          id: contact.id,
          name: contact.name,
          username: contact.username,
          role: 'member',
          avatarUrl: contact.avatarUrl,
          avatarColor: contact.avatarColor,
        },
      ],
      lastMessageAt: now,
      lastMessagePreview: 'ابدأ المحادثة الآن',
      messages: [],
    };
    setState((prev) => ({
      ...prev,
      chats: [newChat, ...prev.chats],
      activeChatId: newChat.id,
    }));
    setMobileShowChat(true);
  };

  const handleJoinByInviteCode = (code: string): boolean => {
    const normalized = code.trim().toUpperCase();
    const match = state.chats.find(
      (c) => c.inviteCode && c.inviteCode.toUpperCase() === normalized
    );
    if (!match) return false;

    const alreadyMember = match.members.some((m) => m.id === state.profile.id);
    if (!alreadyMember) {
      const now = new Date().toISOString();
      const joinMsg: Message = {
        id: `msg-join-${Date.now()}`,
        chatId: match.id,
        senderId: 'system',
        senderName: 'النظام',
        isOutgoing: false,
        kind: 'system',
        text: `انضم ${state.profile.name} عبر رابط الدعوة`,
        timestamp: now,
        status: 'read',
        reactions: [],
      };
      updateChat(match.id, (c) => ({
        ...c,
        members: [
          ...c.members,
          {
            id: state.profile.id,
            name: state.profile.name,
            username: state.profile.username,
            role: 'member',
            avatarUrl: state.profile.avatarUrl,
            avatarColor: state.profile.avatarColor,
          },
        ],
        messages: [...c.messages, joinMsg],
        lastMessageAt: now,
        lastMessagePreview: joinMsg.text,
      }));
    }

    selectChat(match.id);
    showToast(`تم فتح «${match.title}»`);
    return true;
  };

  const handleRegenerateInvite = (groupId: string) => {
    const target = state.chats.find((c) => c.id === groupId);
    if (!target) return;
    const nextCode = generateInviteCode(target.title);
    updateChat(groupId, (c) => ({ ...c, inviteCode: nextCode }));
    showToast('تم تجديد رابط الدعوة للمجموعة');
  };

  const handleJumpToMessage = (messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedMsgId(messageId);
    window.setTimeout(() => setHighlightedMsgId(null), 1600);
  };

  const handleDeleteOrLeaveChat = () => {
    if (!activeChat) return;
    const title = activeChat.title;
    setState((prev) => {
      const remaining = prev.chats.filter((c) => c.id !== activeChat.id);
      return {
        ...prev,
        chats: remaining,
        activeChatId: remaining[0]?.id ?? null,
      };
    });
    setIsInfoOpen(false);
    setMobileShowChat(false);
    showToast(`تمت إزالة «${title}»`);
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    showToast('تم حفظ بيانات الملف الشخصي');
  };

  const handleUpdateSettings = (settings: AppSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const handleResetDemoData = () => {
    setState(INITIAL_STATE);
    window.localStorage.removeItem(STORAGE_KEY);
    setFolder('all');
    setSidebarSearch('');
    setIsInfoOpen(false);
    showToast('تمت استعادة البيانات الافتراضية');
  };

  // Group message date dividers
  let lastDateLabel = '';

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F4F6F8] dark:bg-[#0E1621] text-[#17212B] dark:text-[#F5F5F5]">
      {/* Sidebar: always visible on md+, hidden on mobile when a chat is active */}
      <div className={`${mobileShowChat ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full shrink-0`}>
        <Sidebar
          profile={state.profile}
          chats={state.chats}
          activeChatId={state.activeChatId}
          folder={folder}
          searchQuery={sidebarSearch}
          theme={state.settings.theme}
          onFolderChange={setFolder}
          onSearchChange={setSidebarSearch}
          onSelectChat={selectChat}
          onOpenNewChat={(tab) => setNewChatModal(tab)}
          onOpenLayersStudio={() => setLayersStudioState({ open: true })}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onToggleTheme={() =>
            handleUpdateSettings({
              ...state.settings,
              theme: state.settings.theme === 'dark' ? 'light' : 'dark',
            })
          }
          onOpenSaved={() => selectChat('saved')}
        />
      </div>

      {/* Main Active Chat Viewport */}
      <main
        className={`${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        } flex-1 min-w-0 h-full flex-col ${wallpaperClass} relative`}
      >
        {!activeChat ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-white/85 dark:bg-[#17212B]/90 px-7 py-6 shadow-sm max-w-sm border border-[#E4E8EC] dark:border-[#242F3D]">
              <MessageSquare className="h-10 w-10 mx-auto text-[#2481CC] mb-3" />
              <h2 className="font-display text-lg font-bold mb-1.5">اختر محادثة للبدء</h2>
              <p className="text-xs text-[#6B7C8C] dark:text-[#8A9AA9] mb-4 leading-relaxed">
                يمكنك اختيار إحدى المحادثات من القائمة أو إنشاء مجموعة جديدة ومشاركة رابطها مع أصدقائك.
              </p>
              <button
                type="button"
                onClick={() => setNewChatModal('group')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2481CC] hover:bg-[#1E70B3] text-white text-xs font-semibold transition-colors"
              >
                <Users className="h-3.5 w-3.5" />
                <span>إنشاء مجموعة جديدة</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <ChatHeader
              chat={activeChat}
              pinnedMessage={pinnedMessage}
              isInfoOpen={isInfoOpen}
              isSearchOpen={inChatSearchOpen}
              searchQuery={inChatSearchQuery}
              onBackMobile={() => setMobileShowChat(false)}
              onToggleInfo={() => setIsInfoOpen((v) => !v)}
              onToggleSearch={() => {
                setInChatSearchOpen((v) => !v);
                if (inChatSearchOpen) setInChatSearchQuery('');
              }}
              onSearchChange={setInChatSearchQuery}
              onOpenShare={() => setIsShareModalOpen(true)}
              onJumpToPinned={handleJumpToMessage}
              onUnpinMessage={(msgId) =>
                updateChat(activeChat.id, (c) => ({
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === msgId ? { ...m, pinned: false } : m
                  ),
                }))
              }
            />

            {/* Messages scroll area */}
            <div className="flex-1 overflow-y-auto custom-scroll py-3 flex flex-col">
              <div className="w-full max-w-[920px] mx-auto flex-1 flex flex-col justify-end">
                {visibleMessages.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                    <div className="px-4 py-2.5 rounded-2xl bg-black/15 dark:bg-black/35 text-white text-xs font-medium">
                      {inChatSearchQuery
                        ? 'لا توجد رسائل تطابق كلمة البحث.'
                        : 'لا توجد رسائل هنا بعد — اكتب أول رسالة لبدء المحادثة.'}
                    </div>
                  </div>
                ) : (
                  visibleMessages.map((msg, idx) => {
                    const prev = visibleMessages[idx - 1];
                    const dateLabel = formatDateDivider(msg.timestamp);
                    const showDate = dateLabel !== lastDateLabel;
                    if (showDate) lastDateLabel = dateLabel;

                    const showSenderHeader =
                      showDate ||
                      !prev ||
                      prev.kind === 'system' ||
                      prev.senderId !== msg.senderId ||
                      prev.isOutgoing !== msg.isOutgoing;

                    const invitedChat = msg.invite
                      ? state.chats.find(
                          (c) => c.inviteCode === msg.invite?.inviteCode || c.id === msg.invite?.chatId
                        )
                      : undefined;
                    const isMemberOfInvited = Boolean(
                      invitedChat?.members.some((m) => m.id === state.profile.id)
                    );

                    return (
                      <div key={msg.id}>
                        {showDate && (
                          <div className="flex justify-center my-3">
                            <span className="px-3 py-0.5 rounded-full bg-black/20 dark:bg-black/40 text-white text-[11.5px] font-medium tabular-nums">
                              {dateLabel}
                            </span>
                          </div>
                        )}
                        <MessageBubble
                          message={msg}
                          isGroupOrChannel={
                            activeChat.type === 'group' || activeChat.type === 'channel'
                          }
                          showSenderHeader={showSenderHeader}
                          isHighlighted={highlightedMsgId === msg.id}
                          fontScale={state.settings.fontScale}
                          myUserId={state.profile.id}
                          isMemberOfInvitedChat={isMemberOfInvited}
                          onReply={(target) => {
                            setEditingMessage(null);
                            setReplyTo(target);
                          }}
                          onEdit={(target) => {
                            setReplyTo(null);
                            setEditingMessage(target);
                            updateChat(activeChat.id, (c) => ({ ...c, draft: target.text }));
                          }}
                          onDelete={(msgId) =>
                            updateChat(activeChat.id, (c) => ({
                              ...c,
                              messages: c.messages.filter((m) => m.id !== msgId),
                            }))
                          }
                          onTogglePin={(msgId) =>
                            updateChat(activeChat.id, (c) => ({
                              ...c,
                              messages: c.messages.map((m) =>
                                m.id === msgId ? { ...m, pinned: !m.pinned } : m
                              ),
                            }))
                          }
                          onReact={(msgId, emoji) =>
                            updateChat(activeChat.id, (c) => ({
                              ...c,
                              messages: c.messages.map((m) =>
                                m.id === msgId ? toggleMessageReaction(m, emoji) : m
                              ),
                            }))
                          }
                          onVotePoll={(msgId, optionId) =>
                            updateChat(activeChat.id, (c) => ({
                              ...c,
                              messages: c.messages.map((m) =>
                                m.id === msgId && m.poll
                                  ? { ...m, poll: voteOnPoll(m.poll, optionId, state.profile.id) }
                                  : m
                              ),
                            }))
                          }
                          onJumpToMessage={handleJumpToMessage}
                          onJoinInvitedGroup={(code) => {
                            const ok = handleJoinByInviteCode(code);
                            if (!ok) showToast('رابط الدعوة غير صالح أو تم تجديده');
                          }}
                          onOpenImage={(url, caption) => setLightboxImage({ url, caption })}
                          onEditSvgInStudio={(svg, title) =>
                            setLayersStudioState({ open: true, svg, title })
                          }
                        />
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <ChatComposer
              draft={activeChat.draft ?? ''}
              replyTo={replyTo}
              editingMessage={editingMessage}
              shareableGroups={shareableGroups}
              onDraftChange={(value) =>
                updateChat(activeChat.id, (c) => ({ ...c, draft: value }))
              }
              onSendText={handleSendText}
              onSendImage={handleSendImage}
              onSendVoice={handleSendVoice}
              onShareGroupIntoChat={(groupId) => {
                const targetGroup = state.chats.find((c) => c.id === groupId);
                if (targetGroup) handleShareGroupIntoChat(activeChat.id, targetGroup);
              }}
              onOpenPollModal={() => setIsPollModalOpen(true)}
              onOpenLayersStudio={() => setLayersStudioState({ open: true })}
              onCancelReplyOrEdit={() => {
                setReplyTo(null);
                setEditingMessage(null);
                updateChat(activeChat.id, (c) => ({ ...c, draft: '' }));
              }}
            />
          </>
        )}
      </main>

      {/* Collapsible Profile / Group Info Drawer */}
      {activeChat && isInfoOpen && (
        <InfoDrawer
          chat={activeChat}
          contacts={state.contacts}
          onClose={() => setIsInfoOpen(false)}
          onToggleMute={() =>
            updateChat(activeChat.id, (c) => ({ ...c, muted: !c.muted }))
          }
          onOpenShare={() => setIsShareModalOpen(true)}
          onAddMembers={(contactIds) => {
            const toAdd = state.contacts.filter((c) => contactIds.includes(c.id));
            updateChat(activeChat.id, (c) => addMembersToChat(c, toAdd));
            showToast('تمت إضافة الأعضاء الجدد إلى المجموعة');
          }}
          onToggleAdmin={(memberId) =>
            updateChat(activeChat.id, (c) => toggleMemberAdminRole(c, memberId))
          }
          onRemoveMember={(memberId) =>
            updateChat(activeChat.id, (c) => removeMemberFromChat(c, memberId))
          }
          onClearMessages={() => {
            updateChat(activeChat.id, (c) => ({
              ...c,
              messages: [],
              lastMessagePreview: 'تم مسح الرسائل',
            }));
            showToast('تم مسح سجل الرسائل');
          }}
          onDeleteOrLeaveChat={handleDeleteOrLeaveChat}
          onOpenImage={(url, caption) => setLightboxImage({ url, caption })}
        />
      )}

      {/* Modals */}
      {newChatModal && (
        <NewChatModal
          initialTab={newChatModal}
          contacts={state.contacts}
          existingChats={state.chats}
          onClose={() => setNewChatModal(null)}
          onCreateGroup={handleCreateGroup}
          onStartDirectChat={handleStartDirectChat}
          onJoinByInviteCode={handleJoinByInviteCode}
        />
      )}

      {isShareModalOpen && activeChat && (activeChat.type === 'group' || activeChat.type === 'channel') && (
        <ShareGroupModal
          group={activeChat}
          otherChats={state.chats.filter((c) => c.id !== activeChat.id)}
          onClose={() => setIsShareModalOpen(false)}
          onRegenerateCode={handleRegenerateInvite}
          onShareToChat={handleShareGroupIntoChat}
        />
      )}

      {isPollModalOpen && activeChat && (
        <PollModal
          onClose={() => setIsPollModalOpen(false)}
          onCreatePoll={handleCreatePoll}
        />
      )}

      {layersStudioState.open && (
        <LayersStudioModal
          initialSvg={layersStudioState.svg}
          initialTitle={layersStudioState.title}
          activeChatTitle={activeChat?.title ?? 'الرسائل المحفوظة'}
          onClose={() => setLayersStudioState({ open: false })}
          onSendSvgToChat={(svg, title) => {
            if (!activeChat) {
              selectChat('saved');
            }
            handleSendSvg(svg, title);
          }}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          profile={state.profile}
          settings={state.settings}
          onClose={() => setIsSettingsOpen(false)}
          onSaveProfile={handleSaveProfile}
          onUpdateSettings={handleUpdateSettings}
          onResetDemoData={handleResetDemoData}
        />
      )}

      {/* Image Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="عرض الصورة"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="إغلاق معاينة الصورة"
            className="absolute top-4 end-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImage.url}
            alt={lightboxImage.caption || 'معاينة الصورة'}
            referrerPolicy="no-referrer"
            className="max-h-[80vh] max-w-[92vw] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {lightboxImage.caption && (
            <p className="mt-3 text-sm text-white/90 max-w-xl text-center">
              {lightboxImage.caption}
            </p>
          )}
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 start-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-[#17212B] dark:bg-white text-white dark:text-[#17212B] text-xs font-medium shadow-lg pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
