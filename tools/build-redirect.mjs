// Gera o site do endereço antigo (GitHub Pages, marlonred.github.io): a página inicial vira um
// redirecionamento para o Cloudflare Pages, e os arquivos (currículo, prévias, fonte) continuam lá,
// para links antigos não quebrarem. O GitHub Pages não redireciona no servidor; um meta refresh
// imediato com canonical é o que o Google trata como redirecionamento permanente.
//
// Não gera 404.html de propósito: os outros projetos (marlonred.github.io/epic7-meta/ etc.) ficam
// no mesmo domínio, e uma 404 que redireciona poderia mandar esses caminhos para o lugar errado.
//
// Uso: node tools/build-redirect.mjs <pasta-de-saida> <https://endereco-novo>
// Ex.:  node tools/build-redirect.mjs dist-redirect https://marlonred.pages.dev
import { execFileSync } from 'node:child_process';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const [out, target] = process.argv.slice(2);
if (!out || !/^https:\/\/[\w.-]+\/?$/.test(target ?? '')) {
  console.error('Uso: node tools/build-redirect.mjs <saida> <https://endereco-novo>');
  process.exit(1);
}

// Arquivos do projeto que não são do site
const SKIP = /^(\.github\/|tools\/|CLAUDE\.md$|README\.md$|_headers$)/;

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dest = `${target.replace(/\/+$/, '')}/`;
const url = escapeHtml(dest);

const redirectPage = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Marlon Rodrigues mudou de endereço</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
<script>location.replace(${JSON.stringify(dest).replace(/</g, '\\u003c')} + location.search + location.hash);</script>
</head>
<body>
<p>O portfólio mudou para <a href="${url}">${url}</a>.</p>
</body>
</html>
`;

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter((f) => f && !SKIP.test(f) && f !== 'index.html');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const f of files) {
  await mkdir(dirname(join(out, f)), { recursive: true });
  await cp(f, join(out, f));
}
await writeFile(join(out, 'index.html'), redirectPage);
// Sem Jekyll: o GitHub Pages publica a pasta como está
await writeFile(join(out, '.nojekyll'), '');

console.log(`index.html -> ${dest}; ${files.length} arquivos copiados para "${out}"`);
