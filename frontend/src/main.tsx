import './shared/i18n';
import { MotionConfig } from 'motion/react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';

const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
createRoot(root).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
