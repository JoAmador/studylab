# Auditoria da arquitetura de dados — Study System

**Branch:** `improvements`  
**Atualização:** 01/01/2027  
**Escopo:** integridade dos relacionamentos, identificadores, versionamento de snapshots e arquitetura de persistência.

## Resultado

As etapas 1 e 2 da preparação foram implementadas no código. A aplicação continua usando armazenamento local por padrão. A autenticação Supabase, migração para nuvem e sincronização entre dispositivos permanecem fora deste escopo.

## 1. Identificadores e relacionamentos

### Implementado

- Novos registros usam a função central `createId()`, baseada em UUID v4 quando disponível.
- IDs existentes não são regenerados.
- A migração do snapshot normaliza `topicRecords` e associa `subjectId`/`topicId` em questões, tarefas, erros, revisões e resultados de simulados.
- A migração reconhece snapshots v0, v1 e v2 e os atualiza para v3.
- Cópias exatas dos snapshots anteriores são mantidas antes da migração.
- A associação por nome só é feita quando o nome da matéria é único. Matérias homônimas não são vinculadas por suposição.
- Um `subjectId` já presente é respeitado; a migração não substitui uma referência explícita por outra inferida pelo nome.

### Diagnóstico

Foi adicionado `auditWorkspaceIntegrity(snapshot)`, que identifica:
- IDs duplicados nas coleções auditadas;
- referências a matérias inexistentes;
- referências a assuntos inexistentes ou que não pertencem à matéria vinculada;
- referências a assuntos sem `subjectId`.

A auditoria é executada na inicialização e atualizada após gravação/restauração. Os resultados ficam disponíveis por `getWorkspaceIntegrityIssues()`. O diagnóstico é somente de leitura; não remove nem altera registros, preservando a possibilidade de recuperar referências históricas. A função e sua execução automática têm testes unitários.

### Limites restantes

- Os campos de rótulo `subject` e `topic` continuam nos modelos para compatibilidade com as telas e históricos.
- Relações legadas ambíguas permanecem sem ID até revisão explícita; não são corrigidas automaticamente.
- A auditoria está disponível como função de domínio/repositório, mas ainda não existe uma tela de relatório de integridade.

## 2. Arquitetura de persistência

### Implementado

- O contrato assíncrono `WorkspaceRepository` permanece como fronteira de persistência.
- A fachada `workspaceRepository` delega ao adaptador ativo e mantém a interface consumidora estável.
- `configureWorkspaceRepository(repository)` permite injetar um adaptador antes de `initializeStorage()`.
- `LocalStorageWorkspaceRepository` aceita uma implementação `Storage` injetada, facilitando testes sem depender do navegador.
- Cache, fila de gravação, status, repetição, backup e restauração permanecem centralizados em `utils/storage.ts`.
- A limpeza remove as cópias de migração conhecidas até a versão 2, além dos backups de restauração.

### Limites restantes

- O adaptador local continua sendo o único adaptador conectado ao bootstrap.
- A fila serializa gravações apenas dentro da aba atual; não existe bloqueio/coordenação multiaba.
- Não foi implementado adaptador Supabase, autenticação, sincronização, resolução de conflitos nem migração local-remota.

## 3. Proteção dos dados

- JSON inválido e snapshots de versões futuras não são sobrescritos durante a leitura.
- Migrações preservam cópias do conteúdo original antes de gravar o formato novo.
- Restaurações preservam o snapshot atual antes de substituí-lo.
- A validação de backup impede a restauração de arquivos incompletos ou com tipos incompatíveis.
- Falhas de gravação são propagadas pelo serviço e registradas no estado de persistência para permitir nova tentativa.

## 4. Testes adicionados nesta etapa

- Migração v2 para v3 preservando IDs de matéria e assunto.
- Não associação arbitrária quando nomes de matérias são ambíguos.
- Diagnóstico de IDs duplicados e referências ausentes.
- Injeção de adaptador de persistência.
- Injeção de implementação `Storage`.
- Limpeza de cópias de migração v0, v1 e v2.

## 5. Próxima etapa

Com a auditoria e a fronteira de persistência concluídas, a próxima implementação pode avançar para:
1. Supabase Auth real e remoção da autenticação local simulada;
2. adaptador Supabase usando a fachada de repositório;
3. migração explícita do backup local para a nuvem;
4. sincronização com controle de revisão e recuperação de conflitos;
5. testes de integração com RLS e sessões reais.

## Limite desta atualização

As alterações foram feitas na branch `improvements`. A migration SQL ainda não foi executada no projeto Supabase do usuário. Testes, build e lint precisam ser executados no ambiente local do projeto antes de considerar a validação final concluída.
