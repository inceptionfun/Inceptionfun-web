import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installExtensionErrorGuard} from './utils/extensionGuard';

installExtensionErrorGuard();

createRoot(document.getElementById('root')!).render(<App />);
