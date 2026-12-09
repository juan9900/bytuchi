// Resumen en texto plano para asistentes de IA, generado desde los datos del sitio.
import type { APIRoute } from 'astro';
import { site, services, faqs, waLink } from '../data/site';
import { categories } from '../data/videos';

export const GET: APIRoute = () => {
  const body = `# ${site.name}

> ${site.personName} (${site.name}) es creadora de contenido en Maracaibo, Venezuela. Graba y edita videos verticales (Reels, TikTok, Shorts) para marcas y negocios. Graba en Maracaibo y edita a distancia.

## Servicios
${services.map((s) => `- ${s.name}: ${s.text}`).join('\n')}

## Rubros
${categories.map((c) => `- ${c.name}: ${c.tags.join(', ')}`).join('\n')}

## Preguntas frecuentes
${faqs.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Contacto
- [Sitio web y portafolio](${site.url}/)
- [WhatsApp ${site.phoneDisplay}](${waLink})
- [Correo: ${site.email}](mailto:${site.email})
- [Instagram ${site.handle}](${site.instagram})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
