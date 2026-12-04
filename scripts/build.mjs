import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

async function build() {
  await fs.mkdir(DIST, { recursive: true });
  await fs.rm(path.join(DIST, 'src'), { recursive: true, force: true });
  await fs.mkdir(path.join(DIST, 'assets'), { recursive: true });

  await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'app.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    splitting: true,
    outdir: path.join(DIST, 'src')
  });

  await esbuild.build({
    entryPoints: [path.join(ROOT, 'styles.css')],
    bundle: true,
    minify: true,
    external: ['*.woff2'],
    outfile: path.join(DIST, 'styles.css')
  });

  const indexHtml = await fs.readFile(path.join(ROOT, 'index.html'), 'utf8');
  await fs.writeFile(path.join(DIST, 'index.html'), indexHtml, 'utf8');
  await fs.writeFile(path.join(DIST, 'careeros-standalone.html'), indexHtml, 'utf8');

  const swJs = await fs.readFile(path.join(ROOT, 'sw.js'), 'utf8');
  await fs.writeFile(path.join(DIST, 'sw.js'), swJs, 'utf8');

  const svgSrc = path.join(ROOT, 'assets', 'hero-student.svg');
  await fs.copyFile(svgSrc, path.join(DIST, 'assets', 'hero-student.svg'));

  await fs.cp(path.join(ROOT, 'assets', 'fonts'), path.join(DIST, 'assets', 'fonts'), { recursive: true });
}

build().catch(function (err) {
  console.error(err);
  process.exit(1);
});
