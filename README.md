# Portfólio de Marlon Rodrigues

Site pessoal com os projetos, as competências e o contato. HTML, CSS e JavaScript, sem framework nem etapa de build.

- `index.html`: o conteúdo
- `styles.css`: o visual (tema claro e escuro)
- `script.js`: tema, menu, carregamento e as animações de rolagem
- `previa-*.webp`: prévias dos projetos (1200 × 750)
- `_headers`: cabeçalhos e cache no Cloudflare Pages

Para ver no computador, sirva a pasta (por exemplo, `python -m http.server`) e abra `http://localhost:8000`.

## Publicar

O site mora no Cloudflare Pages, em `marlonred.pages.dev`. O Cloudflare publica sozinho a cada push no `main`, e cada pull request ganha um endereço de prévia. Configuração do projeto no Cloudflare: framework **None**, sem build command, output directory `/`.

O endereço antigo, `marlonred.github.io`, continua no GitHub Pages só para redirecionar: o workflow `.github/workflows/deploy.yml` roda `tools/build-redirect.mjs`, que troca a página inicial por um redirecionamento para o Cloudflare (levando junto `?busca` e `#âncora`) e mantém os arquivos, como o currículo e as prévias, para links antigos não quebrarem. Para isso, em **Settings → Pages**, o **Source** precisa estar em **GitHub Actions**.

Os outros projetos (`marlonred.github.io/epic7-meta/` e os demais) são publicados pelos próprios repositórios e não mudam.
