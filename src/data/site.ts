// ─── Datos editables del sitio ───────────────────────────────────────────
// Cambia aquí el WhatsApp, Instagram, textos y números.

export const site = {
  name: 'bytuchi',
  handle: '@bytuchi',
  instagram: 'https://www.instagram.com/bytuchi/',
  // Número en formato internacional, sin + ni espacios (ej: 56912345678)
  whatsapp: '56900000000',
  whatsappMessage: 'Hola! Vi tu portafolio y quiero grabar videos para mi marca',
  email: 'hola@bytuchi.com',
  city: 'Santiago, Chile',
  title: 'bytuchi — Videos verticales para marcas',
  description:
    'Creadora de contenido vertical: reels y TikToks para restaurantes, salud, peluquerías, productos y tiendas. Grabación, edición y estrategia.',
};

export const waLink = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.whatsappMessage)}`;

export const manifesto =
  'No grabo videos. Grabo los tres segundos que deciden si te quedas, si te antojas, si vuelves.';

export const stats = [
  { value: 350, prefix: '+', suffix: '', label: 'videos grabados' },
  { value: 60, prefix: '+', suffix: '', label: 'marcas confiaron' },
  { value: 12, prefix: '+', suffix: 'M', label: 'vistas generadas' },
  { value: 5, prefix: '', suffix: '', label: 'rubros dominados' },
];

export const process = [
  { n: '01', title: 'Idea', text: 'Conozco tu marca, tu público y lo que te hace distinto. Ahí nace el ángulo.' },
  { n: '02', title: 'Guion', text: 'Hook en los primeros 3 segundos, ritmo y cierre. Nada queda al azar.' },
  { n: '03', title: 'Grabación', text: 'Voy a tu local, cocina o tienda. Luz, texturas y detalles que dan ganas.' },
  { n: '04', title: 'Edición', text: 'Cortes al ritmo, subtítulos, sonido en tendencia y color que se siente.' },
  { n: '05', title: 'Publicación', text: 'Listo para Reels, TikTok y Shorts. Formato nativo, vertical, sin bordes.' },
];

export const services = ['Reels', 'TikTok', 'Shorts', 'UGC', 'Grabación', 'Edición', 'Guiones', 'Fotografía', 'Estrategia'];

// Placeholders: reemplaza por las marcas reales con las que trabajó
export const brands = ['Marca 01', 'Café 02', 'Clínica 03', 'Salón 04', 'Tienda 05', 'Resto 06', 'Studio 07', 'Market 08'];
