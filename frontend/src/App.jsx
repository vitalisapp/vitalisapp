import { AppProviders } from "./app/providers/index.jsx";
import AppRoutes from "./app/routes/AppRoutes.jsx";
import { ENV_ERROR } from "./app/config/env.js";
import { ErrorBoundary } from "./components/ErrorBoundary.jsx";
import NetworkStatus from "./components/NetworkStatus.jsx";

export default function App() {
  return (
    <ErrorBoundary>
    <div className="w-auto min-h-viewport">
      {/* Deployment misconfiguration is a developer problem: shown in dev only, console-logged
          (env.js) in production so end users never see build/env instructions. */}
      {ENV_ERROR && import.meta.env.DEV ? (
        <p role="alert" style={{ background: '#7C1D1D', color: '#fff', padding: '8px 12px', fontSize: 12, textAlign: 'center' }}>
          {ENV_ERROR}
        </p>
      ) : null}
      <AppProviders>
        <NetworkStatus />
        <AppRoutes />
      </AppProviders>
    </div>
    </ErrorBoundary>
  );
}