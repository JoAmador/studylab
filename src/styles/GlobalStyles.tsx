
/**
 * ============================================================================
 * DESIGN TOKENS — ESTÉTICA STUDYLAB (EDITORIAL CLARO + DARK STONE)
 * ============================================================================
 * Foco em tipografia limpa, alto contraste preto/branco, bordas finas,
 * tags pastel por matéria e espaçamento generoso.
 */
export const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

    :root {
      --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;

      --bg-app: #FFFFFF;
      --bg-sidebar: #FAFAFA;
      --bg-subtle: #F4F4F5;
      --bg-hover: #EFEFF1;
      --bg-card: #FFFFFF;
      --border: #E8E8EA;
      --border-strong: #D4D4D8;

      --ink: #0A0A0B;
      --ink-secondary: #52525B;
      --ink-muted: #8B8B93;

      --accent: #0A0A0B;
      --accent-ink: #FFFFFF;

      --danger-bg: #FDF2F2;
      --danger-ink: #B91C1C;
      --danger-border: #FECACA;

      --ok-bg: #ECFDF5;
      --ok-ink: #047857;
    }

    [data-theme="paper"] {
      --bg-app: #F9F6F0;
      --bg-sidebar: #F2EDE4;
      --bg-subtle: #EFE9DD;
      --bg-hover: #E7E0D2;
      --bg-card: #FFFDF9;
      --border: #E4DDD0;
      --border-strong: #D2C8B6;

      --ink: #1C1917;
      --ink-secondary: #57534E;
      --ink-muted: #78716C;

      --accent: #292524;
      --accent-ink: #FAF8F5;

      --danger-bg: #FBF1EE;
      --danger-ink: #9A3412;
      --danger-border: #F2D2C7;

      --ok-bg: #EEF4EE;
      --ok-ink: #2E5A36;
    }

    [data-theme="dark"] {
      --bg-app: #0F0F11;
      --bg-sidebar: #141417;
      --bg-subtle: #1D1D22;
      --bg-hover: #27272D;
      --bg-card: #18181C;
      --border: #26262C;
      --border-strong: #3A3A44;

      --ink: #F4F4F5;
      --ink-secondary: #A1A1AA;
      --ink-muted: #71717A;

      --accent: #F4F4F5;
      --accent-ink: #0A0A0B;

      --danger-bg: rgba(239, 68, 68, 0.14);
      --danger-ink: #FCA5A5;
      --danger-border: rgba(239, 68, 68, 0.28);

      --ok-bg: rgba(16, 185, 129, 0.14);
      --ok-ink: #6EE7B7;
    }

    [data-theme="midnight"] {
      --bg-app: #0B1120;
      --bg-sidebar: #0F172A;
      --bg-subtle: #172136;
      --bg-hover: #1E2B45;
      --bg-card: #131D31;
      --border: #1E293B;
      --border-strong: #334155;

      --ink: #F1F5F9;
      --ink-secondary: #94A3B8;
      --ink-muted: #64748B;

      --accent: #38BDF8;
      --accent-ink: #082F49;

      --danger-bg: rgba(244, 63, 94, 0.14);
      --danger-ink: #FDA4AF;
      --danger-border: rgba(244, 63, 94, 0.30);

      --ok-bg: rgba(16, 185, 129, 0.14);
      --ok-ink: #6EE7B7;
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      background-color: var(--bg-app);
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
    }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .font-mono-code { font-family: var(--font-mono); }

    /* Controles consistentes em todos os modais */
    .modal-surface input:not([type="checkbox"]):not([type="radio"]),
    .modal-surface select,
    .modal-surface textarea,
    .modal-control {
      width: 100%;
      min-width: 0;
      min-height: 42px;
      border: 1px solid var(--border);
      border-radius: 11px;
      color: var(--ink);
      background-color: transparent;
      font: inherit;
      font-size: 13px;
      line-height: 1.4;
      outline: none;
      box-sizing: border-box;
    }
    .modal-surface input:not([type="checkbox"]):not([type="radio"]),
    .modal-surface select,
    .modal-control { padding: 9px 12px; }
    .modal-surface textarea { min-height: 88px; padding: 10px 12px; resize: vertical; }
    .modal-surface input:focus,
    .modal-surface select:focus,
    .modal-surface textarea:focus,
    .modal-control:focus-visible {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent);
    }
    .modal-surface label { min-width: 0; }


    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(120,120,128,0.22); border-radius: 999px; }
  `}</style>
);
