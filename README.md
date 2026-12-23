# Blue Lock RPG • 0.3.0

Biblioteca local de jogadores em português. Use **Ver exemplos** para copiar um dos três personagens ou crie um jogador em seis etapas, com uma sétima para a escolha opcional de habilidade geral. A foto é opcional. Abra uma ficha para ajustar Estamina e Disparadas.

Os dados ficam neste navegador e neste endereço. Antes de trocar de dispositivo, limpar o navegador ou mudar de endereço, use **Exportar JSON** em cada ficha. **Importar JSON** abre uma cópia para revisão. Fotos estão incluídas nos arquivos exportados.

## Desenvolvimento

Com Node 24 e npm, execute `npm ci`, `npm run build` e `npm run preview`. Acesse o caminho `/Blue-Lock-RPG-Dnv/` na URL indicada. Para editar com atualização automática, use `npm run dev`.

O fluxo de publicação previsto valida desenvolvimento e main. Somente main publica em Pages, com GitHub Actions selecionado em Settings → Pages. Nunca envie fichas reais ou segredos para o repositório público.
Na ficha use Jogar, Habilidades, Evolução e Notas. Para testar cálculos com Node 24, execute `node tests/jogo.mjs`.
