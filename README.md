# Whistle

Aprenda a reconhecer os pássaros do Brasil pelo canto. Projeto de hobby, sem fins comerciais.

    npm install
    npm run dev        # abre o app
    npm test           # testes
    npm run build      # site estático em dist/
    npm run catalogo   # refaz src/catalogo.json e public/midia (precisa de ffmpeg)

O progresso fica só no navegador. Esta cópia não está ligada a nenhum servidor: não há contas, e o ranking
usa links com o placar do dia. Para ligar contas, crie um projeto próprio no Supabase, rode `supabase/esquema.sql`
nele e ponha `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY` em `.env.production`.

Para revisar os áudios, abra o app com `#revisar` no fim do endereço.

Cantos e fotos vêm do iNaturalist, sob licenças Creative Commons. Várias proíbem uso comercial (NC),
então o app não pode ser vendido nem ter anúncios com este catálogo. Os créditos ficam em `src/catalogo.json`.
