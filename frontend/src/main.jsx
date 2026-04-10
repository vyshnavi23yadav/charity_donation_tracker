import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { CharityProvider } from './context/CharityContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CharityProvider>
        <App />
      </CharityProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
