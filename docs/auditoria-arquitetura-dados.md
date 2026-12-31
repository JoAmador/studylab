# Auditoria da arquitetura de dados — Study System

**Branch analisada:** `improvements`  
**Data:** 31/12/2026  
**Escopo:** persistência, modelos de domínio, identidade/autenticação e preparação para sincronização remota.

## Resumo executivo

A separação inicial entre interface e persistência é um bom ponto de partida: as telas usam o workspace, a persistência está concentrada em `WorkspaceRepository` e o bootstrap carrega os dados antes de montar o React.

Entretanto, o projeto ainda **não está pronto para conectar ao Supabase com segurança**. A abstração atual troca o mecanismo de armazenamento, mas ainda não resolve identidade do usuário, integridade relacional, sincronização concorrente, versionamento dos dados ou recuperação de falhas.

## O que já está bem encaminhado

- `WorkspaceRepository` define operações assíncronas `load`, `save` e `clear`.
- `LocalStorageWorkspaceRepository` concentra o acesso ao armazenamento local.
- `initializeStorage()` carrega o snapshot antes da montagem do React.
- `saveWorkspace()` serializa gravações locais para evitar que gravações assíncronas terminem fora de ordem.
- Há testes unitários para leitura, gravação, limpeza e snapshots inválidos.
- A documentação já alerta para RLS, chave pública no frontend, IDs estáveis e tratamento futuro de conflitos.

## Achados que precisam ser tratados

### 1. Autenticação ainda é apenas local — prioridade crítica

O estado `isAuthenticated` é carregado e salvo dentro do snapshot. O fluxo atual de `handleLogin` apenas altera esse booleano para `true`; não valida credenciais nem cria uma sessão remota. A tela também oferece uma aba de cadastro.

**Risco:** conectar esse fluxo diretamente a dados remotos poderia dar a impressão de que existe proteção de conta quando ainda não existe autenticação real. A autorização nunca deve depender de um booleano salvo no navegador.

**Direção:** implementar Supabase Auth de verdade; desativar cadastro público conforme o escopo pessoal; obter o usuário da sessão autenticada; proteger tabelas com RLS usando `auth.uid()`. Não persistir tokens ou a verdade da autenticação dentro do workspace.

### 2. Relações usam nomes em vez de IDs — prioridade alta

`Subject` possui `id`, mas `Question`, `PlanTask`, `ReviewHistory`, `ErrorNote` e resultados de simulados guardam matéria e tópico principalmente como texto (`subject` e `topic`).

**Risco:** renomear uma matéria ou tópico pode deixar registros históricos e questões com referências antigas; nomes iguais também não são uma chave confiável para relacionamentos no banco.

**Direção:** planejar uma migração gradual para `subjectId` e `topicId`, preservando os rótulos históricos quando forem necessários para relatórios. Antes da migração, mapear todos os pontos de criação, edição, filtro, importação e exibição.

### 3. IDs gerados com relógio — prioridade alta

Há entidades criadas com IDs derivados de `Date.now()` em hooks de matérias/questões, planejamento, erros e simulados.

**Risco:** duas criações no mesmo milissegundo podem colidir; IDs derivados do relógio também não são uma estratégia adequada de identidade distribuída entre dispositivos.

**Direção:** centralizar a geração de IDs usando UUIDs, manter os IDs atuais durante a migração e testar compatibilidade com dados já salvos. Não regenerar IDs existentes.

### 4. Snapshot JSON único — prioridade alta antes da sincronização

Todo o workspace é serializado em um único registro local. A fila de gravação ordena operações dentro desta aba, mas não coordena múltiplas abas, dispositivos ou sessões simultâneas.

**Risco:** uma gravação baseada em snapshot antigo pode sobrescrever alterações mais recentes de outro dispositivo. O tamanho do registro também cresce com histórico, simulados e imagens.

**Direção:** não habilitar sincronização multi-dispositivo com estratégia de “última gravação vence” sem controle de versão/conflito. Definir se o backend inicial manterá snapshot JSON versionado ou se os domínios serão separados em tabelas. Para o modelo relacional, adotar operações por entidade e políticas de atualização atômica.

### 5. Falhas de gravação não chegam à interface — prioridade média

A fila captura erros e os envia apenas ao console. A aplicação pode continuar sendo usada mesmo que o navegador não consiga persistir por quota, privacidade ou indisponibilidade.

**Risco:** o usuário pode acreditar que os dados foram salvos quando não foram.

**Direção:** expor estado de persistência (salvando, salvo, erro), permitir nova tentativa e não esconder falhas. Para Supabase, distinguir falha local de falha de rede e de conflito.

### 6. Snapshot sem versão de esquema — prioridade média

O snapshot é um objeto genérico `Record<string, unknown>`, sem `schemaVersion` explícito nem validação central do formato completo.

**Risco:** mudanças futuras nos modelos podem quebrar dados antigos silenciosamente ou preencher valores padrão sem uma migração rastreável.

**Direção:** introduzir versão de esquema, validação na fronteira de leitura e funções de migração sequenciais. Manter testes com snapshots de versões anteriores.

### 7. Limpeza de chaves legadas — revisar antes de mudanças na migração

O bootstrap remove chaves antigas depois de carregar a chave atual. Não há, no fluxo atual analisado, migração explícita desses valores legados para o snapshot atual.

**Risco:** instalações que ainda tenham dados apenas em uma chave antiga podem perdê-los durante a inicialização.

**Direção:** confirmar se as chaves legadas ainda são usadas por alguma versão publicada. Se forem, migrar e validar os dados antes de removê-las; se não forem, documentar a decisão e manter testes para evitar regressão.

## Ordem recomendada de implementação

1. Centralizar geração de IDs UUID sem alterar IDs existentes.
2. Criar versionamento e validação do snapshot, com migrações testadas.
3. Corrigir o fluxo de persistência para informar falhas ao usuário.
4. Planejar e executar a migração gradual de referências textuais para IDs.
5. Implementar Supabase Auth real e desativar cadastro público.
6. Definir o modelo de persistência remota e RLS.
7. Implementar sincronização, resolução de conflitos e migração dos dados locais.
8. Só então habilitar uso concorrente em PC e tablet.

## Limites desta auditoria

Esta é uma análise estática dos arquivos da branch. Não houve alteração do código nesta etapa nem teste de integração com Supabase. O build, os 13 testes e o `npm audit` foram validados localmente pelo usuário antes desta auditoria, mas não foram executados novamente durante a inspeção.
