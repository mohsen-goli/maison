import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root')!;
const hasQueryString = window.location.search.length > 0;
const isPrerenderedNotFound =
  rootEl.querySelector('[data-not-found-page="true"]') !== null;

if (rootEl.hasChildNodes() && !hasQueryString && !isPrerenderedNotFound) {
  hydrateRoot(rootEl, <App />);
} else {
  createRoot(rootEl).render(<App />);
}
