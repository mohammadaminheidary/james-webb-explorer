import { initComponents } from './components.js';
import { initGallery } from './gallery.js';
import { initNavigation } from './navigation.js';
import { initPageLoader } from './page-loader.js';
import { initScrollMotion } from './scroll-motion.js';
import { initScrollReveal } from './scroll-reveal.js';
import { initSpaceWarp } from './space-warp.js';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const introFinished = initPageLoader(motion);

initNavigation();
initScrollMotion(motion, introFinished);
initScrollReveal(motion);
initComponents(motion);
initGallery(motion);
initSpaceWarp(motion);
