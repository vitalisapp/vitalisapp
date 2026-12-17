import '../../auth.css';

// A stable viewport and card shared by the email confirmation screens.
export default function VerificationLayout({ children = undefined }) {
  return (
    <main data-theme="dark" className="auth" style={{ padding: '32px 20px' }}>
      <div aria-hidden="true" className="auth__photo" />
      <div aria-hidden="true" className="auth__shade" style={{ background: 'rgba(10, 10, 10, 0.84)' }} />
      <section aria-label="Email verification" className="auth-card auth-card--center" style={{ margin: 'auto' }}>
        {children}
      </section>
    </main>
  );
}
