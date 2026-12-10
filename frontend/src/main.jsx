import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import buildDemoService from './lib/demoService';
import createApiService from './lib/apiService';
import './index.css';

const baseUrl = import.meta.env?.VITE_API_BASE_URL || '';
const service = baseUrl ? createApiService(baseUrl) : buildDemoService();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App service={service} isDemo={service.isDemo} />
  </StrictMode>,
);
