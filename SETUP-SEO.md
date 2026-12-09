# Publicación, medición y posicionamiento

> **Cuenta de Google para todo:** `juanluislauretta@gmail.com`.
> Usa un perfil de Chrome (o ventana de incógnito) con **solo** esa cuenta abierta,
> para que nada quede creado en otra cuenta por error.

## 1. Netlify y dominio
1. Netlify → *Add new project* → *Import from Git* → `juan9900/bytuchi`. El `netlify.toml` ya trae la configuración.
2. *Domain management* → agregar `bytuchi.com` como dominio principal y apuntar el DNS (idealmente Netlify DNS).

## 2. Google Analytics 4
1. analytics.google.com → *Administrar* → *Crear cuenta/propiedad* `bytuchi` (zona horaria Caracas, moneda USD).
2. *Flujos de datos* → *Web* → `https://bytuchi.com` → copiar el ID `G-XXXXXXXXXX`.
3. Netlify → *Project configuration* → *Environment variables* → `PUBLIC_GA_ID` = ese ID → volver a desplegar.
4. Cuando llegue el primer evento: *Administrar* → *Eventos* → marcar `generate_lead` como **evento clave** (clic en WhatsApp o correo).

Otros eventos que envía el sitio: `instagram_click`, `video_open`, `faq_open`.

## 3. Google Search Console
1. search.google.com/search-console → *Añadir propiedad* → **Dominio** → `bytuchi.com`.
2. Copiar el registro TXT y crearlo en el DNS (en Netlify DNS: *Add new record* → TXT, nombre `@`).
   - Alternativa sin DNS: propiedad de *prefijo de URL* → método *Etiqueta HTML* → copiar solo el valor de `content` en la variable `PUBLIC_GSC_VERIFICATION` de Netlify y redesplegar.
3. *Sitemaps* → enviar `https://bytuchi.com/sitemap-index.xml`.
4. *Inspección de URLs* → `https://bytuchi.com/` → *Solicitar indexación*.
5. En GA4: *Administrar* → *Vínculos de Search Console* → vincular la propiedad.

## 4. Fuera del sitio (lo que más influye en Google local y en Gemini)
- [ ] **Perfil de Empresa de Google** (business.google.com): nombre `bytuchi`, categoría "Servicio de producción de video", negocio de área de servicio (Maracaibo, sin dirección pública), mismo WhatsApp, enlace a la web, fotos y videos reales.
- [ ] Pedir **reseñas** a clientes reales; que mencionen qué se les hizo.
- [ ] Enlace `https://bytuchi.com` en la bio de Instagram y TikTok. En la bio: "Videos para marcas · Maracaibo".
- [ ] Mismo nombre, ciudad y WhatsApp en todos los perfiles.
- [ ] **Bing Webmaster Tools** → importar desde Search Console (Bing alimenta a ChatGPT y Copilot).
- [ ] Menciones en otras webs: clientes que enlacen o acrediten, directorios y medios locales.

## 5. Pendiente en el contenido
- [ ] Reemplazar los 16 videos de relleno por trabajos reales (con nombre de marca en `src/data/videos.ts`). Después se pueden declarar como `VideoObject`.
- [ ] Confirmar la cifra "+350 videos" del muro.
- [ ] Añadir TikTok/YouTube (si existen) a `sameAs` en `src/layouts/Base.astro`.

## 6. Comprobar tras publicar
- pagespeed.web.dev con `https://bytuchi.com`
- search.google.com/test/rich-results
- `https://bytuchi.com/robots.txt`, `/sitemap-index.xml`, `/llms.txt`
