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

// Pasos del proceso: la primera oración se destaca en blanco, el resto en gris.
export const process = [
  { title: 'Idea', text: 'Antes de grabar, escucho. Conozco tu marca, tu público y lo que te hace distinto, y de ahí sale el ángulo que nadie más está contando.' },
  { title: 'Guion', text: 'Cada segundo tiene un trabajo. Escribo el hook de los primeros tres segundos, el ritmo de cada corte y un cierre que invita a actuar.' },
  { title: 'Grabación', text: 'Voy a donde pasa la magia. Tu local, tu cocina o tu tienda: busco la luz, las texturas y los detalles que hacen decir «lo quiero».' },
  { title: 'Edición', text: 'Aquí nace el ritmo. Cortes al compás de la música, subtítulos que se leen sin sonido, audio en tendencia y un color que se siente tuyo.' },
  { title: 'Publicación', text: 'Listo para el feed. Piezas nativas para Reels, TikTok y Shorts: verticales, sin bordes negros y pensadas para que nadie haga scroll.' },
];
