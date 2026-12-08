// Artwork is loaded on demand (its own small chunk, fetched only when a season is actually active) and
// guarded: if it ever fails to load or render, the decoration simply disappears and the original
// VITALIS branding remains. A decorative failure can never take the page down.
import { Component, lazy, Suspense } from 'react';

const LogoAccessory = lazy(() => import('./art.jsx').then((m) => ({ default: m.LogoAccessory })));
const SceneArt = lazy(() => import('./art.jsx').then((m) => ({ default: m.SceneArt })));

class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { /* decorative only: swallow */ }
  render() { return this.state.failed ? null : this.props.children; }
}

const Safe = ({ children }) => (
  <Guard><Suspense fallback={null}>{children}</Suspense></Guard>
);

export const LazyLogoAccessory = ({ id }) => <Safe><LogoAccessory id={id} /></Safe>;
export const LazySceneArt = ({ id }) => <Safe><SceneArt id={id} /></Safe>;
