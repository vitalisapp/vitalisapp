import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import WarningBadge from './WarningBadge.jsx';
import { apiGet } from '../lib/apiClient.js';
import { resolveAvatar, capitalizeName } from '../lib/avatar.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useProfileWarnings } from '../hooks/useProfileWarnings.js';
import { useNotification } from '../stores/toastStore.js';
import { useNotificationStream } from '../context/NotificationStream.jsx';
import { useNotificationStore } from '../stores/notificationStore.js';
import { resolveAuthedUserId } from '../lib/authedUserId.js';
import { getSettingsItems } from '../constants/nav.js';
import { createPortal } from 'react-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { usePresence } from '../hooks/usePresence.js';
import FeedbackModal from './FeedbackModal.jsx';
import LogoutConfirmDialog from './ui/LogoutConfirmDialog.jsx';
import SeasonalLogo from '../features/seasonal/SeasonalLogo.jsx';
import { NotificationCard, NotificationEmpty, NotificationSkeleton } from '../features/user/Notifications/components/NotificationParts.jsx';
import { groupByDay } from '../features/user/Notifications/notificationPresentation.js';
import { useNotificationNavigation } from '../features/user/Notifications/useNotificationNavigation.js';

// Single nav lives in Sidebar/BottomNav (constants/nav.js). Topbar keeps only notifications/settings/avatar.

/* ══════════════════════════════════════════════════════════════
   NOTIFICATION OVERLAY
   Desktop: dropdown anchored under the bell.
   Mobile (<768px): bottom sheet in a portal (#notif-portal — the
   Topbar outside-click handler relies on that id).
══════════════════════════════════════════════════════════════ */
function NotificationOverlay({ onOpen = undefined, onMarkAllRead = undefined, onClose = undefined, onViewAll = undefined, closing = false, admin = false }) {
  const closingCls = closing ? ' is-closing' : '';
  const [filter, setFilter] = useState('all');
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  const panelRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Move focus into the panel so keyboard users land in the list.
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [isMobile]);

  // Header modal = a quick look at TODAY + YESTERDAY, max 10 (the server enforces both). The totals
  // shown here are the account-wide ones from the store, not counts of what is on screen.
  const unread = useNotificationStore((st) => st.unread);
  const recentUnread = useNotificationStore((st) => st.recentUnread);
  const view = useNotificationStore((st) => st.recent[filter]);
  const dayTick = useNotificationStore((st) => st.dayTick);
  const loadRecent = useNotificationStore((st) => st.loadRecent);
  // One request when opened (none while the cached list is fresh); the Unread tab is filtered on the server.
  useEffect(() => { loadRecent({ status: filter }); }, [loadRecent, filter]);

  const items = view.items;
  // dayTick is not read inside: it only re-runs the grouping when local midnight moves Today/Yesterday.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groups = useMemo(() => groupByDay(items), [items, dayTick]);
  const unreadTotal = unread ?? 0;
  const olderUnread = Math.max(0, unreadTotal - recentUnread); // exact: the window is counted in full, not just the 10 shown
  const loading = view.status === 'loading' && items.length === 0;
  const failed = view.status === 'error' && items.length === 0;

  const innerContent = (
    <>
      {isMobile && <div className="vn-sheet-handle" aria-hidden="true" />}

      <div className="vn-panel__head">
        <div className="vn-panel__title-wrap">
          <h2 className="vn-panel__title" id="vn-panel-title">Notifications</h2>
          {unreadTotal > 0 && <span className="vn-badge" aria-label={`${unreadTotal} unread`}>{unreadTotal}</span>}
        </div>
        <div className="vn-panel__actions">
          <button
            type="button"
            className="vn-text-btn"
            onClick={onMarkAllRead}
            disabled={unreadTotal === 0}
            title="Marks every unread notification as read, including older ones"
            aria-label={unreadTotal > 0 ? `Mark all ${unreadTotal} unread notifications as read, including older ones` : 'Mark all read'}
          >
            Mark all read
          </button>
          <button type="button" onClick={onClose} aria-label="Close notifications" className="vn-icon-btn">
            <Icon name="close" weight={400} />
          </button>
        </div>
      </div>

      <div className="vn-panel__tabs">
        <div className="vn-tabs" role="group" aria-label="Filter notifications">
          {[
            { key: 'all', label: 'All', n: null },
            { key: 'unread', label: 'Unread', n: unreadTotal },
          ].map(tab => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={(e) => { e.stopPropagation(); setFilter(tab.key); }}
              className="vn-tab"
            >
              {tab.label}
              {tab.n != null && <span className="vn-count">{tab.n}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="vn-panel__body">
        {loading ? (
          <NotificationSkeleton rows={3} compact />
        ) : failed ? (
          <NotificationEmpty
            compact
            icon="cloud_off"
            title="Couldn't load notifications"
            action={<button type="button" className="vn-text-btn" onClick={() => loadRecent({ status: filter, force: true })}>Try again</button>}
          />
        ) : items.length === 0 ? (
          filter === 'unread' ? (
            unreadTotal === 0
              ? <NotificationEmpty compact icon="done_all" title="You're all caught up" message="No unread notifications right now." />
              : <NotificationEmpty compact icon="done_all" title="Nothing unread from today or yesterday" message="Older unread notifications are in your full history." />
          ) : (
            <NotificationEmpty compact icon="notifications" title="No recent notifications." message="Today's and yesterday's notifications appear here." />
          )
        ) : (
          groups.map(group => (
            <section key={group.key} className="vn-group" aria-label={group.label}>
              <h3 className="vn-group__head">{group.label}</h3>
              <ul className="vn-list">
                {group.items.map(notif => (
                  <li key={notif.id}>
                    <NotificationCard notification={notif} onOpen={onOpen} compact admin={admin} />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <div className="vn-panel__foot">
        {olderUnread > 0 && (
          <p className="vn-older-note">
            {olderUnread} older unread notification{olderUnread === 1 ? '' : 's'} in your full history
          </p>
        )}
        <button type="button" className="vn-view-all" onClick={onViewAll}>
          View all notifications
          <Icon name="arrow_forward" weight={400} />
        </button>
      </div>
    </>
  );

  if (isMobile) {
    return createPortal(
      <div
        id="notif-portal"
        className={`vn-sheet-backdrop${closingCls}`}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="vn-panel-title"
          className={`vn-panel vn-panel--sheet${closingCls}`}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {innerContent}
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-labelledby="vn-panel-title"
      className={`vn-panel vn-panel--dropdown${closingCls}`}
    >
      {innerContent}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   TOPBAR
══════════════════════════════════════════════════════════════ */
// 30s in-memory profile cache: Topbar remounts on every dashboard/* nav —
// without this each nav refires GET dashboard + notifications. Same data,
// fewer requests. Auth user still wins via userData useMemo above.
const _profileCache = new Map(); // userId -> { at, data }
const _toasted = new Set(); // notification ids already toasted (a repeated SSE event must not toast twice)
const getCachedProfile = (uid) => {
  const e = _profileCache.get(uid);
  if (e && Date.now() - e.at < 30000) return e.data;
  return null;
};
const setCachedProfile = (uid, data) => {
  _profileCache.set(uid, { at: Date.now(), data });
  if (_profileCache.size > 50) _profileCache.delete(_profileCache.keys().next().value);
};
const Topbar = ({ sidebarExpanded = false, userId = undefined, leftSlot = null, leftOffsetClass = undefined, topbarClassName = '' }) => {
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { subscribe } = useNotificationStream();
  const { logout, user, sessionValid } = useAuth();
  // Only fire authed polls when the session cookie is proven — pages pass
  // a (possibly stale) userId prop, which alone 401-spams on dead sessions.
  // Falls back to the signed-in user when a page (e.g. Plans) doesn't pass userId.
  const authedUserId = resolveAuthedUserId({ userId, user, sessionValid });
  // Yellow "needs attention" warning shared by the avatar and the account
  // menu. `issues` names the exact Profile section (security, metrics, goal…)
  // so the menu item can say *what* is wrong instead of a generic dot.
  const { hasWarning, issues } = useProfileWarnings(authedUserId, user);
  const primaryIssue = issues?.[0]?.message || '';
  const warningLabel = primaryIssue ? `${primaryIssue} — open Profile` : 'Profile needs attention';

  const accountBase = user?.role === 'admin' ? '/admin' : '';
  const SETTINGS_ITEMS = getSettingsItems(navigate, accountBase);
  if (user?.role === 'admin') {
    SETTINGS_ITEMS.unshift({
      icon: 'shield_person',
      label: 'Admin Console',
      accent: true,
      action: () => navigate('/admin'),
    });
  }

  const [profileData, setProfileData] = useState({ name: '', avatar_url: '' });

  // Derived user display data — no prop→state sync effect needed.
  // Auth user wins, dashboard profile is fallback. Never flash Guest/Athlete:
  // show loading skeleton until real name arrives.
  const isUserLoading = !user?.name && !profileData.name;
  const userData = useMemo(() => ({
    name: capitalizeName(user?.name || profileData.name || (isUserLoading ? 'Loading…' : 'Member')),
    avatar_url: user?.avatar || profileData.avatar_url || '',
    roleLabel: user?.role === 'admin'
      ? 'Administrator'
      : (user?.fitness_goal || user?.goalType || 'Member'),
  }), [user?.name, user?.avatar, user?.fitness_goal, user?.goalType, user?.role, profileData, isUserLoading]);

  // Account-wide unread total (authoritative, from the shared store; survives this component remounting per page).
  const notifCount = useNotificationStore((st) => st.unread) ?? 0;
  const [notifOpen,      setNotifOpen]      = useState(false);
  const [settingsOpen,   setSettingsOpen]   = useState(false);
  const [showFeedback,   setShowFeedback]   = useState(false);
  const [logoutOpen,     setLogoutOpen]     = useState(false);
  // Keep overlays mounted briefly after closing so they can animate out.
  const notifPresence    = usePresence(notifOpen, 180);
  const settingsPresence = usePresence(settingsOpen, 150);
  const [menuTop,        setMenuTop]        = useState(64);

  const settingsRef = useRef(null);
  const notifRef    = useRef(null);

  // Auth user arrives async after mount — derived via useMemo above, no effect needed.

  // Unread total, tab title and app badge are kept by <NotificationSync/> (mounted once for the app).

  useEffect(() => {
    const handleClickOutside = (e) => {
      const notifPortal = document.getElementById('notif-portal');
      if (notifPortal) return;
      // Account menu lives in a portal: ignore presses inside it here —
      // each item closes the menu explicitly in its own onClick.
      const accountPortal = document.getElementById('account-portal');
      if (accountPortal && accountPortal.contains(e.target)) return;
      if (notifRef.current    && !notifRef.current.contains(e.target))    setNotifOpen(false);
      if (settingsRef.current && !settingsRef.current.contains(e.target)) setSettingsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAdminUser = user?.role === 'admin';
  useEffect(() => {
    // /api/dashboard/:id is member-only (admins get 403); the admin's name and
    // avatar already come from the auth session, so skip the lookup for them.
    if (!authedUserId || isAdminUser) return;
    let cancelled = false;
    const fetchTopbarData = async () => {
      try {
        const cached = getCachedProfile(authedUserId);
        if (cached) {
          if (!cancelled) setProfileData(cached);
          return;
        }
        const data = await apiGet(`/api/dashboard/${authedUserId}`);
        if (!cancelled && data.profile) {
          const next = {
            name: data.profile.name || '',
            avatar_url: data.profile.avatar_url || '',
          };
          setCachedProfile(authedUserId, next);
          setProfileData(next);
        }
      } catch (err) {
        if (import.meta.env.DEV) console.error('Topbar fetch error:', err);
      }
    };
    fetchTopbarData();
    return () => { cancelled = true; };
  }, [authedUserId, isAdminUser]);

  // Live notifications reach the shared store through <NotificationSync/> (one SSE listener for the app,
  // no list refetch). The Topbar only shows the toast, once per notification id.
  useEffect(() => subscribe((notif) => {
    if (notif?.id != null) {
      if (_toasted.has(notif.id)) return;
      _toasted.add(notif.id);
      if (_toasted.size > 200) _toasted.delete(_toasted.values().next().value);
    }
    addToast(notif.message, notif.type);
  }), [subscribe, addToast]);

  const handleMarkRead = useCallback(async (id) => {
    const ok = await useNotificationStore.getState().markRead(id);
    if (!ok) addToast('Could not mark the notification as read. Try again.', 'error');
  }, [addToast]);

  // Click on a notification: mark read, close the panel, go to its destination.
  const closeNotifPanel = useCallback(() => setNotifOpen(false), []);
  const openNotification = useNotificationNavigation({ onMarkRead: handleMarkRead, onBeforeNavigate: closeNotifPanel, admin: user?.role === 'admin' });

  const handleMarkAllRead = async () => {
    if (!authedUserId) return;
    const ok = await useNotificationStore.getState().markAllRead();
    if (!ok) addToast('Could not mark notifications as read. Try again.', 'error');
  };

  const handleLogout = async () => {
    await logout();
    addToast('Logged out successfully', 'success', 5600, {
      title: 'Logged out successfully',
      description: 'Your session ended securely. See you next time.',
    });
    navigate('/login');
  };

  const avatar = resolveAvatar(userData.avatar_url || user?.avatar || null, userData.name);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const avatarSrc = userData.avatar_url || user?.avatar || '';
  const prevAvatarRef = useRef(avatarSrc);
  // Reset broken flag when avatar URL changes — render-time adjustment
  // (React-endorsed pattern), avoids setState-in-effect lint + cascading renders.
  if (prevAvatarRef.current !== avatarSrc) {
    prevAvatarRef.current = avatarSrc;
    if (avatarBroken) setAvatarBroken(false);
  }
  const showAvatarImg = avatar.kind === 'image' && !avatarBroken;

  return (
    <>
      {/* Feedback Modal */}
      {showFeedback && (
        <FeedbackModal onClose={() => setShowFeedback(false)} />
      )}

      <LogoutConfirmDialog
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        admin={user?.role === 'admin'}
      />

      {/* ── Topbar — frosted glass over scrolled content */}
      <header
        className={
          'fixed top-0 right-0 h-[calc(var(--topbar-h)+var(--safe-top))] z-50 ' +
          'glass-topbar ' +
          'border-b border-(--border-light) ' +
          'flex items-center justify-between px-3 sm:px-4 md:px-6 ' +
          'transition-[left,background-color,border-color] duration-300 ease-out ' +
          'left-0 ' + (leftOffsetClass ?? (sidebarExpanded ? 'md:left-60' : 'md:left-18')) +
          (leftSlot ? ' vdash-topbar' : '') +
          (topbarClassName ? ` ${topbarClassName}` : '')
        }
      >
        {/* ── Left: brand (default) or page-provided slot ── */}
        {leftSlot ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">{leftSlot}</div>
        ) : (
          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              aria-label="Go to dashboard"
              className="flex items-center gap-2 bg-transparent border-none cursor-pointer p-0"
            >
              <SeasonalLogo alt="Vitalis logo" className="w-7 h-7 rounded-lg shrink-0" />
              <span className="font-['Manrope'] text-[length:var(--fs-16)] sm:text-[length:var(--fs-18)] font-extrabold tracking-[-0.01em] text-(--text-primary) hover:text-(--accent) transition-colors">
                Vitalis
              </span>
            </button>
          </div>
        )}

        {/* ── Right ── */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
          {/* Notification Bell */}
          <div className="relative flex items-center justify-center" ref={notifRef}>
            <button
              type="button"
              aria-label={notifCount > 0 ? `Notifications (${notifCount} unread)` : 'Notifications'}
              aria-haspopup="dialog"
              aria-expanded={notifOpen}
              className="relative w-11 h-11 flex items-center justify-center rounded-xl cursor-pointer group bg-transparent border-none transition-all duration-200 hover:bg-(--bg-hover)"
              onClick={() => setNotifOpen(prev => !prev)}
            >
              <Icon name="notifications" className={`text-[length:var(--fs-20)] sm:text-[length:var(--fs-21)] transition-colors ${notifOpen ? 'text-(--accent)' : 'text-(--text-muted) group-hover:text-(--accent)'}`} />
              {notifCount > 0 && (
                <span className="vn-bell-badge" aria-hidden="true">{notifCount > 9 ? '9+' : notifCount}</span>
              )}
            </button>
            {notifPresence.mounted && (
              <NotificationOverlay
                onOpen={openNotification}
                onMarkAllRead={handleMarkAllRead}
                onClose={() => setNotifOpen(false)}
                closing={notifPresence.closing}
                admin={user?.role === 'admin'}
                onViewAll={() => { setNotifOpen(false); navigate(`${accountBase}/notifications`); }}
              />
            )}
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center justify-center w-11 h-11">
            <ThemeToggle className="v-touch-target" />
          </div>

          {/* Avatar + account menu */}
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={settingsOpen}
            aria-label="Account menu"
            className="v-touch-target flex min-w-11 items-center gap-2 sm:gap-2.5 ml-1 pl-2.5 border-l border-(--border-light) cursor-pointer transition-opacity relative z-999 bg-transparent border-t-0 border-r-0 border-b-0 text-left"
            ref={settingsRef}
            onClick={(e) => {
              // Portal events bubble through the React tree: clicks on menu
              // items (rendered via createPortal) reach this toggle AFTER the
              // item's own onClick closed the menu — without this guard the
              // menu instantly reopens (visible when the item opens a modal
              // instead of navigating, e.g. Feedback).
              if (/** @type {any} */ (e.target)?.closest?.('#account-portal')) return;
              e.stopPropagation();
              setNotifOpen(false);
              // Anchor the portal menu to the real topbar bottom (64/72px bar
              // + safe-area inset) instead of a hard-coded 64px.
              const bar = e.currentTarget.closest('header');
              if (bar) setMenuTop(Math.round(bar.getBoundingClientRect().bottom) + 6);
              setSettingsOpen(prev => !prev);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSettingsOpen(false);
            }}
          >
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-[length:var(--fs-11)] sm:text-[length:var(--fs-12)] font-semibold text-(--text-secondary)">{userData.name}</span>
              <span className="text-[length:var(--fs-9)] sm:text-[length:var(--fs-10)] text-(--text-muted) font-medium">{userData.roleLabel}</span>
            </div>
            <div className="relative shrink-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-(--accent)/20 bg-(--bg-tertiary) ring-1 ring-white/5 flex items-center justify-center font-bold text-[length:var(--fs-11)]" style={showAvatarImg ? undefined : { background: avatar.surface.background, color: avatar.surface.color }}>
                {showAvatarImg ? <img src={avatar.src} alt="User" className="w-full h-full object-cover" onError={() => setAvatarBroken(true)} /> : avatar.initials}
              </div>
              {hasWarning && (
                <WarningBadge
                  label={warningLabel}
                  size={13}
                  ring="var(--bg-secondary)"
                  style={{ position: 'absolute', top: -2, right: -2 }}
                />
              )}
            </div>
            <Icon
              name={settingsOpen ? 'expand_less' : 'expand_more'}
              className="text-[length:var(--fs-16)] text-(--text-muted) hidden sm:block"
            />

            {settingsPresence.mounted && createPortal(
              <div
                id="account-portal"
                className={`v-motion-menu${settingsPresence.closing ? ' is-closing' : ''} fixed w-52.5 sm:w-55 glass-card bg-(--bg-secondary) border border-(--border-medium) rounded-2xl shadow-(--shadow-lg) overflow-x-hidden overflow-y-auto`}
                style={{ top: `${menuTop}px`, right: 'max(12px, var(--safe-right))', maxHeight: `calc(100dvh - ${menuTop + 12}px)`, zIndex: 2000 }}
              >
                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-(--border-light) bg-(--surface)">
                  <div className="relative shrink-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-(--accent)/20 bg-(--bg-tertiary) flex items-center justify-center font-bold text-[length:var(--fs-12)]" style={showAvatarImg ? undefined : { background: avatar.surface.background, color: avatar.surface.color }}>
                      {showAvatarImg ? <img src={avatar.src} alt="User" className="w-full h-full object-cover" onError={() => setAvatarBroken(true)} /> : avatar.initials}
                    </div>
                    {hasWarning && (
                      <WarningBadge
                        label={warningLabel}
                        size={13}
                        ring="var(--surface)"
                        style={{ position: 'absolute', top: -2, right: -2 }}
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-[length:var(--fs-12)] sm:text-[length:var(--fs-13)] font-bold text-(--text-primary) leading-tight m-0">{userData.name}</p>
                    <p className="text-[length:var(--fs-9)] sm:text-[length:var(--fs-10)] text-(--text-muted) m-0 font-medium">{userData.roleLabel}</p>
                  </div>
                </div>
                <div className="p-1.5 flex flex-col gap-0.5">
                  {SETTINGS_ITEMS.map(({ icon, label, accent, action }) => {
                    // Only Profile carries the section-specific warning badge;
                    // its tooltip/label names the first real issue.
                    const flagged = hasWarning && label === 'Profile';
                    return (
                      <button
                        key={label}
                        onClick={() => { action(); setSettingsOpen(false); }}
                        aria-label={flagged ? `${label} — ${primaryIssue || 'needs attention'}` : undefined}
                        className={'w-full flex items-center gap-2.5 px-3 py-2 pointer-coarse:min-h-11 rounded-lg text-[length:var(--fs-11)] sm:text-[length:var(--fs-12)] transition-colors duration-150 text-left cursor-pointer border-none bg-transparent ' + (accent ? 'text-(--accent) hover:bg-(--accent-bg)' : 'text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover)')}
                      >
                        <Icon name={icon} className="text-[length:var(--fs-14)] sm:text-[length:var(--fs-15)]" />
                        {label}
                        {flagged && (
                          <WarningBadge
                            label={warningLabel}
                            size={15}
                            ring="var(--bg-secondary)"
                            className="ml-auto"
                          />
                        )}
                      </button>
                    );
                  })}
                  <div className="border-t border-(--border-light) mt-1 pt-1">
                    <button
                      onClick={() => { setShowFeedback(true); setSettingsOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 pointer-coarse:min-h-11 rounded-lg text-[length:var(--fs-11)] sm:text-[length:var(--fs-12)] transition-colors duration-150 text-left cursor-pointer border-none bg-transparent text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover)"
                    >
                      <Icon name="rate_review" className="text-[length:var(--fs-14)] sm:text-[length:var(--fs-15)]" /> Feedback
                    </button>
                    <button
                      onClick={() => { setSettingsOpen(false); setLogoutOpen(true); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 pointer-coarse:min-h-11 rounded-lg text-[length:var(--fs-11)] sm:text-[length:var(--fs-12)] text-[var(--error)] hover:bg-[var(--error-bg)] transition-colors duration-150 cursor-pointer border-none bg-transparent"
                    >
                      <Icon name="logout" className="text-[length:var(--fs-14)] sm:text-[length:var(--fs-15)]" /> Log out
                    </button>
                  </div>
                </div>
              </div>,
              document.body
            )}
          </button>
        </div>
      </header>
    </>
  );
};

export default Topbar;
