import { useEffect, useState } from 'react';
import { useAdminFilters } from '../hooks/useAdminFilters.js';
import { ADMIN_FILTERS } from '../utils/urlFilters.js';
import { apiDelete } from '../../../lib/apiClient.js';
import { useAdminResource } from '../hooks/useAdminResource.js';
import Icon from '../../../components/Icon.jsx';
import {
  Badge, ConfirmDialog, PageHero, Panel, Pager, StateBlock, TableSkeleton,
} from '../components/AdminBits.jsx';
import { useAdminToast } from '../hooks/useAdminToast.jsx';
import { fmtNum, fmtWhen, initials } from '../utils/format.js';
import ExportMenu from '../components/ExportMenu.jsx';
import { fetchAllRows } from '../utils/exportTable.js';
import { userMessage } from '../../../lib/errorMessages.js';

const PLAN_EXPORT_COLUMNS = [
  { header: 'ID', value: (p) => p.id, type: 'number', width: 8 },
  { header: 'Title', value: (p) => p.title || p.name, width: 32 },
  { header: 'Tag', value: (p) => p.tag, width: 14 },
  { header: 'Difficulty', value: (p) => p.difficulty, width: 12 },
  { header: 'Intensity', value: (p) => p.intensity, width: 12 },
  { header: 'Duration (days)', value: (p) => p.duration_days, type: 'number', width: 15 },
  { header: 'Content days', value: (p) => p.dayCount, type: 'number', width: 13 },
  { header: 'Enrolled members', value: (p) => p.enrolled, type: 'number', width: 17 },
];

const POST_EXPORT_COLUMNS = [
  { header: 'ID', value: (p) => p.id, type: 'number', width: 8 },
  { header: 'Created', value: (p) => p.created_at, type: 'date', width: 18 },
  { header: 'Author', value: (p) => p.author_name || p.display_name, width: 22 },
  { header: 'Author email', value: (p) => p.author_email, width: 28 },
  { header: 'Author role', value: (p) => p.author_role, width: 12 },
  { header: 'Tag', value: (p) => p.tag, width: 14 },
  { header: 'Post', value: (p) => p.text, width: 60 },
  { header: 'Likes', value: (p) => p.likes, type: 'number', width: 8 },
  { header: 'Comments', value: (p) => p.comments, type: 'number', width: 10 },
];

const PAGE_SIZE = 8;

const humanize = (value) => String(value || '—').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function AdminContent() {
  const { show, node: toast } = useAdminToast();
  const { values: { tab, tag, plansPage, postsPage }, update } = useAdminFilters(ADMIN_FILTERS.content);
  const setTab = (value) => update({ tab: value });

  const plansOffset = (Number(plansPage) - 1) * PAGE_SIZE;
  const setPlansOffset = (value) => update({ plansPage: value / PAGE_SIZE + 1 });
  const plans = useAdminResource(`/api/admin/plans?limit=${PAGE_SIZE}&offset=${plansOffset}`);

  const [tagInput, setTagInput] = useState(tag);
  useEffect(() => {
    setTagInput(tag);
  }, [tag]);
  const postsOffset = (Number(postsPage) - 1) * PAGE_SIZE;
  const setPostsOffset = (value) => update({ postsPage: value / PAGE_SIZE + 1 });
  const posts = useAdminResource(
    `/api/admin/community/posts?limit=${PAGE_SIZE}&offset=${postsOffset}${tag ? `&tag=${encodeURIComponent(tag)}` : ''}`,
  );

  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setBusy(true);
    setDeleteError('');
    try {
      await apiDelete(`/api/admin/community/posts/${pendingDelete.id}`);
      show(`Post #${pendingDelete.id} was removed.`);
      setPendingDelete(null);
      posts.reload();
    } catch (err) {
      setDeleteError(userMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const planRecords = plans.data?.records || [];
  const postRecords = posts.data?.records || [];

  return (
    <>
      <PageHero
        eyebrow="Content oversight"
        title="Library &"
        accent="community."
        description="Plan catalog insight and live moderation of the public feed. Plan shells are read-only by design; posts can be removed with one audited action."
        image="/admin/hero-content.jpg"
        chips={[
          { label: `${fmtNum(plans.data?.total || 0)} catalog plans`, icon: 'menu_book' },
          { label: `${fmtNum(posts.data?.total || 0)} posts`, icon: 'forum' },
        ]}
        actions={(
          <div className="adm-seg" role="tablist" aria-label="Content sections">
            <button type="button" role="tab" aria-selected={tab === 'plans'}
              className={`adm-seg__btn${tab === 'plans' ? ' is-active' : ''}`}
              onClick={() => setTab('plans')}>
              <Icon name="auto_stories" /> Plan library
            </button>
            <button type="button" role="tab" aria-selected={tab === 'community'}
              className={`adm-seg__btn${tab === 'community' ? ' is-active' : ''}`}
              onClick={() => setTab('community')}>
              <Icon name="forum" /> Community
            </button>
          </div>
        )}
      />

      {tab === 'plans' && (
        <Panel
          title="Plan catalog"
          subtitle="Catalog plans and how many members are enrolled. Read-only — content is versioned in code/migrations."
          icon="auto_stories"
          actions={(
            <>
              <ExportMenu
                columns={PLAN_EXPORT_COLUMNS}
                fileName="vitalis-plans"
                sheetName="Plans"
                onToast={show}
                disabled={!plans.data?.total}
                getRows={() => fetchAllRows('/api/admin/plans')}
              />
              <button type="button" className="adm-btn is-sm is-ghost" onClick={plans.reload}><Icon name="refresh" /> Refresh</button>
            </>
          )}
          flush
        >
          {plans.loading && <TableSkeleton rows={6} />}
          {plans.error && !plans.loading && (
            <StateBlock kind="error" title="Could not load plans" note={plans.error.message}
              action={<button type="button" className="adm-btn is-sm is-primary" onClick={plans.reload}>Retry</button>} />
          )}
          {!plans.loading && !plans.error && planRecords.length === 0 && (
            <StateBlock icon="inventory_2" title="No plans in the catalog" note="Seed plans through the migration runner." />
          )}
          {!plans.loading && !plans.error && planRecords.length > 0 && (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Tag</th>
                    <th>Difficulty</th>
                    <th>Duration</th>
                    <th>Days</th>
                    <th style={{ textAlign: 'right' }}>Enrolled</th>
                  </tr>
                </thead>
                <tbody>
                  {planRecords.map((plan) => (
                    <tr key={plan.id}>
                      <td>
                        <div className="adm-person">
                          <span className="adm-avatar"><Icon name="menu_book" style={{ fontSize: 17 }} /></span>
                          <span className="adm-person__copy">
                            <span className="adm-person__name">{plan.title || plan.name || `Plan #${plan.id}`}</span>
                            <span className="adm-person__mail">{plan.name && plan.title ? plan.name : `Plan ID ${plan.id}`}</span>
                          </span>
                        </div>
                      </td>
                      <td>{plan.tag ? <Badge tone="member">{humanize(plan.tag)}</Badge> : '—'}</td>
                      <td className="adm-cell-muted">{humanize(plan.difficulty)}</td>
                      <td className="adm-cell-muted">{plan.duration_days ? `${plan.duration_days} days` : '—'}</td>
                      <td className="adm-cell-num">{fmtNum(plan.dayCount)}</td>
                      <td className="adm-cell-num" style={{ textAlign: 'right' }}>{fmtNum(plan.enrolled)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager total={plans.data?.total || 0} limit={PAGE_SIZE} offset={plansOffset} onChange={setPlansOffset} />
            </div>
          )}
        </Panel>
      )}

      {tab === 'community' && (
        <Panel
          title="Community feed"
          subtitle="Newest posts first. Removing a post deletes its likes/comments by cascade and writes an audit row."
          icon="forum"
          actions={(
            <>
              <ExportMenu
                columns={POST_EXPORT_COLUMNS}
                fileName={tag ? `vitalis-posts-${tag}` : 'vitalis-posts'}
                sheetName="Community posts"
                onToast={show}
                disabled={!posts.data?.total}
                getRows={() => fetchAllRows('/api/admin/community/posts', { tag })}
              />
              <button type="button" className="adm-btn is-sm is-ghost" onClick={posts.reload}><Icon name="refresh" /> Refresh</button>
            </>
          )}
          flush
        >
          <form className="adm-toolbar" style={{ padding: '4px 20px 14px' }}
            onSubmit={(e) => { e.preventDefault(); update({ tag: tagInput.trim(), postsPage: 1 }); }}>
            <label className="adm-search">
              <Icon name="sell" />
              <input className="adm-input" value={tagInput} placeholder="Filter by exact tag…"
                onChange={(e) => setTagInput(e.target.value)} aria-label="Filter by tag" />
            </label>
            <button type="submit" className="adm-btn"><Icon name="filter_alt" /> Apply</button>
            {tag && (
              <button type="button" className="adm-btn is-ghost is-sm"
                onClick={() => { setTagInput(''); update({ tag: '', postsPage: 1 }); }}>
                Clear
              </button>
            )}
            <span className="adm-toolbar__spacer" />
            <span className="adm-chip"><Icon name="forum" /> {fmtNum(posts.data?.total || 0)} posts</span>
          </form>

          {posts.loading && <TableSkeleton rows={7} />}
          {posts.error && !posts.loading && (
            <StateBlock kind="error" title="Could not load the feed" note={posts.error.message}
              action={<button type="button" className="adm-btn is-sm is-primary" onClick={posts.reload}>Retry</button>} />
          )}
          {!posts.loading && !posts.error && postRecords.length === 0 && (
            <StateBlock icon="forum" title="No posts found" note={tag ? `Nothing tagged “${tag}”.` : 'The community feed is empty.'} />
          )}
          {!posts.loading && !posts.error && postRecords.length > 0 && (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Author</th>
                    <th>Post</th>
                    <th>Tag</th>
                    <th>Engagement</th>
                    <th>Posted</th>
                    <th style={{ textAlign: 'right' }}>Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  {postRecords.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <div className="adm-person">
                          <span className="adm-avatar">{initials(post.display_name || post.author_name)}</span>
                          <span className="adm-person__copy">
                            <span className="adm-person__name">{post.display_name || post.author_name}</span>
                            <span className="adm-person__mail">{post.author_email}</span>
                          </span>
                        </div>
                      </td>
                      <td style={{ maxWidth: 360 }}>
                        <p style={{ margin: 0, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {post.text}
                        </p>
                      </td>
                      <td>{post.tag ? <Badge tone="info">{humanize(post.tag)}</Badge> : '—'}</td>
                      <td className="adm-cell-muted">
                        <Icon name="favorite" style={{ fontSize: 13, verticalAlign: '-2px' }} /> {fmtNum(post.likes)}
                        {'  '}
                        <Icon name="chat_bubble" style={{ fontSize: 13, verticalAlign: '-2px' }} /> {fmtNum(post.comments)}
                      </td>
                      <td className="adm-cell-muted">{fmtWhen(post.created_at)}</td>
                      <td>
                        <div className="adm-actions">
                          <button type="button" className="adm-btn is-sm is-danger" onClick={() => { setDeleteError(''); setPendingDelete(post); }}>
                            <Icon name="delete" /> Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager total={posts.data?.total || 0} limit={PAGE_SIZE} offset={postsOffset} onChange={setPostsOffset} />
            </div>
          )}
        </Panel>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={`Remove post #${pendingDelete.id}?`}
          message={`“${String(pendingDelete.text || '').slice(0, 140)}${String(pendingDelete.text || '').length > 140 ? '…' : ''}” by ${pendingDelete.author_name}. This also deletes its likes and comments.`}
          confirmLabel="Remove post"
          danger
          busy={busy}
          error={deleteError}
          onCancel={() => (busy ? undefined : setPendingDelete(null))}
          onConfirm={confirmDelete}
        />
      )}
      {toast}
    </>
  );
}
