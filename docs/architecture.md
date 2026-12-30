# Arquitetura do StudyLab

## Visão geral

O StudyLab é uma aplicação React + TypeScript + Vite. Atualmente, os dados de trabalho são mantidos no navegador por meio de `localStorage`; ainda não há autenticação real nem sincronização com um backend.

## Organização atual

- `src/features/`: telas organizadas por domínio funcional (matérias, questões, simulados, erros, planejamento, estatísticas e configurações).
- `src/components/layout/`: estrutura compartilhada da aplicação, navegação, notificações e busca de comandos.
- `src/components/modals/`: formulários e diálogos de criação/edição.
- `src/hooks/`: estado e regras de cada domínio.
- `src/context/`: composição dos hooks e exposição do workspace às telas.
- `src/data/`: dados iniciais e constantes.
- `src/types/`: contratos TypeScript compartilhados.
- `src/utils/`: utilitários sem responsabilidade de interface.

## Fluxo de estado

1. Cada hook de domínio administra o estado da sua funcionalidade.
2. `useWorkspaceController` compõe os hooks.
3. O controller persiste os dados relevantes em uma única entrada de `localStorage`.
4. `WorkspaceContext` disponibiliza o estado para os componentes.

A persistência atual é local ao navegador e ao dispositivo. Limpar os dados do navegador ou trocar de dispositivo pode remover/deixar indisponíveis esses dados.

## Simulados

A criação de simulados deve respeitar os filtros selecionados. Se não houver questões correspondentes, a aplicação informa isso em vez de ampliar os filtros silenciosamente. A seleção é aleatória e sem reposição: uma mesma questão não aparece duas vezes na mesma sessão. Quando o banco contém menos questões que a quantidade solicitada, o simulado é criado com todas as questões disponíveis e a interface informa a quantidade real.

A sessão em andamento, o resultado mais recente e os identificadores de erros já enviados são persistidos. Ao recarregar a aplicação com uma sessão ativa, o workspace volta para a tela de execução do simulado.

## Diretrizes para evoluções

- Manter regras de negócio fora dos componentes visuais sempre que isso reduzir duplicação e facilitar validação.
- Não introduzir dependências grandes sem uma necessidade concreta.
- Preservar o funcionamento offline/local enquanto não houver migração deliberada para backend.
- Antes de integrar Supabase, definir modelo de dados, migrações e políticas RLS; não armazenar chaves privilegiadas no cliente.
- Adicionar testes automatizados para regras puras e fluxos críticos antes de ampliar a complexidade do domínio.

## Verificação local

Após clonar o repositório:

```bash
npm install
npm run lint
npm run build
npm run dev
```

O projeto ainda não possui um script de testes automatizados configurado. `lint` e `build` são as verificações disponíveis no `package.json`.
