import { AlertCircle, CheckCircle2, LoaderCircle, RefreshCw } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

export function SaveStatusIndicator() {
  const { saveStatus, retrySave } = useWorkspace();

  const content = {
    idle: { label: 'Aguardando alterações', icon: null, color: 'var(--ink-muted)' },
    saving: { label: 'Salvando…', icon: LoaderCircle, color: 'var(--ink-secondary)' },
    saved: { label: 'Salvo', icon: CheckCircle2, color: 'var(--ink-muted)' },
    error: { label: 'Falha ao salvar', icon: AlertCircle, color: 'var(--danger, #C2413B)' },
  }[saveStatus.state];
  const Icon = content.icon;

  return (
    <div
      className="inline-flex items-center gap-1.5 text-[11px] font-medium"
      style={{ color: content.color }}
      role="status"
      aria-live="polite"
      title={saveStatus.error ?? 'As alterações são armazenadas neste dispositivo.'}
    >
      {Icon && <Icon className={`w-3.5 h-3.5 shrink-0 ${saveStatus.state === 'saving' ? 'animate-spin' : ''}`} />}
      <span>{content.label}</span>
      {saveStatus.state === 'error' && (
        <button
          type="button"
          onClick={() => { void retrySave().catch(() => undefined); }}
          className="ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-1 hover:bg-[var(--bg-hover)]"
          style={{ color: 'var(--ink)' }}
          title="Tentar salvar novamente"
        >
          <RefreshCw className="w-3 h-3" />
          Tentar novamente
        </button>
      )}
    </div>
  );
}
