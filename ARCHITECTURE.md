# Arquitetura

React e TypeScript no Vite. A navegação por hash mantém a subpasta do GitHub Pages. Fontes Barlow empacotadas pelo Vite.

- src/tipos.ts centraliza validação com Zod e tipos inferidos.
- src/servicos/local.ts guarda a lista, detecta alterações prévias em outra aba e trata exportação, importação e recorte local do retrato.
- src/telas/Biblioteca.tsx coordena os painéis, exemplos e o diálogo Ficha.
- A cópia JSON v1 guarda uma ficha e recebe novo identificador na importação.

O armazenamento local é provisório. Na migração para Supabase, separar personagem permanente, vínculo com a mesa e estado por partida. Migrar apenas fichas selecionadas pelo dono, após autenticação e testes de isolamento.
A criação guiada usa o catálogo src/dados/criacao.ts e salva os passos totais de cada dado no campo opcional formacao. Fichas antigas continuam legíveis.
src/regras/jogo.ts concentra rolagens e ganhos por nível. Campos opcionais dados, gastos, repertorio e notas permitem evoluir fichas de versões anteriores. A formação registra a criação original.
