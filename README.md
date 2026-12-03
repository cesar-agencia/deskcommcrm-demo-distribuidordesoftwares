# [DeskcommCRM][DEMO][DistribuidorDeSoftwares]

Demo navegável do [DeskcommCRM](https://github.com/melgarafael/DeskcommCRM) para experimentar atendimento, vendas e configurações com dados fictícios.

## Dados e fluxos

- O exemplo inicial cobre os últimos 30 dias e inclui 136 contatos, 126 conversas, 81 negócios em 3 funis, 57 tarefas, 61 agendamentos e 6 agentes fictícios. A agenda também traz horários futuros.
- No Inbox, é possível assumir, transferir, responder, anotar, encerrar e reabrir conversas. Contatos, negócios, tarefas e agendamentos compartilham os registros de exemplo.
- Os relatórios calculam indicadores a partir desses registros. Alterações no funil e no atendimento aparecem nos indicadores correspondentes.
- Campanhas, propostas, conexões, automações e configurações usam formulários e ações simuladas. Testes de agentes usam respostas fixas de exemplo.
- As alterações ficam no navegador. Use **Restaurar dados da demo** no menu do perfil para voltar ao exemplo inicial.

## Execução local

Use Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

O build cria um site estático em `dist/`. A configuração da Vercel permite abrir diretamente URLs em `/app/`. A demo usa somente o navegador, com armazenamento local e recursos servidos junto ao site.

## Créditos

O DeskcommCRM original é de Rafael Melgaço e colaboradores, sob a licença MIT. A demo reutiliza os componentes base, o catálogo de navegação, os estilos, os ativos de marca e as fontes do [commit de origem](https://github.com/melgarafael/DeskcommCRM/tree/9de46c2c91c5f1dc3109e0f54b75c113d7484b7a). Os fluxos foram adaptados para dados locais. Consulte [LICENSE](LICENSE) e a [licença das fontes](public/fonts/OFL.txt).
