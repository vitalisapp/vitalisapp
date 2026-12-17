import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUrlFilters } from '../../../../hooks/useUrlFilters.js';
import AccountPageShell from '../../../../components/app/AccountPageShell.jsx';
import PageHeader from '../../../../components/app/PageHeader.jsx';
import Icon from '../../../../components/Icon.jsx';
import { useAuth } from '../../../../hooks/useAuth.jsx';
import { useNotificationStore } from '../../../../stores/notificationStore.js';
import { useToastStore } from '../../../../stores/toastStore.js';
import ErrorState from '../../../../components/feedback/ErrorState.jsx';
import { useNotificationNavigation } from '../useNotificationNavigation.js';
import { NotificationCard, NotificationEmpty, NotificationSkeleton } from '../components/NotificationParts.jsx';
import {
  NOTIFICATION_CATEGORIES,
  getCategoryIcon,
  getCategoryLabel,
  groupByDay,
} from '../notificationPresentation.js';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
];
const URL_FILTERS = {
  status: { options: ['unread', 'read'] },
  category: { options: NOTIFICATION_CATEGORIES },
};

// The complete history. Rows are fetched 20 at a time from the server (cursor pagination); the status
// and category filters are applied by the database, never by slicing a fully loaded list. The unread
// total is the account-wide one from the store, so it stays right with only a few pages loaded.
const Notifications = ({ embedded = false }) => {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();
  const { values, setFilters, clearFilters } = useUrlFilters(URL_FILTERS, { replace: false });
  const filter = values.status || 'all';
  const cat = values.category || 'ALL';
  const setFilter = (status) => setFilters({ status: status === 'all' ? '' : status });
  const setCat = (category) => setFilters({ category: category === 'ALL' ? '' : category });

  const userId = user?.id;
  const items = useNotificationStore((s) => s.history.items);
  const status = useNotificationStore((s) => s.history.status);
  const error = useNotificationStore((s) => s.history.error);
  const hasMore = useNotificationStore((s) => s.history.hasMore);
  const loadingMore = useNotificationStore((s) => s.history.loadingMore);
  const unread = useNotificationStore((s) => s.unread);
  const dayTick = useNotificationStore((s) => s.dayTick);
  const loadHistory = useNotificationStore((s) => s.loadHistory);
  const loadMore = useNotificationStore((s) => s.loadMore);

  // First page for the selected filters. Changing a filter starts over from the newest page; the store
  // discards any response that belongs to an earlier filter.
  useEffect(() => {
    if (!userId) return;
    loadHistory({ status: filter, category: cat });
  }, [userId, filter, cat, loadHistory]);

  // An account switch with this page open shows no rows from the previous account.
  const storeUserId = useNotificationStore((s) => s.userId);
  const rows = storeUserId === userId ? items : [];

  const reload = useCallback(() => loadHistory({ status: filter, category: cat }), [loadHistory, filter, cat]);

  const markRead = useCallback(async (id) => {
    const ok = await useNotificationStore.getState().markRead(id);
    if (!ok) useToastStore.getState().addToast('Could not mark the notification as read. Try again.', 'error');
  }, []);
  const openNotification = useNotificationNavigation({ onMarkRead: markRead, admin: user?.role === 'admin' });

  const markAll = async () => {
    const ok = await useNotificationStore.getState().markAllRead();
    if (!ok) useToastStore.getState().addToast('Could not mark notifications as read. Try again.', 'error');
  };

  const unreadCount = unread ?? 0;
  // dayTick is not read inside: it only re-runs the grouping when local midnight moves Today/Yesterday.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groups = useMemo(() => groupByDay(rows), [rows, dayTick]);

  const handleLogout = async () => { await logout(); navigate('/login'); };
  const resetFilters = clearFilters;

  if (loading) {
    return (
      <AccountPageShell embedded={embedded} userId={user?.id} onLogout={handleLogout} contentClassName="app-container app-container--reading">
          <div className="pt-2 pb-6"><NotificationSkeleton rows={5} /></div>
      </AccountPageShell>
    );
  }

  const filtered = filter !== 'all' || cat !== 'ALL';
  const initialLoading = rows.length === 0 && (status === 'idle' || status === 'loading');
  const failedFirstPage = status === 'error' && rows.length === 0;

  let empty = null;
  if (status === 'ready' && rows.length === 0) {
    if (!filtered) {
      empty = (
        <NotificationEmpty
          icon="notifications"
          title="No notifications yet"
          message="Log activity or meals to trigger AI Coach insights. They'll show up here."
        />
      );
    } else if (filter === 'unread' && cat === 'ALL') {
      empty = <NotificationEmpty icon="done_all" title="You're all caught up" message="No unread notifications. Nice work staying on top of things." />;
    } else {
      empty = (
        <NotificationEmpty
          icon="filter_alt_off"
          title="Nothing matches this filter"
          message="Try another category or status."
          action={<button type="button" className="vn-text-btn" onClick={resetFilters}>Clear filters</button>}
        />
      );
    }
  }

  return (
    <AccountPageShell embedded={embedded} userId={user?.id} onLogout={handleLogout} contentClassName="app-container app-container--reading">
        <div className="pb-6">
          <PageHeader
            eyebrow="Inbox"
            title="Notifications"
            description={unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}. Coach insights, reminders and account updates, newest first.`
              : 'Coach insights, reminders and account updates, newest first.'}
            actions={(
              <button
                type="button"
                onClick={markAll}
                disabled={unreadCount === 0}
                className="app-btn app-btn--ghost app-btn--sm"
                title="Marks every unread notification as read, including older ones not shown yet"
              >
                <Icon name="done_all" weight={400} className="text-[length:var(--fs-16)]" />
                Mark all read
              </button>
            )}
          />

          <div className="vn-page-summary vn-page-summary--single" aria-label="Notification summary">
            <div className="vn-stat">
              <span className="vn-stat__icon" style={{ '--vn-tone': 'var(--accent)', '--vn-tone-bg': 'var(--accent-bg)' }} aria-hidden="true">
                <Icon name="mark_email_unread" weight={400} />
              </span>
              <span className="vn-stat__text">
                <span className="vn-stat__value">{unread == null ? '–' : unreadCount}</span>
                <span className="vn-stat__label">Unread in total</span>
              </span>
            </div>
          </div>

          <div className="vn-inbox">
          <aside className="vn-side" aria-label="Filters">
          <div className="vn-toolbar">
            <p className="vn-side__label">Show</p>
            <div className="vn-segment" role="group" aria-label="Read status filter">
              {STATUS_FILTERS.map((f) => (
                <button key={f.key} type="button" onClick={() => setFilter(f.key)} aria-pressed={filter === f.key} className="vn-segment__btn">
                  {f.label}
                  {f.key === 'unread' && unread != null ? <span className="vn-count">{unreadCount}</span> : null}
                </button>
              ))}
            </div>
            <p className="vn-side__label">Category</p>
            <div className="vn-chips" role="group" aria-label="Category filter">
              <button type="button" onClick={() => setCat('ALL')} aria-pressed={cat === 'ALL'} className="vn-filter-chip">
                <Icon name="apps" weight={400} />
                All
              </button>
              {NOTIFICATION_CATEGORIES.map((c) => (
                <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className="vn-filter-chip">
                  <Icon name={getCategoryIcon(c)} weight={400} />
                  {getCategoryLabel(c)}
                </button>
              ))}
            </div>
          </div>

          </aside>
          <div className="vn-main">
          {failedFirstPage && <div className="mb-4"><ErrorState error={error} context="notifications" onRetry={reload} /></div>}
          {initialLoading && <NotificationSkeleton rows={5} />}
          {empty}

          {groups.map((group) => (
            <section key={group.key} className="vn-group" aria-label={group.label}>
              <h2 className="vn-group__head">
                {group.label}
                <span className="vn-group__count">{group.items.length}</span>
              </h2>
              <ul className="vn-list">
                {group.items.map((n) => (
                  <li key={n.id}>
                    <NotificationCard notification={n} onOpen={openNotification} admin={user?.role === 'admin'} />
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {rows.length > 0 && (
            <div className="vn-more">
              {hasMore ? (
                <button type="button" className="vn-more__btn" onClick={loadMore} disabled={loadingMore} aria-busy={loadingMore}>
                  {loadingMore && <span className="vn-more__spin" aria-hidden="true" />}
                  {loadingMore ? 'Loading…' : error ? 'Try again' : 'Load more notifications'}
                </button>
              ) : (
                <p className="vn-more__end">You're all caught up. That's your full history.</p>
              )}
              {error && !loadingMore && <p className="vn-more__err" role="alert">Couldn't load more. Check your connection and try again.</p>}
            </div>
          )}
          </div>
          </div>
        </div>
    </AccountPageShell>
  );
};

export default Notifications;
