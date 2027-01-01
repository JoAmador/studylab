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
- `src/lib/fsrs.ts`: integração com `ts-fsrs`, serialização dos cartões e cálculo dos próximos vencimentos.
- `src/domain/`: regras puras de métricas, calendário e arquivamento de matérias, com testes em `src/domain/__tests__/`.

## Fluxo de estado

1. Cada hook de domínio administra o estado da sua funcionalidade.
2. `useWorkspaceController` compõe os hooks.
3. O controller persiste os dados por meio do contrato `WorkspaceRepository`, cuja composição injeta `LocalStorageWorkspaceRepository` por padrão. `configureWorkspaceRepository()` permite trocar o adaptador antes da inicialização. O serviço centraliza cache, fila, status e recuperação; o adaptador local grava em uma única entrada de `localStorage`.
4. `WorkspaceContext` disponibiliza o estado para os componentes.

A persistência atual é local ao navegador e ao dispositivo. Limpar os dados do navegador ou trocar de dispositivo pode remover/deixar indisponíveis esses dados.

## Identidade e relacionamentos

- Matérias mantêm um UUID estável (`subject.id`); renomear a matéria altera apenas o rótulo, não sua identidade.
- Cada matéria mantém um catálogo de assuntos em `topicRecords`, com UUID próprio. A lista textual `topics` continua como projeção compatível com as telas atuais.
- Questões, tarefas, erros, revisões e resultados passam a armazenar `subjectId` e, quando aplicável, `topicId`. Os campos textuais `subject` e `topic` permanecem temporariamente como rótulos de apresentação e compatibilidade.
- Remover um assunto da lista ativa não apaga seu registro do catálogo, preservando referências históricas.
- O snapshot atual usa `schemaVersion: 3`. Migrações v0 (sem envelope), v1 e v2 normalizam os catálogos e associações por ID, preservam uma cópia do conteúdo anterior (`.backup.v0`, `.backup.v1` ou `.backup.v2`) e só então gravam o novo snapshot. A associação textual só é feita quando o nome da matéria é inequívoco; relações ambíguas permanecem sem vínculo inferido.
- IDs existentes são preservados; novos registros relacionais usam UUIDs puros gerados por `createId()` (sem prefixos). Registros antigos podem conter IDs textuais com prefixos; a migração para Supabase deverá tratá-los explicitamente, sem conversão cega para colunas UUID. Registros manuais no caderno de erros não inventam um `questionId` quando não há questão vinculada. A função `auditWorkspaceIntegrity()` diagnostica IDs duplicados e referências ausentes sem modificar o snapshot. A autenticação e a sincronização remota ainda não fazem parte desta etapa.

## Integridade e persistência

- `WorkspaceRepository` define `load`, `save`, `restore` e `clear` como operações assíncronas.
- `LocalStorageWorkspaceRepository` aceita um objeto `Storage` injetado, permitindo testes determinísticos.
- `auditWorkspaceIntegrity(snapshot)` é uma auditoria somente de leitura. Referências sem correspondência são relatadas, nunca apagadas ou corrigidas por suposição.
- A fila de gravação ordena alterações na aba atual, mas não resolve concorrência entre abas ou dispositivos.

## Simulados

A criação de simulados deve respeitar os filtros selecionados. Se não houver questões correspondentes, a aplicação informa isso em vez de ampliar os filtros silenciosamente. A seleção é aleatória e sem reposição: uma mesma questão não aparece duas vezes na mesma sessão. Quando o banco contém menos questões que a quantidade solicitada, o simulado é criado com todas as questões disponíveis e a interface informa a quantidade real.

A sessão em andamento, o resultado mais recente, o histórico de respostas/revisões e os identificadores de erros já enviados são persistidos. Ao recarregar a aplicação com uma sessão ativa, o workspace volta para a tela de execução do simulado.

## Revisão espaçada e histórico

- Cada questão mantém um cartão FSRS serializado (`fsrsCard`) com estado, estabilidade, dificuldade e próxima data.
- A tela Revisões usa `ts-fsrs` 5.x para calcular o próximo agendamento a partir da avaliação Errei/Difícil/Bom/Fácil e da retenção configurada.
- Cada resposta em revisão ou simulado gera um registro imutável em `reviewHistory`; simulados registram o desempenho, mas não alteram o cartão FSRS.
- Excluir uma matéria é uma operação de arquivamento (`archivedAt`). Questões, tarefas, resultados e histórico são preservados; a matéria deixa de aparecer nas listas ativas.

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
npm run test
npm run build
npm run dev
```

Os testes automatizados usam Vitest e cobrem métricas sem dados, calendário, arquivamento de matérias e agendamento FSRS. Após atualizar as dependências, execute `npm run test`.
