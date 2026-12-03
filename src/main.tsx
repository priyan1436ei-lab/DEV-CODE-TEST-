import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
<<<<<<< HEAD
  if (import.meta.env.PROD) {
    registerSW({
      immediate: true,
      onOfflineReady() {
        console.info('DevMind Studio Service Worker active: Cache API ready for offline use.');
      },
    });
  } else {
    void navigator.serviceWorker.getRegistrations().then((regs) => {
      for (const reg of regs) {
        void reg.unregister();
      }
    });
  }
=======
  registerSW({
    immediate: true,
    onOfflineReady() {
      console.info('DevMind Studio Service Worker active: Cache API ready for offline use.');
    },
  });
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
