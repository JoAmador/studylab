# Arquitetura de dados — Study System

## Objetivo

Manter a interface e as regras de negócio independentes do mecanismo de persistência. O sistema pode funcionar localmente hoje e receber Supabase no futuro sem que cada tela precise conhecer a API do banco.

## Camadas

- **features/**: telas e componentes de interface. Consomem o workspace/contexto; não devem acessar localStorage, Supabase ou fazer consultas diretamente.
- **hooks/**: coordenação dos casos de uso e estado de interface/domínio.
- **domain/** e **lib/**: regras puras, cálculos, validações e FSRS. Não devem depender de React, navegador ou provedor de dados.
- **data/repositories/**: contratos e adaptadores de persistência.
- **types/**: modelos compartilhados e contratos de dados.

## Persistência atual

`WorkspaceRepository` define as operações assíncronas `load()` e `save(snapshot)`. `LocalStorageWorkspaceRepository` é o adaptador atual.

A inicialização carrega o snapshot antes da montagem do React. Isso mantém a leitura síncrona usada pelos hooks sem expor o localStorage às telas. As gravações são serializadas para evitar que atualizações assíncronas sejam persistidas fora de ordem.

## Versionamento do snapshot

O snapshot local é salvo em um envelope com `schemaVersion` e `data`. A versão atual é **1**. Na primeira leitura de um snapshot legado sem versão, o repositório:

1. valida que o conteúdo é um objeto;
2. cria uma cópia de segurança integral com sufixo `.backup.v0` (sem sobrescrever um backup existente);
3. grava o mesmo conteúdo dentro do envelope v1;
4. entrega os dados ao workspace sem renomear ou regenerar IDs existentes.

Snapshots inválidos ou de versões futuras geram erro e não são sobrescritos. A inicialização também deixou de remover automaticamente chaves legadas, evitando exclusões sem uma migração confirmada. As futuras transformações de modelo devem ser adicionadas como migrações sequenciais e cobertas por fixtures/testes de cada versão.

## Identificadores

Novos registros usam `createId()`, baseado em UUID v4, com prefixos legíveis opcionais. A alteração não modifica os IDs já persistidos, preservando referências entre questões, histórico, erros e simulados.

## Caminho para Supabase

1. Criar um adaptador `SupabaseWorkspaceRepository` que implemente `WorkspaceRepository`.
2. Configurar o cliente Supabase em `src/lib/supabase.ts`, usando apenas URL e chave pública anon no frontend. Nunca incluir service role no navegador.
3. Armazenar o snapshot por usuário (por exemplo, tabela `user_data`, com `user_id` associado a `auth.uid()` e coluna JSONB).
4. Ativar RLS e políticas que permitam a cada usuário ler e alterar somente sua própria linha.
5. Trocar a composição de `workspaceRepository` no módulo `src/data/repositories/workspaceRepository.ts`; as telas e os cálculos de domínio permanecem sem mudanças.
6. Planejar sincronização, conflitos, estados de carregamento/erro e migração dos dados locais antes de habilitar a persistência remota.

## Regras para novas funcionalidades

- Não chamar `localStorage` diretamente em componentes ou hooks de tela.
- Não importar o cliente Supabase em `features/`, `hooks/` ou `domain/`.
- Colocar cálculos e regras testáveis em `domain/` ou `lib/`.
- Definir contratos de entrada/saída tipados para novos repositórios quando os dados forem separados em tabelas.
- Usar IDs estáveis para entidades; não depender de posição em arrays como identidade.
- Preservar datas em ISO 8601 e converter para objetos `Date` somente na camada que precisar calcular ou exibir.
- Tratar imagens como arquivos/Storage no backend futuro, evitando manter Data URLs grandes no JSON do workspace.

## Limite atual

O repositório ainda persiste o workspace como um único snapshot JSON local. A abstração prepara a substituição do adaptador, e o snapshot agora possui versão e migração inicial de dados legados. Ainda não configura autenticação Supabase, tabelas, Storage, sincronização remota nem resolução de conflitos.
