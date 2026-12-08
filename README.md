# Portfólio de Marlon Rodrigues

Site pessoal com os projetos, as competências e o contato. HTML, CSS e JavaScript, sem framework nem etapa de build.

- `index.html`: o conteúdo
- `styles.css`: o visual (tema claro e escuro)
- `script.js`: tema, menu, carregamento e as animações de rolagem
- `previa-*.webp`: prévias dos projetos (1200 × 750)
- `_headers`: cabeçalhos e cache no Cloudflare Pages

Para ver no computador, sirva a pasta (por exemplo, `python -m http.server`) e abra `http://localhost:8000`.

## Publicar

Hoje o site sai pelo GitHub Pages, em `marlonred.github.io`, a cada push no `main`.

### Cloudflare Pages

Para publicar também no Cloudflare, como o Prismana BR, ligue o projeto uma vez:

1. Em dash.cloudflare.com, abra **Workers & Pages → Create → Pages → Connect to Git** e escolha `marlonred/marlonred.github.io`.
2. Nome do projeto: `marlonred` (o endereço fica `marlonred.pages.dev`). Framework preset: **None**. Build command: vazio. Output directory: `/`.
3. **Save and Deploy**.

Depois disso, cada push no `main` publica no Cloudflare, e cada pull request ganha um endereço de prévia.
