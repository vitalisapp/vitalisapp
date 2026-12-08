import { Suspense } from 'react';
import { lazyWithReload as lazy } from '../../lib/lazyWithReload.js';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { legacyMemberDestination } from '../../lib/routePaths.js';
import { useAuth } from '../../hooks/useAuth.jsx';
import { usePushClickNavigation } from '../../hooks/usePushClickNavigation.js';
import { MemberRoute, PostLoginRedirect, ProtectedRoute, PublicRoute } from '../../hooks/useMiddleware.jsx';
import { ErrorBoundary } from '../../components/ErrorBoundary.jsx';
import { FullPageLoader } from '../../components/feedback/LoadingState.jsx';

const Dashboard = lazy(() => import('../../features/user/Dashboard/pages/Dashboard.jsx'));

const Plans = lazy(() => import('../../features/user/Plan/pages/Plans.jsx'));
const CameraWorkout = lazy(() => import('../../features/user/CameraWorkout/pages/CameraWorkout.jsx'));
const Log = lazy(() => import('../../features/user/Log/pages/Log.jsx'));
const Landing = lazy(() => import('../../pages/Landing/Landing.jsx'));
const SharedActivityPage = lazy(() => import('../../pages/SharedActivity/SharedActivityPage.jsx'));
const NutritionTracker = lazy(() => import('../../features/user/MealTracker/pages/MealTracker.jsx'));
const Onboarding = lazy(() => import('../../features/user/Onboarding/pages/Onboarding.jsx'));
const Community = lazy(() => import('../../features/user/Community/pages/Community.jsx'));
const Profile = lazy(() => import('../../features/user/Profile/pages/Profile.jsx'));
const ActivityMap = lazy(() => import('../../features/user/ActivityMap/pages/ActivityMap.jsx'));
const Register = lazy(() => import('../../features/user/Auth/Register/pages/Register.jsx'));
const Login = lazy(() => import('../../features/user/Auth/Login/pages/Login.jsx'));
const Notifications = lazy(() => import('../../features/user/Notifications/pages/Notifications.jsx'));
const Preferences = lazy(() => import('../../features/user/Preferences/pages/Preferences.jsx'));
const HelpSupport = lazy(() => import('../../features/user/HelpSupport/pages/HelpSupport.jsx'));
const ForgotPassword = lazy(() => import('../../features/user/Auth/ForgotPassword/pages/ForgotPassword.jsx'));
const CheckEmail = lazy(() => import('../../features/user/Auth/VerifyEmail/pages/CheckEmail.jsx'));
const VerifyPhone = lazy(() => import('../../features/user/Auth/VerifyEmail/pages/VerifyPhone.jsx'));
const VerifyEmail = lazy(() => import('../../features/user/Auth/VerifyEmail/pages/VerifyEmail.jsx'));
const NotFound = lazy(() => import('../../pages/NotFound/NotFound.jsx'));

// Module 7 — dedicated admin console (role-gated, own shell).
const AdminRoute = lazy(() => import('../../features/admin/components/AdminRoute.jsx'));
const AdminShell = lazy(() => import('../../features/admin/components/AdminShell.jsx'));
const AdminOverview = lazy(() => import('../../features/admin/pages/AdminOverview.jsx'));
const AdminUsers = lazy(() => import('../../features/admin/pages/AdminUsers.jsx'));
const AdminMonitoring = lazy(() => import('../../features/admin/pages/AdminMonitoring.jsx'));
const AdminContent = lazy(() => import('../../features/admin/pages/AdminContent.jsx'));
const AdminAiUsage = lazy(() => import('../../features/admin/pages/AdminAiUsage.jsx'));
const AdminAudit = lazy(() => import('../../features/admin/pages/AdminAudit.jsx'));
const AdminAccess = lazy(() => import('../../features/admin/pages/AdminAccess.jsx'));
const AccessRedirect = lazy(() => import('../../pages/Go/AccessRedirect.jsx'));

const RouteFallback = FullPageLoader;

function LegacyMemberRedirect() {
  const location = useLocation();
  const destination = legacyMemberDestination(location);
  return destination
    ? <Navigate to={destination} state={location.state} replace />
    : <NotFound />;
}

export default function AppRoutes() {
  const { user, loading } = useAuth();
  usePushClickNavigation(Boolean(user));
  const { pathname } = useLocation();
  if (loading) return <RouteFallback />;
  // Logged-in home: admins go straight to the console (Module 7).
  const authenticatedHome = user?.role === 'admin' ? '/admin' : '/dashboard';
  return (
    // resetKey: leaving a crashed page clears the boundary instead of leaving the app stuck.
    <ErrorBoundary level="route" resetKey={pathname}>
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={user ? <Navigate to={authenticatedHome} replace /> : <Landing />} />
        {/* Public, read-only shared run (token-gated server-side; works without an account). */}
        <Route path="/share/activity/:token" element={<SharedActivityPage />} />
        <Route path="/login" element={user ? <PostLoginRedirect /> : <PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={user ? <PostLoginRedirect /> : <PublicRoute><Register /></PublicRoute>} />
        {/* Member app — MemberRoute bounces admins back to their console. */}
        <Route path="/dashboard" element={<MemberRoute><Dashboard /></MemberRoute>} />

        <Route path="/plans" element={<MemberRoute><Plans /></MemberRoute>} />
        <Route path="/activity-map" element={<MemberRoute><ActivityMap /></MemberRoute>} />
        <Route path="/workouts" element={<MemberRoute><CameraWorkout /></MemberRoute>} />
        <Route path="/profile" element={<MemberRoute><Profile /></MemberRoute>} />
        <Route path="/logs" element={<MemberRoute><Log /></MemberRoute>} />
        <Route path="/meal-tracker" element={<MemberRoute><NutritionTracker /></MemberRoute>} />
        <Route path="/community" element={<MemberRoute><Community /></MemberRoute>} />
        <Route path="/community/messages" element={<MemberRoute><Community /></MemberRoute>} />
        <Route path="/notifications" element={<MemberRoute><Notifications /></MemberRoute>} />
        <Route path="/preferences" element={<MemberRoute><Preferences /></MemberRoute>} />
        <Route path="/help-support" element={<MemberRoute><HelpSupport /></MemberRoute>} />
        <Route path="/onboarding" element={<ProtectedRoute requireOnboarding={false}><Onboarding /></ProtectedRoute>} />

        {/* Module 7 — admin console. API enforcement is requireAdmin; this is the UI gate. */}
        <Route
          path="/admin"
          element={(
            <ProtectedRoute requireOnboarding={false}>
              <AdminRoute>
                <AdminShell />
              </AdminRoute>
            </ProtectedRoute>
          )}
        >
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="monitoring" element={<AdminMonitoring />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="ai-usage" element={<AdminAiUsage />} />
          <Route path="audit" element={<AdminAudit />} />
          <Route path="access" element={<AdminAccess />} />

          {/* Account pages are shared with the member app; the admin route
              renders the same component inside the console shell. */}
          <Route path="profile" element={<Profile embedded />} />
          <Route path="preferences" element={<Preferences embedded />} />
          <Route path="notifications" element={<Notifications embedded />} />
          <Route path="help-support" element={<HelpSupport embedded />} />

          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        <Route path="/check-email" element={<CheckEmail />} />
        {/* Admin "Link QR" codes (e.g. Google Meet) — public, counts a scan then redirects. */}
        <Route path="/go/:code" element={<AccessRedirect />} />
<Route path="/verify-phone" element={<VerifyPhone />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        {/* Preserve bookmarks, email links, query actions and workout navigation state. */}
        <Route path="/dashboard/*" element={<LegacyMemberRedirect />} />
        <Route path="/messenger" element={<LegacyMemberRedirect />} />
        <Route path="/reset-password" element={<ForgotPassword />} />
        <Route path="/forgot-password" element={<Navigate to="/reset-password" replace />} />
        <Route path="/activity" element={<Navigate to="/activity-map" replace />} />
        <Route path="/settings" element={<Navigate to="/preferences" replace />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
    </ErrorBoundary>
  );
}
