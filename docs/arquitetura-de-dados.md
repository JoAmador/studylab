# Arquitetura de dados — Study System

## Objetivo

Manter a interface e as regras de negócio independentes do mecanismo de persistência. O aplicativo continua local por padrão até a configuração e validação explícita do Supabase.

## Camadas

- **features/**: telas e componentes. Consomem workspace/contexto; não acessam localStorage, Supabase ou consultas diretamente.
- **hooks/**: coordenação dos casos de uso e estado de interface/domínio.
- **domain/** e **lib/**: regras puras, cálculos, validações e FSRS.
- **data/repositories/**: contratos e adaptadores de persistência.
- **types/**: modelos compartilhados e contratos de dados.

## Persistência local atual

`WorkspaceRepository` define operações assíncronas `load()`, `save(snapshot)`, `restore(snapshot)` e `clear()`. `LocalStorageWorkspaceRepository` é o adaptador ativo. A inicialização carrega o snapshot antes da montagem do React e as gravações são serializadas para evitar conclusão fora de ordem dentro da aba.

O status de persistência é publicado para a interface (salvando/erro) e permite nova tentativa. Isso não representa sincronização entre abas ou dispositivos.

## Versionamento e migrações

O snapshot usa envelope `schemaVersion` e `data`. A versão atual é **2**. A migração v0 (snapshot legado sem envelope) e v1 cria/normaliza catálogos de assuntos e associa referências de matérias/assuntos por ID sempre que o vínculo textual é inequívoco. Antes da migração, o repositório preserva cópia integral com sufixo `.backup.v0` ou `.backup.v1`. IDs já existentes não são regenerados.

Relações ambíguas ou sem matéria correspondente preservam seus rótulos originais; não são associadas arbitrariamente. Campos textuais `subject` e `topic` continuam como rótulos de apresentação e compatibilidade. Os modelos também carregam `subjectId` e `topicId` quando a associação está disponível.

Backups completos passam por validação de estrutura e tipos antes de qualquer restauração. A restauração cria uma cópia de segurança do estado anterior. Snapshots inválidos ou de versões futuras não são sobrescritos.

## Identificadores

Novos registros usam `createId()`, baseado em UUID v4. IDs antigos são preservados. Alguns registros históricos podem ter IDs textuais com prefixos; não devem ser convertidos cegamente para colunas UUID durante migração relacional.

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
