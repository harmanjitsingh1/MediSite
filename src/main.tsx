import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import './index.css';

// Register PWA service worker
if ('serviceWorker' in navigator) {
  // If we are in development mode, explicitly unregister any existing service workers
  // to avoid caching issues that lead to "SyntaxError: expected expression, got '<'"
  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      for (const registration of registrations) {
        registration.unregister();
      }
    });
  } else {
    // We use this standard logic rather than importing virtual module directly
    // to avoid build issues if vite doesn't resolve it properly during dev
    window.addEventListener('load', () => {
      import('virtual:pwa-register').then(({ registerSW }) => {
        registerSW({ immediate: true });
      }).catch(console.error);
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <TooltipProvider>
        <App />
        <Toaster position="top-center" richColors />
      </TooltipProvider>
    </BrowserRouter>
  </StrictMode>,
);
