import usePresence from '../../../../hooks/usePresence.js';

/**
 * "<name> is typing" bubble: three bouncing dots in an incoming-message bubble.
 * Not a message: no timestamp, never counted as unread. Fades in/out via usePresence
 * (reduced-motion users get an instant swap, see messenger.css).
 */
const TypingIndicator = ({ name = 'Someone', show = false }) => {
  const { mounted, closing } = usePresence(show, 160);
  if (!mounted) return null;
  return (
    <div className={`vmsg-group is-them vmsg-typing-row${closing ? ' is-closing' : ''}`} role="status" aria-live="polite">
      <span className="vmsg-sr">{name} is typing</span>
      <div className="vmsg-bubble vmsg-typing" aria-hidden="true">
        <i /><i /><i />
      </div>
    </div>
  );
};

export default TypingIndicator;
