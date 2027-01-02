# StudyLab

App de estudos (React + TypeScript + Vite + Tailwind). Dados salvos no navegador (localStorage).

```bash
npm install
npm run dev
npm run build
```

## Pastas (`src/`)

| Pasta | O que vai aqui |
| --- | --- |
| `features/<tela>/` | uma pasta por tela |
| `components/layout/` | estrutura comum (menu, aviso, busca) |
| `components/modals/` | janelas de cadastro |
| `hooks/` | estado e regras de cada assunto |
| `context/` | junta os hooks e entrega às telas (`useWorkspace()`) |
| `data/` | constantes e dados de exemplo |
| `types/` | tipos TypeScript |
| `utils/` | funções puras (datas, formatação, armazenamento) |
| `styles/` | temas e estilos globais |

**Tela nova:** crie o componente em `features/`, adicione o id em `ScreenId`, o item de menu em `hooks/useUi.ts` e a condição em `components/layout/AppShell.tsx`.

**Campo novo salvo no navegador:** inicialize com `readSaved(...)` no hook e inclua no objeto gravado em `context/useWorkspaceController.ts`.


## Arquitetura e fluxo de dados

Consulte [docs/architecture.md](docs/architecture.md) para entender a organização dos domínios, a persistência local, o funcionamento dos simulados e as diretrizes para evoluções futuras.

## Supabase (preparação)

A migração SQL e o roteiro de configuração estão em [`supabase/migrations/`](supabase/migrations/) e [`docs/supabase-setup.md`](docs/supabase-setup.md). O modo remoto ainda não está ativado: o aplicativo continua usando armazenamento local até configurar o projeto, autenticação, migração dos dados e validação de conflitos.
