export const MAIN_NAV = [
  { key: 'dashboard',   label: 'Dashboard',  icon: 'grid_view',       path: '/dashboard',              group: 'overview' },

  { key: 'fitness-profile', label: 'Fitness Profile', icon: 'person',   path: '/profile',      group: 'fitness' },
  { key: 'nutrition',   label: 'Nutrition',  icon: 'restaurant',      path: '/meal-tracker', group: 'fitness' },
  // Plans sits with Training (plan programs drive workouts) — kept reachable per master plan.
  { key: 'plans',       label: 'Workout Plans', icon: 'assignment',   path: '/plans',        group: 'fitness' },
  { key: 'training',    label: 'Training',   icon: 'fitness_center',  path: '/workouts',     group: 'fitness' },
  { key: 'activity',    label: 'Outdoor Activities', icon: 'directions_run', path: '/activity-map', group: 'fitness' },
  { key: 'progress',    label: 'Progress & Analytics', icon: 'bar_chart', path: '/logs',      group: 'fitness' },
  // Community hub: Feed + Messages (/community/messages) on one page.
  { key: 'community',   label: 'Community',  icon: 'groups',          path: '/community',    group: 'social' },
];

// Sidebar section headings, in display order. Items keep MAIN_NAV order.
export const NAV_GROUPS = [
  { key: 'overview', label: 'Overview' },
  { key: 'fitness',  label: 'Fitness' },
  { key: 'social',   label: 'Social' },
];

// Desktop nav — single source. Sidebar.jsx consumes NAV_ITEMS.
const toNavEntry = ({ key, label, icon, path, group }) => ({ key, icon, label, name: label, path, group });
export const NAV_ITEMS = MAIN_NAV.map(toNavEntry);

export const getSettingsItems = (navigate, basePath = '') => [
  { icon: 'person',        label: 'Profile',        accent: true, action: () => navigate(`${basePath}/profile`) },
  { icon: 'settings',      label: 'Settings',                     action: () => navigate(`${basePath}/preferences`) },
  { icon: 'notifications', label: 'Notifications',               action: () => navigate(`${basePath}/notifications`) },
  { icon: 'help',  label: 'Help & Support',              action: () => navigate(`${basePath}/help-support`) },
];

// Persistent sidebar footer entry — "Profile and Settings" area.
export const SIDEBAR_BOTTOM_NAV = [
  { key: 'profile', label: 'Profile & Settings', icon: 'person', path: '/profile' },
];

export const ACTIVE_NAV_KEY = 'vitalis:activeNav';

// Mobile bottom bar — exactly what the phones show (desktop-only items such
// as Fitness Profile are intentionally not repeated here).
// Main 4 (always visible): Dashboard, Progress & Analytics, Training, Workout Plans.
// Plus (+) sheet: Nutrition, Outdoor Activities, Community (Feed + Messages).
export const MOBILE_MAIN_NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: 'grid_view',     path: '/dashboard' },
  { key: 'progress',   label: 'Progress & Analytics', shortLabel: 'Analytics',   icon: 'history',       path: '/logs' },
  { key: 'workout',   label: 'Training', shortLabel: 'Training',   icon: 'exercise',      path: '/workouts' },
  { key: 'plans',     label: 'Workout Plans', shortLabel: 'Plans',     icon: 'book',          path: '/plans' },
];

export const MOBILE_MORE_NAV = [
  { key: 'mealtracker', label: 'Nutrition', shortLabel: 'Nutrition', icon: 'restaurant',      path: '/meal-tracker' },
  { key: 'jogging',     label: 'Outdoor Activities', shortLabel: 'Activities',     icon: 'directions_run',  path: '/activity-map' },
  { key: 'community',   label: 'Community', shortLabel: 'Community',    icon: 'groups',          path: '/community' },
];
