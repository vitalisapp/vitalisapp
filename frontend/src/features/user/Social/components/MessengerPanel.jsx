import { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { readMessengerIntent } from '../../Notifications/notificationNavigation.js';
import { useToastStore } from '../../../../stores/toastStore.js';
import Icon from '../../../../components/Icon.jsx';
import { useAuth } from '../../../../hooks/useAuth.jsx';
import { useContacts } from '../hooks/useContact.js';
import { useMessages } from '../hooks/useMessages.js';
import { toReplyPreview } from '../replyPreview.js';
import ActivityMessageCard from './ActivityMessageCard.jsx';
import { readLastChat, saveLastChat, clearLastChat, findContactBySenderName } from '../lastChat.js';
import { useTypingIndicator } from '../hooks/useTypingIndicator.js';
import TypingIndicator from './TypingIndicator.jsx';
import { useNotificationStream } from '../../../../context/NotificationStream.jsx';
import { acquireSocket, releaseSocket, joinUserRoom } from '../../../../lib/socket.js';
import { resolveAvatar } from '../../../../lib/avatar.js';
import { rankByName } from '../../../../lib/fuzzyName.js';
import { messageDate, formatMessageTime, formatMessageTooltip } from '../../../../lib/messageTime.js';
import ErrorState from '../../../../components/feedback/ErrorState.jsx';
import BrandLoader from '../../../../components/ui/BrandLoader.jsx';
import '../messenger.css';

// Distance (px) from the bottom that still counts as "reading the latest".
const STICK_THRESHOLD = 120;

const humanizeGoal = (goal) => {
  const s = String(goal || '').replace(/[_-]+/g, ' ').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
};

// Viewer-local calendar day; rows without a timestamp yet are "now".
const dayKeyOf = (msg) => (messageDate(msg) || new Date()).toDateString();

const dayLabel = (key) => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (key === today.toDateString()) return 'Today';
  if (key === yesterday.toDateString()) return 'Yesterday';
  const d = new Date(key);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  });
};

// Consecutive messages from the same side on the same day form one group.
// Pure view-model: the message objects themselves are untouched.
const buildThread = (messages) => {
  const items = [];
  let lastDay = null;
  let group = null;
  messages.forEach((msg, idx) => {
    const day = dayKeyOf(msg);
    const key = msg.id ?? `tmp-${idx}`;
    if (day !== lastDay) {
      items.push({ type: 'day', key: `day-${day}`, label: dayLabel(day) });
      lastDay = day;
      group = null;
    }
    const isMe = Boolean(msg.isMe);
    if (!group || group.isMe !== isMe) {
      group = { type: 'group', key: `g-${key}`, isMe, messages: [] };
      items.push(group);
    }
    group.messages.push({ ...msg, _key: key });
  });
  return items;
};

const ContactAvatar = ({ name = undefined, avatarUrl = undefined, size = 46, online = false }) => {
  const [broken, setBroken] = useState(false);
  const a = resolveAvatar(avatarUrl, name);
  return (
    <span className="vmsg-avatar" style={{ width: size, height: size }}>
      {a.kind === 'image' && !broken ? (
        <img src={a.src} alt="" onError={() => setBroken(true)} />
      ) : (
        <span className="vmsg-initials" style={{ background: a.surface.background, color: a.surface.color }} aria-hidden="true">
          {a.initials}
        </span>
      )}
      {online && <span className="vmsg-dot" aria-hidden="true" />}
    </span>
  );
};

// A user row's action depends on the relationship state returned by search.
const RelationshipAction = ({ user = undefined, onAdd = undefined, onAccept = undefined, onMessage = undefined }) => {
  const isFriend = ['accepted', 'close_friend'].includes(user.outgoing_status)
    || ['accepted', 'close_friend'].includes(user.incoming_status);
  if (isFriend) {
    return <button type="button" onClick={() => onMessage(user)} className="vmsg-chip">Message</button>;
  }
  if (user.outgoing_status === 'pending') {
    return (
      <span className="vmsg-chip vmsg-chip--muted">
        <span className="material-symbols-outlined" aria-hidden="true">schedule</span> Requested
      </span>
    );
  }
  if (user.incoming_status === 'pending') {
    return <button type="button" onClick={() => onAccept(user.id)} className="vmsg-chip vmsg-chip--primary">Accept</button>;
  }
  return (
    <button type="button" onClick={() => onAdd(user)} className="vmsg-chip vmsg-chip--soft" aria-label={`Add ${user.name} as a friend`}>
      <span className="material-symbols-outlined" aria-hidden="true">person_add</span> Add
    </button>
  );
};

const ContactSkeleton = () => (
  <div aria-hidden="true">
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} className="vmsg-skel">
        <span className="vmsg-skel-circle" />
        <span style={{ flex: 1, display: 'grid', gap: 8 }}>
          <span className="vmsg-skel-line" style={{ width: `${55 - i * 5}%` }} />
          <span className="vmsg-skel-line" style={{ width: '35%' }} />
        </span>
      </div>
    ))}
  </div>
);

/**
 * Private 1:1 messenger (friends, requests, live chat). Rendered inside the
 * Community hub's "Messages" tab. All data/real-time logic lives in the
 * useContacts / useMessages hooks — this component is presentation + view state.
 *
 * `headerSlot` renders above the panel (the hub's Feed | Messages switch); it
 * is hidden on mobile while a chat is open so the thread gets the full height.
 */
const MessengerPanel = ({ headerSlot = null }) => {
  const { user } = useAuth();
  const userId = user?.id || null;
  const { subscribe } = useNotificationStream();

  const [activeContact, setActiveContact] = useState(null);
  const [showContactPanel, setShowContactPanel] = useState(true);
  const [presenceFilter, setPresenceFilter] = useState('all'); // 'all' | 'online'
  const [atBottom, setAtBottom] = useState(true);
  const [seenCount, setSeenCount] = useState(0);

  const scrollRef = useRef(null);
  const socketRef = useRef(null);
  const textareaRef = useRef(null);
  const stickRef = useRef(true);
  const wasSendingRef = useRef(false);

  useEffect(() => {
    socketRef.current = acquireSocket();
    return () => { releaseSocket(); socketRef.current = null; };
  }, []);

  useEffect(() => {
    if (!userId) return;
    joinUserRoom(userId);
  }, [userId]);

  const {
    contacts,
    searchTerm,
    setSearchTerm,
    searchResults,
    requests,
    loadingContacts,
    handleSendRequest,
    handleAccept,
    handleDecline,
    contactsError,
    reloadContacts,
    reloadRequests,
  } = useContacts(userId);

  const {
    messages,
    inputValue,
    setInputValue,
    isSending,
    loadingMsgs,
    handleSendMessage,
    retryMessage,
    replyTo,
    setReplyTo,
  } = useMessages(userId, activeContact, socketRef);

  // Live "is typing" over the shared socket: sends our state, returns the contact's.
  const { typingIds, peerTyping } = useTypingIndicator({ socketRef, contactId: activeContact?.id, inputValue });

  // Live: when a SOCIAL notification arrives (friend request / accept), refresh.
  useEffect(() => subscribe((n) => {
    if (String(n?.category || '').toUpperCase() === 'SOCIAL') {
      reloadRequests();
      reloadContacts();
    }
  }), [subscribe, reloadRequests, reloadContacts]);

  // Scroll: follow new messages only while the reader is at the bottom (or
  // just sent one). Reading older history is never interrupted.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || loadingMsgs) return;
    const last = messages[messages.length - 1];
    if (stickRef.current || last?.isMe) {
      el.scrollTop = el.scrollHeight;
      stickRef.current = true;
    }
  }, [messages, loadingMsgs, peerTyping]);

  const handleThreadScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD;
    stickRef.current = near;
    setAtBottom(near);
    if (near) setSeenCount(messages.length);
  };

  const jumpToLatest = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickRef.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  // ── Reply (like a real messenger: quote the message instead of stacking) ──────────
  const startReply = useCallback((msg) => {
    if (!msg?.id || msg._temp || msg.failed) return;
    setReplyTo(toReplyPreview(msg));
    textareaRef.current?.focus();
  }, [setReplyTo]);

  // Jump to the quoted message when it is loaded; otherwise say so (never a silent no-op).
  const jumpToMessage = useCallback((id) => {
    const el = scrollRef.current?.querySelector(`[data-msg-id="${Number(id)}"]`);
    if (!el) {
      useToastStore.getState().addToast('That message is older than what is loaded.', 'info');
      return;
    }
    stickRef.current = false;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('vmsg-msg-flash');
    setTimeout(() => el.classList.remove('vmsg-msg-flash'), 1600);
  }, []);

  const replyAuthor = useCallback((authorId) => (
    Number(authorId) === Number(userId) ? 'You' : (activeContact?.name || 'them')
  ), [userId, activeContact]);

  // Composer: grow with content (CSS caps the height).
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [inputValue, activeContact]);

  // The textarea is disabled while sending (existing behavior) — hand focus
  // back once the send settles so the user can keep typing.
  useEffect(() => {
    if (wasSendingRef.current && !isSending) textareaRef.current?.focus();
    wasSendingRef.current = isSending;
  }, [isSending]);

  const openChat = useCallback((contact) => {
    stickRef.current = true;
    setAtBottom(true);
    setSeenCount(0);
    setActiveContact(contact);
    setShowContactPanel(false);
    saveLastChat(userId, contact?.id); // survives a reload
  }, [userId]);

  const acceptThenMaybeOpen = async (requesterId) => {
    await handleAccept(requesterId);
    const who = requests.find((r) => r.id === requesterId);
    if (who) openChat(who);
  };

  // ── Reload / return visit: reopen the chat that was open last ──────────────────
  // Waits for the viewer's own contact list (so only a current friend can be restored), never
  // overrides a notification deep link, and forgets a friend who is no longer a contact.
  const { pathname, search, state: navState } = useLocation();
  const navigate = useNavigate();
  const fromNotification = Boolean(navState?.fromNotification);
  const restoredRef = useRef(false);
  useEffect(() => {
    if (restoredRef.current || !userId) return;
    const { withId, panel } = readMessengerIntent(search);
    if (withId || panel || fromNotification) { restoredRef.current = true; return; } // a notification / link decides, never the saved chat
    if (loadingContacts) return;
    if (contactsError && contacts.length === 0) return; // could not load: keep the saved chat for next time
    restoredRef.current = true;
    const lastId = readLastChat(userId);
    if (!lastId) return;
    const contact = contacts.find((c) => Number(c.id) === lastId);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (contact) openChat(contact);
    else clearLastChat(userId);
  }, [userId, search, fromNotification, loadingContacts, contactsError, contacts, openChat]);

  // Notification without a sender id (saved before notifications carried one): pick the chat by the
  // sender's name among the viewer's own contacts. No unique match -> stay on the inbox, no guessing.
  useEffect(() => {
    if (!fromNotification) return;
    const { withId, panel } = readMessengerIntent(search);
    if (withId || panel) return; // handled by the link effect below
    if (loadingContacts) return;
    const match = findContactBySenderName(contacts, navState?.senderName);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (match) openChat(match);
    navigate(pathname, { replace: true, state: null }); // consume the one-shot hint
  }, [fromNotification, navState, search, pathname, navigate, loadingContacts, contacts, openChat]);

  // ── Deep links from notifications: /community/messages?with=<userId>|?panel=requests ──
  // `with` only opens a chat for someone in the viewer's own contacts list (loaded
  // through the authenticated API), so a forged id can never open a stranger's thread.
  const handledIntentRef = useRef('');
  const reloadedForRef = useRef(new Set());
  const requestsRef = useRef(null);
  const [flashRequests, setFlashRequests] = useState(false);
  useEffect(() => {
    const { withId, panel } = readMessengerIntent(search);
    if (!withId && !panel) { handledIntentRef.current = ''; return; }
    if (handledIntentRef.current === search) return;
    const done = () => { handledIntentRef.current = search; navigate(pathname, { replace: true }); };
    if (withId) {
      if (loadingContacts) return; // wait for the contact list
      const contact = contacts.find((c) => Number(c.id) === withId);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (contact) { openChat(contact); done(); return; }
      if (!reloadedForRef.current.has(withId)) { // maybe a brand-new friend: refresh once
        reloadedForRef.current.add(withId);
        reloadContacts();
        return;
      }
      useToastStore.getState().addToast('That conversation is no longer available.', 'info');
      done();
      return;
    }
    setShowContactPanel(true);
    if (requestsRef.current) {
      requestsRef.current.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
      setFlashRequests(true);
      setTimeout(() => setFlashRequests(false), 2500);
      done();
    } else if (!loadingContacts) {
      done(); // requests already handled elsewhere: just show the list
    }
  }, [search, pathname, navigate, contacts, loadingContacts, reloadContacts, openChat, requests]);

  const query = searchTerm.trim().toLowerCase();
  const onlineCount = useMemo(() => contacts.filter((c) => c.is_online).length, [contacts]);
  // Fuzzy + ranked: typos and partial letters still find the friend ("jhon", "kai rvra").
  const visibleContacts = useMemo(() => {
    const present = contacts.filter((c) => presenceFilter === 'all' || c.is_online);
    return query ? rankByName(query, present, (c) => c.name || '') : present;
  }, [contacts, presenceFilter, query]);
  // Friends already show under Conversations; People lists everyone else.
  const people = useMemo(() => {
    const ids = new Set(contacts.map((c) => c.id));
    return searchResults.filter((u) => !ids.has(u.id));
  }, [searchResults, contacts]);
  const thread = useMemo(() => buildThread(messages), [messages]);

  const showJump = !atBottom && messages.length > seenCount && !loadingMsgs;
  const activeGoal = humanizeGoal(activeContact?.fitness_goal);
  const canSend = Boolean(inputValue.trim()) && !isSending;

  return (
    <div className="vmsg">
      {headerSlot && (
        <div className={showContactPanel ? 'block' : 'hidden md:block'}>{headerSlot}</div>
      )}

      <div className="vmsg-frame">
        {/* ── Conversation sidebar ── */}
        <aside className={`vmsg-side ${showContactPanel ? 'flex vmsg-fade' : 'hidden'} md:flex`} aria-label="Conversations">
          <div className="vmsg-side-head">
            <h2 className="vmsg-title">
              Messages
              {requests.length > 0 && <span className="vmsg-badge" aria-label={`${requests.length} friend requests`}>{requests.length}</span>}
            </h2>
            <div className="vmsg-search">
              <span className="material-symbols-outlined" aria-hidden="true">search</span>
              <input
                type="search"
                placeholder="Search conversations or people…"
                aria-label="Search conversations or people"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button type="button" className="vmsg-search-clear" onClick={() => setSearchTerm('')} aria-label="Clear search">
                  <span className="material-symbols-outlined" aria-hidden="true">close</span>
                </button>
              )}
            </div>
            {contacts.length > 0 && (
              <div className="vmsg-pills" role="group" aria-label="Filter conversations">
                <button type="button" className="vmsg-pill" aria-pressed={presenceFilter === 'all'} onClick={() => setPresenceFilter('all')}>
                  All <span className="vmsg-pill-count">{contacts.length}</span>
                </button>
                <button type="button" className="vmsg-pill" aria-pressed={presenceFilter === 'online'} onClick={() => setPresenceFilter('online')}>
                  Online <span className="vmsg-pill-count">{onlineCount}</span>
                </button>
              </div>
            )}
          </div>

          <div className="vmsg-list">
            {/* Friend requests */}
            {requests.length > 0 && (
              <section aria-label="Friend requests" ref={requestsRef} className={flashRequests ? 'vmsg-flash' : undefined}>
                <p className="vmsg-section">Friend requests</p>
                {requests.map((r) => (
                  <div key={r.id} className="vmsg-row">
                    <ContactAvatar name={r.name} avatarUrl={r.avatar_url} size={44} />
                    <div className="vmsg-row-body">
                      <p className="vmsg-row-name">{r.name}</p>
                      <p className="vmsg-row-sub">Wants to connect</p>
                    </div>
                    <button type="button" onClick={() => acceptThenMaybeOpen(r.id)} aria-label={`Accept ${r.name}`}
                      className="vmsg-icon-btn vmsg-chip--primary">
                      <span className="material-symbols-outlined" aria-hidden="true">check</span>
                    </button>
                    <button type="button" onClick={() => handleDecline(r.id)} aria-label={`Decline ${r.name}`}
                      className="vmsg-icon-btn vmsg-chip">
                      <span className="material-symbols-outlined" aria-hidden="true">close</span>
                    </button>
                  </div>
                ))}
              </section>
            )}

            {/* Conversations */}
            <section aria-label="Conversations list">
              <p className="vmsg-section">{query ? 'Conversations' : presenceFilter === 'online' ? 'Online now' : 'All conversations'}</p>

              {contactsError && contacts.length === 0 && (
                <div className="px-2 py-2"><ErrorState error={contactsError} context="messenger" onRetry={reloadContacts} /></div>
              )}

              {loadingContacts && contacts.length === 0 ? (
                <ContactSkeleton />
              ) : contacts.length === 0 && !contactsError ? (
                <div className="vmsg-empty">
                  <span className="material-symbols-outlined" aria-hidden="true">group</span>
                  <p className="vmsg-empty-title">No conversations yet</p>
                  <p className="vmsg-empty-sub">Search above to add friends — your chats will appear here.</p>
                </div>
              ) : visibleContacts.length === 0 && contacts.length > 0 ? (
                <div className="vmsg-empty">
                  <span className="material-symbols-outlined" aria-hidden="true">{query ? 'search_off' : 'bedtime'}</span>
                  <p className="vmsg-empty-title">{query ? 'No conversations found' : 'No one is online right now'}</p>
                  <p className="vmsg-empty-sub">{query ? 'Try searching for another name.' : 'Switch to All to see every conversation.'}</p>
                </div>
              ) : (
                visibleContacts.map((contact) => {
                  const isActive = activeContact?.id === contact.id;
                  const goal = humanizeGoal(contact.fitness_goal);
                  return (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => openChat(contact)}
                      aria-current={isActive ? 'true' : undefined}
                      className="vmsg-row"
                    >
                      <ContactAvatar name={contact.name} avatarUrl={contact.avatar_url} online={Boolean(contact.is_online)} />
                      <span className="vmsg-row-body">
                        <span className="vmsg-row-top">
                          <span className="vmsg-row-name">{contact.name}</span>
                        </span>
                        <span className="vmsg-row-sub block">
                          {typingIds.has(String(contact.id)) ? (
                            <span className="vmsg-row-typing" role="status">typing<span className="vmsg-row-typing-dots" aria-hidden="true">…</span></span>
                          ) : (
                            <>
                              {contact.is_online ? <span className="is-online">Active now</span> : 'Offline'}
                              {goal && <> · {goal}</>}
                            </>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </section>

            {/* People search (server-side, existing behavior) */}
            {people.length > 0 && (
              <section aria-label="People">
                <p className="vmsg-section">People</p>
                {people.map((u) => (
                  <div key={u.id} className="vmsg-row">
                    <ContactAvatar name={u.name} avatarUrl={u.avatar_url} size={44} />
                    <div className="vmsg-row-body">
                      <p className="vmsg-row-name">{u.name}</p>
                    </div>
                    <RelationshipAction user={u} onAdd={handleSendRequest} onAccept={acceptThenMaybeOpen} onMessage={openChat} />
                  </div>
                ))}
              </section>
            )}
          </div>
        </aside>

        {/* ── Chat panel ── */}
        <section className={`vmsg-chat ${showContactPanel ? 'hidden' : 'flex vmsg-fade'} md:flex`} aria-label="Chat">
          {activeContact ? (
            <>
              <header className="vmsg-chat-head">
                <button
                  type="button"
                  className="vmsg-back inline-flex md:hidden"
                  onClick={() => { setShowContactPanel(true); clearLastChat(userId); }}
                  aria-label="Back to conversations"
                >
                  <span className="material-symbols-outlined" aria-hidden="true">arrow_back</span>
                </button>
                <ContactAvatar name={activeContact.name} avatarUrl={activeContact.avatar_url} size={44} online={Boolean(activeContact.is_online)} />
                <div className="min-w-0">
                  <h1 className="vmsg-chat-name">{activeContact.name}</h1>
                  <p className="vmsg-chat-status">
                    {activeContact.is_online ? <><span className="vmsg-live" aria-hidden="true" />Active now</> : 'Offline'}
                  </p>
                </div>
                {activeGoal && (
                  <span className="vmsg-goal hidden sm:inline-flex" title="Fitness goal">
                    <span className="material-symbols-outlined" aria-hidden="true">flag</span>
                    {activeGoal}
                  </span>
                )}
              </header>

              <div ref={scrollRef} onScroll={handleThreadScroll} className="vmsg-scroll" role="log" aria-live="polite" aria-label={`Conversation with ${activeContact.name}`}>
                <div className="vmsg-thread">
                  {loadingMsgs ? (
                    <div className="flex-grow flex flex-col items-center justify-center py-12" role="status" aria-busy="true">
                      <BrandLoader size="sm" message="Loading messages…" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="vmsg-welcome">
                      <div className="vmsg-welcome-icon"><span className="material-symbols-outlined" aria-hidden="true">waving_hand</span></div>
                      <h2>Say hello to {activeContact.name}</h2>
                      <p>No messages yet — start the conversation.</p>
                    </div>
                  ) : (
                    thread.map((item) => {
                      if (item.type === 'day') {
                        return <div key={item.key} className="vmsg-date" role="separator">{item.label}</div>;
                      }
                      const last = item.messages[item.messages.length - 1];
                      return (
                        <div key={item.key} className={`vmsg-group ${item.isMe ? 'is-me' : 'is-them'}`}>
                          {item.messages.map((msg) => (
                            <div key={msg._key} className="vmsg-msg" data-msg-id={msg.id ?? undefined}>
                              <div className="vmsg-msg-main">
                                {msg.reply_to && (
                                  msg.reply_to.deleted ? (
                                    <div className="vmsg-quote is-deleted">Original message unavailable</div>
                                  ) : (
                                    <button type="button" className="vmsg-quote" onClick={() => jumpToMessage(msg.reply_to.id)} aria-label="Go to the original message">
                                      <span className="vmsg-quote-name">{replyAuthor(msg.reply_to.sender_id)}</span>
                                      <span className="vmsg-quote-text">{msg.reply_to.content}</span>
                                    </button>
                                  )
                                )}
                                {msg.message_type === 'activity' ? (
                                  <ActivityMessageCard activity={msg.activity} />
                                ) : (
                                  <div
                                    title={formatMessageTooltip(msg) || undefined}
                                    className={`vmsg-bubble${msg.failed ? ' is-failed' : msg._temp ? ' is-pending' : ''}`}
                                  >
                                    {msg.content}
                                  </div>
                                )}
                              </div>
                              {msg.id && !msg._temp && !msg.failed && (
                                <button type="button" className="vmsg-reply-btn" onClick={() => startReply(msg)} aria-label="Reply to this message" title="Reply">
                                  <span className="material-symbols-outlined" aria-hidden="true">reply</span>
                                </button>
                              )}
                            </div>
                          ))}
                          {last.failed ? (
                            <button
                              type="button"
                              className="vmsg-time is-failed"
                              style={{ background: 'none', border: 0, cursor: 'pointer', minHeight: 32 }}
                              onClick={() => retryMessage(last._cid)}
                            >
                              <span className="material-symbols-outlined" aria-hidden="true">error</span>Your message could not be sent. Tap to retry.
                            </button>
                          ) : last._temp ? (
                            <span className="vmsg-time">Sending…</span>
                          ) : (
                            last.sent_at && (
                              <time className="vmsg-time" dateTime={last.sent_at}>{formatMessageTime(last)}</time>
                            )
                          )}
                        </div>
                      );
                    })
                  )}
                  {activeContact && <TypingIndicator name={activeContact.name} show={peerTyping} />}
                  {showJump && (
                    <button type="button" className="vmsg-jump" onClick={jumpToLatest}>
                      <span className="material-symbols-outlined" aria-hidden="true">arrow_downward</span>
                      New messages
                    </button>
                  )}
                </div>
              </div>

              <footer className="vmsg-composer">
                {replyTo && (
                  <div className="vmsg-replybar" role="status">
                    <span className="material-symbols-outlined" aria-hidden="true">reply</span>
                    <div className="vmsg-replybar-body">
                      <span className="vmsg-replybar-name">Replying to {replyAuthor(replyTo.sender_id)}</span>
                      <span className="vmsg-replybar-text">{replyTo.content}</span>
                    </div>
                    <button type="button" className="vmsg-icon-btn vmsg-chip" onClick={() => setReplyTo(null)} aria-label="Cancel reply">
                      <span className="material-symbols-outlined" aria-hidden="true">close</span>
                    </button>
                  </div>
                )}
                <div className="vmsg-input">
                  <textarea
                    ref={textareaRef}
                    aria-label={`Message ${activeContact.name}`}
                    placeholder={isSending ? 'Sending…' : 'Type a message…'}
                    rows={1}
                    value={inputValue}
                    disabled={isSending}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); }
                      if (e.key === 'Escape' && replyTo) { e.preventDefault(); setReplyTo(null); }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleSendMessage}
                    aria-label="Send message"
                    className="vmsg-send"
                    disabled={!canSend}
                  >
                    {isSending ? <span className="vmsg-spin" aria-hidden="true" /> : <Icon name="send" weight={600} />}
                  </button>
                </div>
                <p className="vmsg-hint">Enter to send · Shift + Enter for a new line</p>
              </footer>
            </>
          ) : (
            <div className="vmsg-welcome">
              <div className="vmsg-welcome-icon"><span className="material-symbols-outlined" aria-hidden="true">forum</span></div>
              <h2>Your conversations, all in one place</h2>
              <p>Select a conversation to start chatting.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default MessengerPanel;
