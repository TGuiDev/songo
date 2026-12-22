# Songo

Uma viagem pelo som: site de página única em que a rolagem move a câmera por uma terra feita de instrumentos. No final, quem toca é você.

HTML, CSS e JavaScript puros, sem instalação nem build.

## Ver no computador

```bash
python3 -m http.server --directory site
```

Depois abra http://localhost:8000.

## Onde mexer

- `site/index.html`: textos
- `site/estilo.css`: cores, letras e espaçamentos
- `site/arte.js`: desenho das cenas e distância de cada camada
- `site/viagem.js`: movimento da câmera e menu
- `site/tambor.js`: sons e levada do tambor

## Publicação

Cada mudança na `main` publica o site pelo GitHub Pages. Na primeira vez, escolha **GitHub Actions** em Settings > Pages > Source.

As fontes Chango e Familjen Grotesk têm suas licenças em `site/fontes`.
