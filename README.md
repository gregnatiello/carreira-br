# Carreira BR

Jogo de simulação de carreira de futebol. Crie seu craque, escolha uma posição e um objetivo, avalie propostas de clubes e tome decisões que podem mudar o rumo da carreira.

**Jogue online:** [gregnatiello.github.io/carreira-br](https://gregnatiello.github.io/carreira-br/)

## Recursos

- Interface adaptada para celular e desktop.
- Escolha de posição, objetivo, estado, pé dominante e número da camisa.
- Propostas e transferências entre clubes brasileiros e internacionais.
- Decisões com sorteio de resultado e efeitos sobre a carreira.
- Carreira com 20 temporadas, decisões e janelas de propostas até os 36 anos.
- Estatísticas e características específicas por posição.
- Histórico, nota final e resumo compartilhável da carreira.
- Nota final criteriosa: considera desempenho, longevidade, títulos, Seleção e experiência europeia; a nota máxima exige uma trajetória de elite.
- Escudos carregados de `public/escudos`, com alternativa visual quando um arquivo não está disponível.
- Carreira e histórico salvos localmente no navegador; não é necessário criar uma conta.

## Tecnologias

- React
- TypeScript
- Vite
- Vitest

## Executar localmente

Requisitos: Node.js 20 ou superior e npm.

```bash
npm ci
npm run dev
```

O Vite informa no terminal o endereço local para abrir no navegador.

## Testes e build

```bash
npm test
npm run build
```

O build de produção é gerado na pasta `dist/`.

## Escudos

Adicione arquivos `.png` ou `.svg` dentro de `public/escudos`. O componente procura primeiro na pasta do país e também tenta nomes alternativos e arquivos na raiz de `escudos`.

Exemplo:

```text
public/
└── escudos/
    ├── brazil/
    │   └── São_Paulo.svg
    └── spain/
        └── Barcelona.svg
```

Os nomes de países e as alternativas de nomes de clubes são configurados em [`src/components/Crest.tsx`](src/components/Crest.tsx).

## Publicação

O projeto está configurado para GitHub Pages com o caminho-base `/carreira-br/`. Commits enviados para a branch `main` iniciam automaticamente o workflow em [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que compila o projeto e publica o conteúdo de `dist/`.

Para publicar manualmente, abra a aba **Actions** do repositório, selecione **Deploy to GitHub Pages** e execute **Run workflow**.
