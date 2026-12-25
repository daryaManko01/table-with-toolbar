import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

import App from './components/app/App.jsx'
import {NotificationProvider} from "./context/NotificationContext.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <NotificationProvider>
          <App />
      </NotificationProvider>
  </StrictMode>,
)
