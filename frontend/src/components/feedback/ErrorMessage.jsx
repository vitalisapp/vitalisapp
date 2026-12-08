// ErrorMessage — inline, field-level message. Pair with the input via aria-describedby={id}.
// Renders nothing when there is no message, so it can be dropped under any field.
export default function ErrorMessage({ id = undefined, children = undefined, className = '' }) {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className={`mt-1.5 flex items-start gap-1.5 text-[length:var(--fs-13)] text-[var(--error)] ${className}`}
    >
      <span aria-hidden="true" className="material-symbols-outlined text-[length:var(--fs-16)] leading-none mt-px">error</span>
      <span>{children}</span>
    </p>
  );
}
