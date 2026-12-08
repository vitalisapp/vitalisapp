import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Modal from '../../../../components/ui/Modal.jsx';
import Icon from '../../../../components/Icon.jsx';
import { useAuth } from '../../../../hooks/useAuth.jsx';
import { useToastStore } from '../../../../stores/toastStore.js';
import { apiGet } from '../../../../lib/apiClient.js';
import { dayPartTitle, formatDate, formatDuration } from '../../../../components/activity/activityFormat.js';
import {
  enableShareLink, fetchShareImage, getShareLink, newClientToken, revokeShareLink, shareToFriend,
} from '../utils/activitySharingApi.js';
import { userMessage } from '../../../../lib/errorMessages.js';

const toast = (msg, type = 'success') => useToastStore.getState().addToast(msg, type);

const rowBtn =
  'w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--border-light)] bg-[var(--bg-card)] text-left text-[length:var(--fs-14)] font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] active:scale-[0.99] transition disabled:opacity-50 disabled:pointer-events-none';

/**
 * Share a SAVED activity: Messenger, copy link, native share, download.
 * The preview and every export come from the server renderer, so the privacy toggle
 * ("Hide start & end", on by default) is applied to exactly what leaves the app.
 * @param {{ activity: {id:number, created_at?:string, distance?:number|string, duration?:number, pace?:string}, isOpen:boolean, onClose:()=>void }} props
 */
export default function ShareActivityModal({ activity, isOpen, onClose }) {
  const { user } = useAuth();
  const id = activity?.id;
  const [hide, setHide] = useState(true);
  const [img, setImg] = useState({ status: 'idle', url: null, blob: null });
  const [link, setLink] = useState({ loaded: false, active: false, url: null });
  const [busy, setBusy] = useState(null); // 'copy' | 'revoke' | 'download' | 'native' | friendId
  const [view, setView] = useState('main'); // 'main' | 'friends'
  const [friends, setFriends] = useState({ status: 'idle', list: [] });
  const [manualUrl, setManualUrl] = useState(null); // shown if the clipboard is blocked
  const [retry, setRetry] = useState(0);
  const blobCache = useRef(new Map()); // `${id}:${hide}` -> Blob (one render per setting)
  const tokens = useRef(new Map()); // `${friend}:${hide}` -> idempotency token for retries
  const busyRef = useRef(null);

  // Reset when a different activity opens.
  useEffect(() => {
    if (!isOpen) return;
    setView('main'); setManualUrl(null); setHide(true); setBusy(null); busyRef.current = null;
    setLink({ loaded: false, active: false, url: null });
    blobCache.current = new Map();
  }, [isOpen, id]);

  // Existing public link state (never creates one).
  useEffect(() => {
    if (!isOpen || !id) return undefined;
    let alive = true;
    getShareLink(id)
      .then((l) => { if (alive) { setLink({ loaded: true, active: l.active, url: l.url }); setHide(l.active ? l.hide_endpoints : true); } })
      .catch(() => { if (alive) setLink({ loaded: true, active: false, url: null }); });
    return () => { alive = false; };
  }, [isOpen, id]);

  // Preview image: cached per privacy setting, object URL released on change/unmount.
  useEffect(() => {
    if (!isOpen || !id) return undefined;
    const key = `${id}:${hide}`;
    let objectUrl = null;
    const ctrl = new AbortController();
    const show = (blob) => { objectUrl = URL.createObjectURL(blob); setImg({ status: 'ready', url: objectUrl, blob }); };
    const cached = blobCache.current.get(key);
    if (cached) { show(cached); return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); }; }
    setImg({ status: 'loading', url: null, blob: null });
    fetchShareImage(id, { hide, format: 'portrait', signal: ctrl.signal })
      .then((blob) => { blobCache.current.set(key, blob); if (!ctrl.signal.aborted) show(blob); })
      .catch((e) => { if (e?.name !== 'AbortError') setImg({ status: 'error', url: null, blob: null }); });
    return () => { ctrl.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [isOpen, id, hide, retry]);

  // One action at a time: a double tap can never fire the same operation twice.
  const run = useCallback(async (key, fn) => {
    if (busyRef.current) return;
    busyRef.current = key; setBusy(key);
    try { await fn(); } finally { busyRef.current = null; setBusy(null); }
  }, []);

  const title = dayPartTitle(activity?.created_at);
  const km = Number(activity?.distance || 0).toFixed(2);
  const filename = `vitalis-${title.toLowerCase().replace(/\s+/g, '-')}.png`;

  const onHideChange = (next) => {
    setHide(next);
    // An active link follows the toggle on the server too.
    if (link.active) enableShareLink(id, next).catch(() => toast('Could not update the link privacy.', 'error'));
  };

  const download = () => run('download', async () => {
    if (!img.blob) return;
    const url = URL.createObjectURL(img.blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Image downloaded.');
  });

  const nativeFile = useMemo(() => {
    if (!img.blob || typeof File === 'undefined') return null;
    return new File([img.blob], filename, { type: 'image/png' });
  }, [img.blob, filename]);
  const canNative = Boolean(nativeFile && typeof navigator !== 'undefined' && navigator.canShare?.({ files: [nativeFile] }));

  const shareNative = () => run('native', async () => {
    try {
      await navigator.share({ files: [nativeFile], title, text: `${title} — ${km} km on VITALIS` });
      toast('Shared.');
    } catch (e) {
      if (e?.name !== 'AbortError') toast('Sharing failed. Try Download instead.', 'error');
    }
  });

  const copyLink = () => run('copy', async () => {
    try {
      const l = await enableShareLink(id, hide);
      setLink({ loaded: true, active: true, url: l.url });
      try {
        await navigator.clipboard.writeText(l.url);
        setManualUrl(null);
        toast('Link copied. Anyone with it can view this run.');
      } catch {
        setManualUrl(l.url); // clipboard blocked: let the user copy it by hand
        toast('Copy was blocked — the link is shown below.', 'info');
      }
    } catch (e) {
      toast(userMessage(e, 'Could not create the link.'), 'error');
    }
  });

  const turnOffLink = () => run('revoke', async () => {
    try {
      await revokeShareLink(id);
      setLink({ loaded: true, active: false, url: null }); setManualUrl(null);
      toast('Link turned off. Copies people already saved can’t be recalled.', 'info');
    } catch (e) {
      toast(userMessage(e, 'Could not turn the link off.'), 'error');
    }
  });

  const openFriends = async () => {
    setView('friends');
    if (friends.status === 'ready' || !user?.id) return;
    setFriends({ status: 'loading', list: [] });
    try {
      const rows = await apiGet(`/api/contacts/${user.id}`);
      setFriends({ status: 'ready', list: Array.isArray(rows) ? rows : [] });
    } catch {
      setFriends({ status: 'error', list: [] });
    }
  };

  const sendTo = (friend) => run(friend.id, async () => {
    // Same token for the same recipient+setting, so a retry can never double-send.
    const tk = `${friend.id}:${hide}`;
    if (!tokens.current.has(tk)) tokens.current.set(tk, newClientToken());
    try {
      // The server stores the card and delivers it over the existing socket server.
      await shareToFriend(id, { receiverId: friend.id, hide, clientToken: tokens.current.get(tk) });
      tokens.current.delete(tk); // sent: a deliberate second share is a new message
      toast(`Sent to ${friend.name}.`);
      onClose?.();
    } catch (e) {
      toast(userMessage(e, 'Could not send. Please try again.'), 'error');
    }
  });

  if (!activity) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={view === 'friends' ? 'Send to a friend' : 'Share activity'} subtitle={`${title} · ${km} km`} icon="ios_share" size="lg">
      {view === 'friends' ? (
        <div className="flex flex-col gap-3">
          <button type="button" onClick={() => setView('main')} className="self-start inline-flex items-center gap-1 text-[length:var(--fs-13)] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <Icon name="arrow_back" className="text-[18px]" /> Back
          </button>
          {friends.status === 'loading' && <p role="status" className="text-[var(--text-muted)] text-[length:var(--fs-13)]">Loading friends…</p>}
          {friends.status === 'error' && <p role="alert" className="text-[var(--error)] text-[length:var(--fs-13)]">Could not load your friends. Close and try again.</p>}
          {friends.status === 'ready' && friends.list.length === 0 && (
            <p className="text-[var(--text-muted)] text-[length:var(--fs-13)]">You have no friends to share with yet. Add friends in Community → Messages.</p>
          )}
          <ul className="flex flex-col gap-2 max-h-[46vh] overflow-y-auto">
            {friends.list.map((f) => (
              <li key={f.id}>
                <button type="button" className={rowBtn} disabled={Boolean(busy)} onClick={() => sendTo(f)}>
                  <Icon name="person" className="text-[20px] text-[var(--text-muted)]" />
                  <span className="flex-1 truncate">{f.name}</span>
                  <span className="text-[var(--text-muted)] text-[length:var(--fs-12)]">{busy === f.id ? 'Sending…' : 'Send'}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-[length:var(--fs-12)] text-[var(--text-muted)]">Sharing only sends a read-only card. It never adds this run to their history or progress.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl overflow-hidden border border-[var(--border-light)] bg-[var(--bg-secondary)] aspect-[4/5] max-h-[44vh] mx-auto flex items-center justify-center">
            {img.status === 'ready' && <img src={img.url} alt={`${title} summary: ${km} km, ${formatDuration(activity.duration)}`} className="h-full w-auto object-contain" />}
            {img.status === 'loading' && <span role="status" className="text-[var(--text-muted)] text-[length:var(--fs-13)]">Creating image…</span>}
            {img.status === 'error' && (
              <div role="alert" className="text-center p-4">
                <p className="text-[var(--error)] text-[length:var(--fs-13)] mb-2">Could not create the image.</p>
                <button type="button" className="text-[var(--accent)] font-semibold text-[length:var(--fs-13)]" onClick={() => setRetry((n) => n + 1)}>Try again</button>
              </div>
            )}
          </div>
          <p className="text-center text-[length:var(--fs-12)] text-[var(--text-muted)]">{formatDate(activity.created_at)} · {formatDuration(activity.duration)}{activity.pace ? ` · ${activity.pace} /km` : ''}</p>

          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" className="mt-1 accent-[var(--accent)]" checked={hide} onChange={(e) => onHideChange(e.target.checked)} />
            <span className="text-[length:var(--fs-13)] text-[var(--text-primary)]">
              <span className="font-semibold">Hide start and end of route</span>
              <span className="block text-[var(--text-muted)] text-[length:var(--fs-12)]">Removes about 200 m around where you started and finished (home, work). Your own saved route is never changed.</span>
            </span>
          </label>

          <div className="flex flex-col gap-2">
            <button type="button" className={rowBtn} onClick={openFriends} disabled={Boolean(busy)}>
              <Icon name="forum" className="text-[20px] text-[var(--accent)]" /> Send in VITALIS Messenger
            </button>
            <button type="button" className={rowBtn} onClick={copyLink} disabled={Boolean(busy)}>
              <Icon name="link" className="text-[20px] text-[var(--accent)]" />
              {busy === 'copy' ? 'Creating link…' : link.active ? 'Copy link' : 'Create & copy public link'}
            </button>
            {canNative && (
              <button type="button" className={rowBtn} onClick={shareNative} disabled={Boolean(busy)}>
                <Icon name="ios_share" className="text-[20px] text-[var(--accent)]" /> Share to other apps
              </button>
            )}
            <button type="button" className={rowBtn} onClick={download} disabled={Boolean(busy) || img.status !== 'ready'}>
              <Icon name="download" className="text-[20px] text-[var(--accent)]" /> Download image
            </button>
          </div>

          {manualUrl && (
            <input readOnly value={manualUrl} aria-label="Share link" onFocus={(e) => e.target.select()}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-light)] bg-[var(--bg-card)] text-[length:var(--fs-12)]" />
          )}
          {link.active && (
            <div className="flex items-center justify-between gap-3 rounded-lg bg-[var(--bg-secondary)] px-3 py-2">
              <span className="text-[length:var(--fs-12)] text-[var(--text-muted)]">Public link is on</span>
              <button type="button" onClick={turnOffLink} disabled={Boolean(busy)} className="text-[var(--error)] font-semibold text-[length:var(--fs-12)] disabled:opacity-50">
                {busy === 'revoke' ? 'Turning off…' : 'Turn off'}
              </button>
            </div>
          )}
          <p className="text-[length:var(--fs-12)] text-[var(--text-muted)]">Activities stay private until you share them. Turning a link off stops new visitors; images people already downloaded or that social apps cached can’t be recalled.</p>
        </div>
      )}
    </Modal>
  );
}
