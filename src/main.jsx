import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { ProgressProvider } from './context/ProgressContext';
import { SpeechProvider } from './context/SpeechContext';
import { registerServiceWorker } from './lib/pwa';
import './index.css';

registerServiceWorker();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <ProgressProvider>
          <SpeechProvider>
            <App />
          </SpeechProvider>
        </ProgressProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
