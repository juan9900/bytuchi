// ─── Datos editables del sitio ───────────────────────────────────────────
// Cambia aquí el WhatsApp, Instagram, textos y números.

export const site = {
  name: 'bytuchi',
  handle: '@bytuchi',
  instagram: 'https://www.instagram.com/bytuchi/',
  // Número en formato internacional, sin + ni espacios (ej: 56912345678)
  whatsapp: '584140000000',
  whatsappMessage: 'Hola! Vi tu portafolio y quiero grabar videos para mi marca',
  email: 'hola@bytuchi.com',
  city: 'Maracaibo, Venezuela',
  title: 'bytuchi — Videos verticales para marcas',
  description:
    'Creadora de contenido vertical: reels y TikToks para restaurantes, salud, peluquerías, productos y tiendas. Grabación, edición y estrategia.',
};

export const waLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}`;

export const manifesto =
  'No grabo videos. Grabo los tres segundos que deciden si te quedas, si te antojas, si vuelves.';

// Frase de cifras: texto, números que cuentan y cápsulas con video.
// Ajusta las cifras reales aquí.
export type StatPart =
  | { t: 'text'; v: string }
  | { t: 'num'; v: number }
  | { t: 'clip'; src: string; poster: string };

export const statement: StatPart[] = [
  { t: 'text', v: 'Más de' },
  { t: 'num', v: 350 },
  { t: 'text', v: 'videos' },
  { t: 'clip', src: '/videos/comida-1.mp4', poster: '/posters/comida-1.jpg' },
  { t: 'text', v: 'para' },
  { t: 'num', v: 60 },
  { t: 'text', v: 'marcas' },
  { t: 'clip', src: '/videos/peluqueria-2.mp4', poster: '/posters/peluqueria-2.jpg' },
  { t: 'text', v: 'que ya suman' },
  { t: 'num', v: 12 },
  { t: 'text', v: 'millones' },
  { t: 'clip', src: '/videos/tiendas-1.mp4', poster: '/posters/tiendas-1.jpg' },
  { t: 'text', v: 'de vistas.' },
];

export const process = [
  { n: '01', title: 'Idea', text: 'Conozco tu marca, tu público y lo que te hace distinto. Ahí nace el ángulo.' },
  { n: '02', title: 'Guion', text: 'Hook en los primeros 3 segundos, ritmo y cierre. Nada queda al azar.' },
  { n: '03', title: 'Grabación', text: 'Voy a tu local, cocina o tienda. Luz, texturas y detalles que dan ganas.' },
  { n: '04', title: 'Edición', text: 'Cortes al ritmo, subtítulos, sonido en tendencia y color que se siente.' },
  { n: '05', title: 'Publicación', text: 'Listo para Reels, TikTok y Shorts. Formato nativo, vertical, sin bordes.' },
];
