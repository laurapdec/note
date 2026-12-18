# Note

Treino de ouvido e leitura de partitura: notas, intervalos, acordes, escalas, claves de sol e de fá, e ritmo.

    npm install
    npm run dev      # abre o app
    npm test         # testes
    npm run build    # site estático em dist/
    npm run icone    # refaz os ícones em public/

O conteúdo está em `src/catalogo.ts` (o que se aprende, as dicas e as trilhas) e a montagem das lições, em `src/licao.ts`.
Os sons são sintetizados na hora (`src/som.ts`) e as figuras são desenhadas em SVG (`src/figuras.tsx`), sem arquivos de mídia.

O que muda com cada instrumento (onde a nota aparece, timbre, lugar na garagem) está em `src/instrumentos.ts`.

Os rockstarzinhos são desenhados em `src/astros.tsx`; nomes, preços e como ganhar cada um ficam em `src/visual.ts`.

Sem conta, o progresso fica só no navegador e a banda usa links com o placar do dia.
Com conta, os dois ficam no Supabase, no mesmo projeto do Whistle: rode `supabase/esquema.sql` no SQL Editor uma vez.
O login é comum aos dois apps; todo o resto do Note tem o prefixo `note_`. O endereço e a chave pública estão em `.env`.

As claves, acidentes e a pausa são contornos da fonte Noto Music (SIL Open Font License 1.1).
