import {createRoot} from 'react-dom/client';
import '@fontsource-variable/lora';
import '@fontsource-variable/lora/wght-italic.css';
import '@fontsource-variable/work-sans';
import { LocaleProvider } from './i18n/LocaleProvider';
import App from './App.tsx';
import { initThemeFromStorage } from './utils/theme';
import './index.css';

initThemeFromStorage();

createRoot(document.getElementById('root')!).render(
  <LocaleProvider>
    <App />
  </LocaleProvider>,
);
