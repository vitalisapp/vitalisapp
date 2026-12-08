import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '../../context/ThemeContext.jsx';
import { AuthProvider } from '../../hooks/useAuth.jsx';
import { SeasonalAppearanceProvider } from '../../features/seasonal/SeasonalAppearanceProvider.jsx';
import { NotificationProvider } from '../../context/NotificationSystem.jsx';
import { NotificationStreamProvider } from '../../context/NotificationStream.jsx';
import { NotificationSync } from '../../context/NotificationSync.jsx';
import { queryClient } from '../../lib/queryClient.js';

export function AppProviders({ children = undefined }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <SeasonalAppearanceProvider>
            <NotificationProvider>
              <NotificationStreamProvider>
                <NotificationSync />
                {children}
              </NotificationStreamProvider>
            </NotificationProvider>
          </SeasonalAppearanceProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default AppProviders;
