// ─── Videos del portafolio ───────────────────────────────────────────────
// Para poner los reales: copia los .mp4 verticales (9:16) a public/videos
// y un .jpg del primer frame a public/posters, luego edita esta lista.

export type Category = 'comida' | 'salud' | 'peluqueria' | 'productos' | 'tiendas';

export interface Reel {
  src: string;
  poster: string;
  category: Category;
  brand: string;
  title: string;
}

export const categories: { id: Category; name: string; blurb: string; tags: string[] }[] = [
  { id: 'comida', name: 'Comida', blurb: 'Que se escuche el crujido. Que se vea el vapor. Que den ganas de pedir ahora.', tags: ['Restaurantes', 'Cafeterías', 'Pastelerías', 'Delivery'] },
  { id: 'salud', name: 'Salud', blurb: 'Confianza en vertical: profesionales cercanos, procesos claros y resultados reales.', tags: ['Clínicas', 'Estética', 'Nutrición', 'Bienestar'] },
  { id: 'peluqueria', name: 'Peluquería', blurb: 'El antes y después que nadie scrollea de largo. Color, corte y transformación.', tags: ['Salones', 'Barberías', 'Color', 'Uñas'] },
  { id: 'productos', name: 'Productos', blurb: 'Texturas, unboxing y detalles que convierten un producto en un deseo.', tags: ['Unboxing', 'Cosmética', 'Packaging', 'E-commerce'] },
  { id: 'tiendas', name: 'Tiendas', blurb: 'Llevo tu local al feed: recorridos, novedades y la vibra de entrar por la puerta.', tags: ['Retail', 'Showrooms', 'Lanzamientos', 'Eventos'] },
];

const counts: Record<Category, number> = { comida: 4, salud: 3, peluqueria: 3, productos: 3, tiendas: 3 };

export const reels: Reel[] = Object.entries(counts).flatMap(([cat, n]) =>
  Array.from({ length: n }, (_, i) => ({
    src: `/videos/${cat}-${i + 1}.mp4`,
    poster: `/posters/${cat}-${i + 1}.jpg`,
    category: cat as Category,
    brand: categories.find((c) => c.id === cat)!.tags[i % 4],
    title: `${categories.find((c) => c.id === cat)!.name} — proyecto ${i + 1}`,
  })),
);

export const byCategory = (c: Category) => reels.filter((r) => r.category === c);
