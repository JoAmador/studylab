import { useRef, useState, type ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { Palette, Check, ShieldCheck, Trash2, LogOut, Download, Upload, FileJson } from 'lucide-react';
import { THEME_OPTIONS } from '../../data/constants';
import { useWorkspace } from '../../context/workspace';
import { ActionModal } from '../../components/modals/ActionModal';
import { createWorkspaceBackup } from '../../utils/storage';
import { validateWorkspaceBackup } from '../../data/repositories/workspaceSnapshot';

export function SettingsScreen() {
  const { userInitials, notify, profileName, setProfileName, profileEmail, setProfileEmail, profileGoal, setProfileGoal, theme, setTheme, fsrsRetention, setFsrsRetention, defaultMockDuration, setDefaultMockDuration, setDefaultMockFocus, defaultMockFocus, setEnableSounds, enableSounds, handleResetLocalData, handleRestoreBackup, handleLogout } = useWorkspace();
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetConfirmation, setResetConfirmation] = useState('');
  const [resetInProgress, setResetInProgress] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<unknown | null>(null);
  const [backupFileName, setBackupFileName] = useState('');
  const [backupError, setBackupError] = useState<string | null>(null);
  const [backupInProgress, setBackupInProgress] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const exportBackup = () => {
    try {
      const backup = createWorkspaceBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `study-system-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Backup completo exportado.');
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Não foi possível exportar o backup.');
    }
  };

  const readBackupFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBackupError(null);
    if (file.size > 10 * 1024 * 1024) {
      setBackupError('O arquivo excede o limite de 10 MB.');
      return;
    }
    try {
      const parsed: unknown = JSON.parse(await file.text());
      validateWorkspaceBackup(parsed);
      setPendingBackup(parsed);
      setBackupFileName(file.name);
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'O arquivo não é um backup válido do Study System.');
    }
  };

  const confirmBackupRestore = async () => {
    if (pendingBackup === null || backupInProgress) return;
    setBackupInProgress(true);
    setBackupError(null);
    try {
      await handleRestoreBackup(pendingBackup);
      setPendingBackup(null);
      setBackupFileName('');
    } catch (error) {
      setBackupError(error instanceof Error ? error.message : 'Não foi possível restaurar o backup.');
    } finally {
      setBackupInProgress(false);
    }
  };

  const closeResetModal = () => {
    if (resetInProgress) return;
    setResetStep(0);
    setResetConfirmation('');
    setResetError(null);
  };

  const confirmReset = async () => {
    if (resetStep === 1) {
      setResetStep(2);
      return;
    }
    if (resetConfirmation !== 'APAGAR' || resetInProgress) return;

    setResetInProgress(true);
    setResetError(null);
    try {
      await handleResetLocalData();
      setResetStep(0);
      setResetConfirmation('');
    } catch (error) {
      setResetError(error instanceof Error ? error.message : 'Não foi possível apagar os dados. Tente novamente.');
    } finally {
      setResetInProgress(false);
    }
  };

  return (
    <>
    <motion.div
                key="settings"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="max-w-7xl mx-auto space-y-6"
              >
                <div>
                  <h1 className="text-[28px] font-bold tracking-tight">Configurações</h1>
                  <p className="text-[13px]" style={{ color: 'var(--ink-muted)' }}>
                    Personalize sua conta, aparência do workspace e preferências de estudo FSRS.
                  </p>
                </div>

                {/* Card: Perfil */}
                <div
                  className="rounded-2xl border p-6 space-y-5"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-[16px] font-bold"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      {userInitials}
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold">Perfil</h2>
                      <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                        Suas informações são salvas automaticamente enquanto você edita.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-semibold">Nome</label>
                      <input
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                        style={{ borderColor: 'var(--border)' }}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-semibold">E-mail</label>
                      <input
                        type="email"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                        style={{ borderColor: 'var(--border)' }}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-semibold">Objetivo / Curso</label>
                      <input
                        value={profileGoal}
                        onChange={(e) => setProfileGoal(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border text-[13px] outline-none bg-transparent"
                        style={{ borderColor: 'var(--border)' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card: Aparência e Tema (4 Temas) */}
                <div
                  className="rounded-2xl border p-6 space-y-4"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2.5">
                    <Palette className="w-4 h-4" style={{ color: 'var(--ink-secondary)' }} />
                    <div>
                      <h2 className="text-[15px] font-bold">Aparência e tema</h2>
                      <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                        Escolha entre 2 temas claros e 2 temas escuros. A escolha fica salva automaticamente.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {THEME_OPTIONS.map((t) => {
                      const active = theme === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => {
                            setTheme(t.id);
                            notify(`Tema ${t.name} aplicado`);
                          }}
                          className="rounded-2xl border p-3 text-left transition-all cursor-pointer space-y-3"
                          style={{
                            backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg-card)',
                            borderColor: active ? 'var(--ink)' : 'var(--border)',
                            boxShadow: active ? '0 0 0 1px var(--ink)' : 'none',
                          }}
                        >
                          {/* Mini preview visual */}
                          <div
                            className="h-20 rounded-xl border overflow-hidden flex"
                            style={{ backgroundColor: t.bg, borderColor: t.border }}
                          >
                            <div
                              className="w-1/4 h-full border-r p-1.5 space-y-1"
                              style={{ backgroundColor: t.sidebar, borderColor: t.border }}
                            >
                              <div className="h-1.5 w-full rounded-full opacity-60" style={{ backgroundColor: t.accent }} />
                              <div className="h-1.5 w-3/4 rounded-full opacity-25" style={{ backgroundColor: t.accent }} />
                              <div className="h-1.5 w-2/3 rounded-full opacity-25" style={{ backgroundColor: t.accent }} />
                            </div>
                            <div className="flex-1 p-2 space-y-1.5">
                              <div
                                className="h-5 rounded-lg border flex items-center px-1.5"
                                style={{ backgroundColor: t.card, borderColor: t.border }}
                              >
                                <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: t.accent }} />
                              </div>
                              <div className="grid grid-cols-2 gap-1">
                                <div className="h-7 rounded-md border" style={{ backgroundColor: t.card, borderColor: t.border }} />
                                <div className="h-7 rounded-md border" style={{ backgroundColor: t.card, borderColor: t.border }} />
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[13px] font-semibold flex items-center gap-1.5">
                                {t.name}
                              </div>
                              <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                                {t.mode} · {t.desc}
                              </div>
                            </div>
                            {active && (
                              <span
                                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                              >
                                <Check className="w-3 h-3" strokeWidth={3} />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Card: Preferências de Estudo e FSRS */}
                <div
                  className="rounded-2xl border p-6 space-y-5"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div>
                    <h2 className="text-[15px] font-bold">Preferências de estudo e FSRS</h2>
                    <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                      Ajuste o algoritmo de repetição espaçada e o comportamento padrão dos simulados.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Retenção alvo slider */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-semibold">Retenção alvo do FSRS</span>
                        <span className="font-mono-code font-bold tabular-nums">{fsrsRetention}%</span>
                      </div>
                      <input
                        type="range"
                        min={80}
                        max={97}
                        value={fsrsRetention}
                        onChange={(e) => setFsrsRetention(Number(e.target.value))}
                        className="w-full cursor-pointer accent-current"
                      />
                      <div className="flex justify-between text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        <span>80% (menos revisões)</span>
                        <span>90% (recomendado)</span>
                        <span>97% (máxima retenção)</span>
                      </div>
                    </div>

                    {/* Duração padrão de simulado */}
                    <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
                      <div>
                        <div className="text-[13px] font-semibold">Duração padrão de simulado</div>
                        <div className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                          Tempo sugerido ao criar um novo simulado personalizado.
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={5}
                          max={360}
                          value={defaultMockDuration}
                          onChange={(e) => setDefaultMockDuration(Number(e.target.value))}
                          className="w-20 px-3 py-1.5 rounded-xl border font-mono-code text-[13px] bg-transparent text-center"
                          style={{ borderColor: 'var(--border)' }}
                        />
                        <span className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>min</span>
                      </div>
                    </div>

                    {/* Toggle Modo Foco padrão */}
                    <div className="pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
                      <div>
                        <div className="text-[13px] font-semibold">Iniciar simulados em Modo Foco</div>
                        <div className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                          Recolhe automaticamente o menu lateral ao iniciar uma prova.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDefaultMockFocus((v) => !v)}
                        className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
                        style={{
                          backgroundColor: defaultMockFocus ? 'var(--accent)' : 'var(--border-strong)',
                          justifyContent: defaultMockFocus ? 'flex-end' : 'flex-start',
                        }}
                      >
                        <span
                          className="w-5 h-5 rounded-full shadow-sm"
                          style={{ backgroundColor: defaultMockFocus ? 'var(--accent-ink)' : '#FFFFFF' }}
                        />
                      </button>
                    </div>

                    {/* Toggle Sons e notificações */}
                    <div className="pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
                      <div>
                        <div className="text-[13px] font-semibold">Sons e notificações</div>
                        <div className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                          Exibe avisos discretos ao concluir tarefas, revisões e simulados.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEnableSounds((v) => !v)}
                        className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center"
                        style={{
                          backgroundColor: enableSounds ? 'var(--accent)' : 'var(--border-strong)',
                          justifyContent: enableSounds ? 'flex-end' : 'flex-start',
                        }}
                      >
                        <span
                          className="w-5 h-5 rounded-full shadow-sm"
                          style={{ backgroundColor: enableSounds ? 'var(--accent-ink)' : '#FFFFFF' }}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card: Backup completo */}
                <div className="rounded-2xl border p-6 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
                      <FileJson className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold">Backup completo</h2>
                      <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>
                        Exporte ou restaure seus dados de estudo. O arquivo inclui matérias, assuntos, questões, histórico FSRS, caderno de erros, simulados, planejamento e preferências.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={exportBackup} className="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-2 cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
                      <Download className="w-3.5 h-3.5" />
                      Exportar backup
                    </button>
                    <button type="button" onClick={() => backupInputRef.current?.click()} className="px-4 py-2 rounded-full border text-[12.5px] font-semibold flex items-center gap-2 cursor-pointer" style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}>
                      <Upload className="w-3.5 h-3.5" />
                      Restaurar backup
                    </button>
                    <input ref={backupInputRef} type="file" accept=".json,application/json" onChange={(event) => { void readBackupFile(event); }} className="hidden" />
                  </div>
                  <p className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>
                    A restauração substitui os dados atuais. Antes disso, o sistema cria uma cópia de segurança automática do estado atual. Arquivos JSON de até 10 MB são aceitos.
                  </p>
                  {backupError && <p role="alert" className="text-[12px]" style={{ color: 'var(--danger-ink)' }}>{backupError}</p>}
                </div>

                {/* Card: Modelo de importação para NotebookLM */}
                <div className="rounded-2xl border p-6 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div>
                    <h2 className="text-[15px] font-bold">Modelo de importação · NotebookLM</h2>
                    <p className="text-[12px] mt-1" style={{ color: 'var(--ink-muted)' }}>Use estes formatos como referência ao pedir ao NotebookLM para gerar questões. Salve a resposta como arquivo .json e importe pela tela Importar questões.</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-[13px] font-semibold">1. Flashcard</h3>
                    <p className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Obrigatórios: type, subject, topic, front e back.</p>
                    <pre className="overflow-x-auto rounded-xl p-3 text-[11px] leading-relaxed" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>{JSON.stringify({ questions: [{ type: 'flashcard', subject: 'Nutrição', topic: 'Bioquímica', front: 'Qual é a função da insulina?', back: 'Favorece a captação de glicose pelas células.', difficulty: 'Fácil', source: 'Nome do material, página 10' }] }, null, 2)}</pre>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-[13px] font-semibold">2. Múltipla escolha</h3>
                    <p className="text-[11.5px]" style={{ color: 'var(--ink-muted)' }}>Obrigatórios: type, subject, topic, statement, options e correct.</p>
                    <pre className="overflow-x-auto rounded-xl p-3 text-[11px] leading-relaxed" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>{JSON.stringify({ questions: [{ type: 'multiple-choice', subject: 'Nutrição', topic: 'Bioquímica', statement: 'Qual é a função da insulina?', options: ['Aumentar a glicemia', 'Favorecer a captação de glicose', 'Estimular a lipólise'], correct: 'B', difficulty: 'Fácil', rationale: 'A insulina favorece a captação de glicose.', source: 'Nome do material, página 10' }] }, null, 2)}</pre>
                  </div>
                  <div className="rounded-xl p-3 space-y-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <p className="text-[12px] font-semibold">Regras para o arquivo</p>
                    <ul className="list-disc pl-4 text-[11.5px] space-y-1" style={{ color: 'var(--ink-muted)' }}>
                      <li>Coloque todas as questões dentro de uma lista chamada "questions".</li>
                      <li>Use "flashcard" ou "multiple-choice" no campo type.</li>
                      <li>Em múltipla escolha, correct deve ser a letra da alternativa (A, B, C...) ou o número correspondente.</li>
                      <li>difficulty e source são opcionais. difficulty aceita Fácil, Média ou Difícil.</li>
                      <li>Não inclua comentários ou texto antes/depois do JSON. Gere JSON válido.</li>
                    </ul>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[13px] font-semibold">Prompt para o NotebookLM</h3>
                    <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl p-3 text-[11px] leading-relaxed" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>Com base exclusivamente nas fontes deste notebook, crie questões de estudo e retorne somente um JSON válido, sem markdown ou comentários. Organize todas em uma propriedade "questions". Para flashcards, use type "flashcard" e os campos subject, topic, front e back. Para múltipla escolha, use type "multiple-choice" e os campos subject, topic, statement, options (de 2 a 5 alternativas) e correct (letra da alternativa correta). Inclua difficulty e source quando possível. Não invente informações que não estejam nas fontes.</pre>
                  </div>
                </div>

                {/* Card: Conta e Sessão */}
                <div
                  className="rounded-2xl border p-6 space-y-4"
                  style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" style={{ color: 'var(--ink-secondary)' }} />
                    <div>
                      <h2 className="text-[15px] font-bold">Conta e sessão</h2>
                      <p className="text-[12px]" style={{ color: 'var(--ink-muted)' }}>
                        Gerencie seus dados salvos localmente ou encerre sua sessão atual.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      onClick={() => {
                        setResetStep(1);
                        setResetConfirmation('');
                        setResetError(null);
                      }}
                      className="px-4 py-2 rounded-full border text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                      style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Limpar dados locais
                    </button>

                    <button
                      onClick={handleLogout}
                      className="px-5 py-2 rounded-full border text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--danger-bg)',
                        borderColor: 'var(--danger-border)',
                        color: 'var(--danger-ink)',
                      }}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sair do sistema
                    </button>
                  </div>
                </div>
              </motion.div>

      <ActionModal
        open={resetStep !== 0}
        title={resetStep === 1 ? 'Limpar todos os dados locais?' : 'Confirmação final'}
        description={resetStep === 1
          ? 'Esta ação apagará permanentemente deste navegador suas questões, cadernos, matérias, revisões, simulados, planejamento, estatísticas e preferências. Essa operação não pode ser desfeita.'
          : 'Para concluir a exclusão, digite APAGAR no campo abaixo. Os dados só serão removidos depois que o navegador confirmar a operação.'}
        confirmLabel={resetStep === 1 ? 'Continuar' : resetInProgress ? 'Apagando…' : 'Apagar dados permanentemente'}
        danger
        confirmDisabled={resetStep === 2 && (resetConfirmation !== 'APAGAR' || resetInProgress)}
        onConfirm={() => { void confirmReset(); }}
        onClose={closeResetModal}
      >
        {resetStep === 2 && (
          <div className="space-y-2">
            <label htmlFor="reset-confirmation" className="text-[12px] font-semibold">Digite APAGAR para confirmar</label>
            <input
              id="reset-confirmation"
              autoFocus
              value={resetConfirmation}
              onChange={(event) => setResetConfirmation(event.target.value)}
              disabled={resetInProgress}
              placeholder="APAGAR"
              className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-[13px] outline-none focus:ring-2"
              style={{ borderColor: 'var(--danger-border)', color: 'var(--ink)' }}
            />
            {resetError && (
              <p role="alert" className="text-[12px]" style={{ color: 'var(--danger-ink)' }}>
                Não foi possível concluir a exclusão: {resetError}
              </p>
            )}
          </div>
        )}
      </ActionModal>

      <ActionModal
        open={pendingBackup !== null}
        title="Restaurar backup completo?"
        description={`O arquivo "${backupFileName}" será restaurado. Isso substituirá matérias, questões, revisões, simulados, planejamento e preferências atuais. Uma cópia do estado atual será preservada automaticamente antes da substituição.`}
        confirmLabel={backupInProgress ? 'Restaurando…' : 'Restaurar backup'}
        confirmDisabled={backupInProgress}
        onConfirm={() => { void confirmBackupRestore(); }}
        onClose={() => {
          if (backupInProgress) return;
          setPendingBackup(null);
          setBackupFileName('');
          setBackupError(null);
        }}
      >
        {backupError && <p role="alert" className="text-[12px]" style={{ color: 'var(--danger-ink)' }}>{backupError}</p>}
      </ActionModal>
    </>
  );
}
