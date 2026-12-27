# Notas para o Claude

## App "Minhas Finanças" (`financas/`)

- App de arquivo único: `financas/index.html` (PWA, vanilla JS). O usuário fala português e usa no iPhone.
- **Depois de qualquer atualização (sempre):**
  1. Adicione um cenário de teste em `financas/preview.html` e rode localmente com `?autorun` (Playwright); confirme `window.__result.fail === 0`. Isso é só teste local.
  2. Atualize o artefato do app (slug `7c90f732-22da-479b-8aa2-dd247ab35e34`) e mostre o app em tempo real aqui no Claude, mandando o link https://claude.ai/artifact/GP9xmkVQtGtamuERJdTqEK para o usuário abrir e ver a mudança ao vivo.
  3. Não existe mais artefato de pré-visualização separado (foi apagado a pedido do usuário) e não precisa gravar vídeo.
- O teste local carrega o app com `?preview=1`: dados ficam em `financas-preview.*`, sem nuvem e sem service worker; nunca toca nas finanças reais.
- Nunca faça commit de CSVs com dados financeiros pessoais (ex.: `thebox.csv`).
