
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Service Worker Registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(registration => {
      console.log('SW registered: ', registration);

      // Smart Update: Check for updates whenever the user opens the app
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            console.log('App visible, checking for updates...');
            registration.update();
        }
      });

      // Also check periodically (every hour)
      setInterval(() => {
        registration.update();
      }, 60 * 60 * 1000);

    }).catch(registrationError => {
      console.log('SW registration failed: ', registrationError);
    });

    // Refresh page if the service worker updates and takes control
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
    });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
