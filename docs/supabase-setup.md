# Configuração do Supabase — Study System

## Estado da integração

O aplicativo ainda funciona com o repositório local. Esta etapa adiciona o contrato de banco remoto e a migração SQL, mas **não ativa autenticação nem sincronização automaticamente**. Isso evita bloquear o workspace existente antes de o projeto Supabase estar configurado e de os dados locais terem sido migrados.

## 1. Criar e configurar o projeto

1. Crie um projeto Supabase privado.
2. Em **Authentication → Providers → Email**, mantenha Email habilitado.
3. Em **Authentication → Settings**, desative novos cadastros públicos (Disable signups). Crie manualmente o único usuário autorizado em **Authentication → Users → Add user**.
4. Em **Project Settings → API**, copie a Project URL e a chave pública anon/publishable.
5. Copie `.env.example` para `.env.local` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

Nunca use `service_role` no frontend, em variáveis `VITE_*`, no Git ou em arquivos distribuídos ao navegador.

## 2. Criar a tabela e políticas

Execute `supabase/migrations/20270101000000_create_user_workspace.sql` no SQL Editor do projeto. A migração cria `public.user_data`, ativa RLS e restringe leitura, inserção e atualização ao usuário autenticado cujo ID corresponda a `auth.uid()`.

A função `save_user_workspace` usa controle otimista de revisão. Uma gravação baseada numa revisão antiga falha com conflito em vez de sobrescrever silenciosamente dados mais recentes.

## 3. Migração segura dos dados locais

Antes de ativar o repositório remoto:

1. Faça exportação do Backup completo na tela Configurações.
2. Confirme que o arquivo exportado pode ser validado pelo próprio aplicativo.
3. Entre com a conta criada manualmente no Supabase.
4. Importe o backup local para a conta remota por um fluxo explícito de migração.
5. Compare contagens de matérias, questões, tarefas, simulados, erros e revisões.
6. Mantenha o arquivo exportado até validar a leitura remota em outro navegador/dispositivo.

Não copie dados para o banco por SQL manual nem substitua a persistência local antes de validar a migração.

## 4. Sincronização e conflitos

O workspace atual é um snapshot JSON. A tabela mantém uma revisão monotônica por usuário; a função RPC aceita a revisão esperada e rejeita gravações obsoletas. O aplicativo deverá, ao receber conflito:

- interromper novas gravações remotas baseadas no snapshot antigo;
- buscar a revisão mais recente;
- preservar localmente o snapshot divergente como backup;
- apresentar uma decisão explícita de recuperação/mesclagem, sem política automática de última gravação vencer.

A tabela única é uma etapa inicial compatível com a arquitetura atual, não o modelo relacional definitivo. Imagens em Data URL e crescimento do histórico devem ser tratados antes de migrar para tabelas por entidade e Supabase Storage.

## 5. Validação antes de ativar

- Testar login, logout, restauração de sessão e recuperação de senha.
- Confirmar que um usuário não consegue ler ou gravar o workspace de outro.
- Testar duas sessões com a mesma revisão e confirmar que a segunda gravação recebe conflito.
- Testar importação e exportação de backup.
- Confirmar comportamento offline e recuperação após falha de rede.
- Só então habilitar o repositório remoto como padrão.
