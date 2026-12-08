// Versión estática (prefers-reduced-motion): videos bajo demanda y lightbox sin animación.
import { initVideos } from './videoManager';
import { initLightbox } from './lightbox';

document.body.classList.remove('is-loading');
initVideos();
initLightbox();
