# Notas para o Claude

## App "Minhas Finanças" (`financas/`)

- App de arquivo único: `financas/index.html` (PWA, vanilla JS). O usuário fala português e usa no iPhone.
- **Pré-visualização no celular (sempre):** depois de implementar qualquer funcionalidade no app:
  1. Adicione um cenário de teste em `financas/preview.html` (array de cenários; use `tap`, `tapText`, `typeInto`, `swipe`, `waitFor`, `step`).
  2. Rode a página com `?autorun` localmente (Playwright) e confirme `window.__result.fail === 0`.
  3. Republique o artefato de pré-visualização (slug `b708c416-a957-4474-ad1a-6e7b7a39c4a1`) com `index.html` = `preview.html` usando `APP_SRC='app.html'` e `app.html` = cópia de `financas/index.html`.
  4. Grave um vídeo do autorun mostrando o celular e envie ao usuário junto do link do artefato.
- A pré-visualização carrega o app com `?preview=1`: dados ficam em `financas-preview.*`, sem nuvem e sem service worker; nunca toca nas finanças reais.
- Nunca faça commit de CSVs com dados financeiros pessoais (ex.: `thebox.csv`).
