# Arquitetura de dados — Study System

## Objetivo

Manter a interface e as regras de negócio independentes do mecanismo de persistência. O aplicativo continua local por padrão até a configuração e validação explícita de um adaptador remoto.

## Camadas

- **features/**: telas e componentes. Consomem workspace/contexto; não acessam localStorage, Supabase ou consultas diretamente.
- **hooks/**: coordenação dos casos de uso e estado de interface/domínio.
- **domain/** e **lib/**: regras puras, cálculos, validações e FSRS.
- **data/repositories/**: contratos, composição e adaptadores de persistência.
- **types/**: modelos compartilhados e contratos de dados.

## Persistência e composição

`WorkspaceRepository` define as operações assíncronas `load()`, `save(snapshot)`, `restore(snapshot)` e `clear()`. `LocalStorageWorkspaceRepository` é o adaptador ativo por padrão.

O módulo exporta uma fachada estável `workspaceRepository` e permite injetar outro adaptador com `configureWorkspaceRepository(repository)`. A configuração deve acontecer no bootstrap, antes de `initializeStorage()`. Assim, o serviço de persistência e os hooks não precisam conhecer Supabase ou outro provedor.

O adaptador local recebe uma implementação de `Storage` injetável para testes e usa `globalThis.localStorage` no navegador. O serviço `utils/storage.ts` centraliza cache, fila de gravação, status, retry, backup e restauração. As gravações são ordenadas dentro da aba; isso não constitui coordenação entre abas ou dispositivos.

## Versionamento e migrações

O snapshot usa envelope `schemaVersion` e `data`. A versão atual é **3**.

- **v0:** snapshot legado sem envelope.
- **v1 e v2:** migração das referências de matérias/assuntos e normalização dos registros de assunto.
- **v3:** versão atual, com as relações estáveis normalizadas na leitura dos snapshots anteriores.

Antes de migrar, o repositório preserva uma cópia integral com sufixo `.backup.v0`, `.backup.v1` ou `.backup.v2`. IDs já existentes são preservados. IDs ausentes em matérias/assuntos legados são criados uma única vez durante a migração e persistidos junto ao snapshot novo.

A associação por rótulo só acontece quando o nome da matéria é inequívoco. Quando existem matérias homônimas, a migração não escolhe uma delas arbitrariamente: preserva os rótulos e deixa a relação sem ID para auditoria. Se um registro já contém `subjectId`, a migração respeita esse identificador e não o substitui por uma associação textual diferente.

Os campos textuais `subject` e `topic` continuam como rótulos de apresentação e compatibilidade. Os modelos carregam também `subjectId` e `topicId` quando a associação está disponível.

## Integridade

`auditWorkspaceIntegrity(snapshot)` executa um diagnóstico somente de leitura para identificar IDs duplicados e referências de matéria/assunto ausentes ou inconsistentes em questões, tarefas, erros, revisões e simulados. O diagnóstico não corrige nem exclui registros automaticamente, porque referências históricas podem exigir decisão explícita.

Backups completos passam por validação de estrutura e tipos antes de qualquer restauração. A restauração cria uma cópia de segurança do estado anterior. Snapshots inválidos ou de versões futuras não são sobrescritos.

## Identificadores

Novos registros usam `createId()`, baseado em UUID v4 quando a API criptográfica do ambiente está disponível. IDs antigos nunca são regenerados automaticamente; registros históricos com IDs textuais devem ser preservados durante futuras migrações relacionais.

## Supabase — base preparada, ativação pendente

Foi adicionada a migração `supabase/migrations/20270101000000_create_user_workspace.sql`, que cria:

- tabela `public.user_data`, uma linha por usuário autenticado, com payload JSONB, versão de esquema, revisão e data de atualização;
- RLS forçada e políticas para leitura/inserção/atualização apenas quando `auth.uid() = user_id`;
- função `save_user_workspace` com compare-and-swap por revisão, que rejeita uma gravação baseada em snapshot obsoleto.

A tabela e a função são infraestrutura SQL; ainda não há cliente Supabase no frontend nem autenticação remota ativa. O aplicativo permanece no adaptador local. Siga [supabase-setup.md](supabase-setup.md) para configuração segura, criação manual do único usuário e plano de migração.

A ativação remota depende de URL/chave pública configuradas no ambiente, SDK e fluxo de autenticação, migração explícita do backup local e testes de integração. Não colocar chave `service_role` no cliente.

## Sincronização e conflitos

A revisão no banco fornece controle otimista de concorrência, mas não resolve mesclagem automática. A futura camada de sincronização deverá:
1. carregar payload e revisão atuais;
2. gravar com a revisão esperada;
3. em conflito, interromper gravações do snapshot obsoleto e buscar a versão remota;
4. preservar a versão local divergente como backup;
5. oferecer recuperação/mesclagem explícita, sem “última gravação vence”.

O snapshot único é uma etapa inicial compatível com o workspace atual. Crescimento de histórico e imagens Data URL deverão ser considerados antes de separar domínios em tabelas e arquivos em Supabase Storage.

## Regras para novas funcionalidades

- Não chamar `localStorage` diretamente em componentes ou hooks de tela.
- Não importar cliente Supabase em `features/`, `hooks/` ou `domain/`.
- Colocar cálculos e regras testáveis em `domain/` ou `lib/`.
- Usar IDs estáveis para entidades; não depender de posição em arrays.
- Preservar datas em ISO 8601.
- Não ativar persistência remota sem migração, RLS e testes de recuperação/conflito.
