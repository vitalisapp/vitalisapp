// The app's notification store: the shared store logic wired to the real API.
// See createNotificationStore.js for the model and rules.
import { apiGet, apiFetch } from '../lib/apiClient.js';
import { createNotificationStore } from './createNotificationStore.js';

export const useNotificationStore = createNotificationStore({
  get: (path) => apiGet(path),
  put: (path) => apiFetch(path, { method: 'PUT' }),
});
