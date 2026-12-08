// Genera videos verticales placeholder (540x960, 6s) + posters con ffmpeg.
// Reemplázalos por los reales en public/videos y public/posters.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const FONT = '/System/Library/Fonts/Supplemental/Arial Black.ttf';
const cats = {
  comida: [['#ff6a00', '#3b0a00'], ['#ffb347', '#5a1e00'], ['#e63946', '#1d0306'], ['#f4a261', '#2a1200']],
  salud: [['#2ec4b6', '#002b27'], ['#9be7c4', '#06291b'], ['#48cae4', '#001d29']],
  peluqueria: [['#c77dff', '#1a0030'], ['#ff8fab', '#2b0010'], ['#b5838d', '#1b0d10']],
  productos: [['#f1fa8c', '#1f2100'], ['#e0e0e0', '#111111'], ['#ffd166', '#2a1d00']],
  tiendas: [['#4361ee', '#04082a'], ['#ff4d6d', '#2a0009'], ['#80ed99', '#022a0c']],
};
mkdirSync('public/videos', { recursive: true });
mkdirSync('public/posters', { recursive: true });

for (const [cat, list] of Object.entries(cats)) {
  list.forEach(([c0, c1], i) => {
    const name = `${cat}-${i + 1}`;
    const label = cat.toUpperCase();
    const vf = [
      `drawtext=fontfile='${FONT}':text='${label}':fontcolor=white@0.92:fontsize=64:x=(w-text_w)/2:y=h*0.72+sin(t*1.4)*14`,
      `drawtext=fontfile='${FONT}':text='0${i + 1}  ·  PLACEHOLDER':fontcolor=white@0.6:fontsize=20:x=(w-text_w)/2:y=h*0.72+90`,
      `noise=alls=14:allf=t`,
      `format=yuv420p`,
    ].join(',');
    const src = `gradients=s=540x960:d=6:r=30:c0=${c0.replace('#', '0x')}:c1=${c1.replace('#', '0x')}:c2=0x000000:nb_colors=3:speed=0.03:type=radial`;
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', src, '-vf', vf,
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-movflags', '+faststart', '-an', `public/videos/${name}.mp4`]);
    execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', '1', '-i', `public/videos/${name}.mp4`,
      '-frames:v', '1', '-q:v', '5', `public/posters/${name}.jpg`]);
    console.log('✓', name);
  });
}
