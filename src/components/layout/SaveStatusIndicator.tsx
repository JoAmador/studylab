import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react';
import { useWorkspace } from '../../context/workspace';

/**
 * O salvamento automático acontece em segundo plano.
 * Só mostramos o indicador durante a gravação ou quando há uma falha;
 * o estado "Salvo" não fica ocupando espaço permanentemente.
 */
export function SaveStatusIndicator() {
  const { saveStatus, retrySave } = useWorkspace();

  if (saveStatus.state === 'idle' || saveStatus.state === 'saved') return null;

  if (saveStatus.state === 'saving') {
    return (
      <div
        className="flex justify-end mb-2"
        role="status"
        aria-live="polite"
      >
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
          <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
          Salvando alterações…
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex justify-end mb-2"
      role="alert"
      aria-live="assertive"
      title={saveStatus.error ?? 'Não foi possível gravar as alterações neste dispositivo.'}
    >
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--danger, #C2413B)' }}>
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        Falha ao salvar
      </span>
      <button
        type="button"
        onClick={() => { void retrySave().catch(() => undefined); }}
        className="ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] hover:bg-[var(--bg-hover)]"
        style={{ color: 'var(--ink)' }}
        title="Tentar salvar novamente"
      >
        <RefreshCw className="w-3 h-3" />
        Tentar novamente
      </button>
    </div>
  );
}
