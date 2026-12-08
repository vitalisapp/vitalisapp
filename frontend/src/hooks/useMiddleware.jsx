import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { rememberDestination, peekDestination, clearDestination } from "../lib/postLoginRedirect.js";
import { useAuth, isCacheFresh } from "./useAuth.jsx";
import { safeGet } from "../lib/storage.js";
import { FullPageLoader } from "../components/feedback/LoadingState.jsx";

// Same loader as the route fallback so stages never swap loader sizes.
const GuardFallback = FullPageLoader;

// Users with incomplete onboarding go to /onboarding first.
// Email confirmation is soft: unverified users get full access and the
// VerifyEmailBanner (AppShell) reminds them to confirm.
export const ProtectedRoute = ({ children = undefined, requireOnboarding = true }) => {
  const { user, loading, sessionValid } = useAuth();
  const location = useLocation();

  if (loading) return <GuardFallback />;
  if (!user || (sessionValid === false && !isCacheFresh())) {
    rememberDestination(location); // e.g. a push deep link opened after the session expired
    return <Navigate to="/login" replace />;
  }

  if (requireOnboarding && user.onboardingCompleted === false) {
    const skipped = safeGet('vitalis:onboarding') === 'skipped';
    let sessionSkipped = false;
    try { sessionSkipped = sessionStorage.getItem('vitalis:onboarding:session-skip') === '1'; } catch { /* ignore */ }
    if (!skipped && !sessionSkipped) return <Navigate to="/onboarding" replace />;
  }

  return children;
};

// Signed-in landing: back to the page the visitor was heading to (if remembered), else the dashboard.
// Peeks during render and forgets in an effect, so React StrictMode's double render can't lose it.
export const PostLoginRedirect = ({ user = undefined }) => {
  const { user: authed } = useAuth();
  const u = user || authed;
  const to = u?.role === 'admin' ? '/admin' : (peekDestination() || '/dashboard');
  useEffect(() => { clearDestination(); }, []);
  return <Navigate to={to} replace />;
};

// Blocks logged-in users from Login/Register pages.
export const PublicRoute = ({ children = undefined }) => {
  const { user, loading, sessionValid } = useAuth();

  if (loading) return <GuardFallback />;
  // Redirect only on proven session or fresh cache (avoids dashboard↔login bounce).
  if (user && (sessionValid !== false || isCacheFresh())) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    return <PostLoginRedirect />;
  }

  return children;
};

// Member-only wrapper: an admin typing any member page URL straight into the
// address bar is redirected to their own console. Members pass through to
// ProtectedRoute (onboarding check still applies).
export const MemberRoute = ({ children = undefined, requireOnboarding = true }) => {
  const { user, loading } = useAuth();

  if (loading) return <GuardFallback />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;

  return (
    <ProtectedRoute requireOnboarding={requireOnboarding}>
      {children}
    </ProtectedRoute>
  );
};
