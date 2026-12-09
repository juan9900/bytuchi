// ─── Datos editables del sitio ───────────────────────────────────────────
// Cambia aquí el WhatsApp, Instagram, textos y números.

export const site = {
  name: 'bytuchi',
  personName: 'Cynthia González',
  url: 'https://bytuchi.com',
  handle: '@bytuchi',
  instagram: 'https://www.instagram.com/bytuchi/',
  // Número en formato internacional, sin + ni espacios
  whatsapp: '584246257045',
  phoneDisplay: '+58 424 625 7045',
  whatsappMessage: 'Hola! Vi tu portafolio y quiero grabar videos para mi marca',
  email: 'cynthiaagonzalez8@gmail.com',
  city: 'Maracaibo, Venezuela',
  title: 'Grabación y edición de videos en Maracaibo | bytuchi',
  description:
    'Cynthia González (bytuchi), creadora de contenido en Maracaibo: grabo y edito reels y TikToks para marcas. Edición también a distancia. Escríbeme por WhatsApp.',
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

// Servicios y preguntas frecuentes: se muestran en la página y alimentan los
// datos para buscadores (JSON-LD) y para las IAs (llms.txt). Editar solo aquí.
export const services = [
  { name: 'Grabación de video', text: 'Grabo en tu local, cocina o tienda en Maracaibo, en formato vertical y cuidando la luz, las texturas y los detalles.' },
  { name: 'Edición de video', text: 'Cortes al ritmo, subtítulos que se leen sin sonido, audio en tendencia y color. También a distancia: me envías tu material desde donde estés.' },
  { name: 'Ideas y guion', text: 'Parto de tu marca y tu público para escribir el gancho de los primeros tres segundos, el ritmo y el cierre de cada video.' },
  { name: 'Reels, TikTok y Shorts', text: 'Piezas listas para publicar, pensadas para restaurantes, salud, peluquerías, productos y tiendas.' },
];

export const faqs = [
  { q: '¿Quién es bytuchi?', a: 'bytuchi es Cynthia González, creadora de contenido en Maracaibo, Venezuela. Graba y edita videos verticales para marcas y negocios.' },
  { q: '¿Dónde grabas?', a: 'Grabo en Maracaibo: voy a tu local, cocina, consultorio, salón o tienda.' },
  { q: '¿Puedes editar videos que grabé yo?', a: 'Sí. Edito a distancia: me envías el material desde donde estés y te devuelvo el video listo para publicar.' },
  { q: '¿Para qué redes son los videos?', a: 'Para Instagram Reels, TikTok y YouTube Shorts. Todo se produce en vertical 9:16.' },
  { q: '¿Con qué tipo de negocios trabajas?', a: 'Restaurantes y cafeterías, clínicas y profesionales de la salud, peluquerías y barberías, marcas de productos y tiendas.' },
  { q: '¿Cuánto cuesta?', a: 'Depende de la cantidad de videos y de si incluye grabación o solo edición. Escríbeme por WhatsApp y te preparo una cotización.' },
];
