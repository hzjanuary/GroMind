// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import ModeProviders from './ModeProviders.jsx';
import './index.css';
import { ThemeProvider } from './ThemeContext.jsx';
import { DemoProvider } from './DemoContext.jsx';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <DemoProvider>
          <ModeProviders />
        </DemoProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
