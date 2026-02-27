import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { Toaster } from 'react-hot-toast';
import { store } from '@/components/Store/store';
import { Provider } from 'react-redux';
import { ToastContainer } from './components/Toast/ShowToast.tsx';
import { SocketProvider } from './components/Store/webSocket.tsx';
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Toaster position="top-center" reverseOrder={false} />
    <Provider store={store}>
      <SocketProvider>
        <App />
      </SocketProvider>
    </Provider>
    <ToastContainer />
  </StrictMode>,
);
