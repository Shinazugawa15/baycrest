import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const isDevMobileFrame = new URLSearchParams(window.location.search).has('devMobileFrame');

function DevMobilePreview() {
  return (
    <main className="dev-mobile-preview-shell" aria-label="Baycrest mobile layout preview">
      <iframe
        className="dev-mobile-preview-frame"
        title="Baycrest mobile layout preview"
        src="/?devMobileFrame=1"
      />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  import.meta.env.DEV && !isDevMobileFrame ? <DevMobilePreview /> : <App />
);
