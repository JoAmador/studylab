import { useState } from 'react';
import { Clock, X } from 'lucide-react';

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  maxHour?: number;
}

export function TimePicker({ value, onChange, label, maxHour = 23 }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'hours' | 'minutes'>('hours');
  const [inputMode, setInputMode] = useState<'clock' | 'manual'>('clock');
  const [hours, minutes] = value.split(':').map(Number);
  const safeHours = Number.isFinite(hours) ? hours : 0;
  const safeMinutes = Number.isFinite(minutes) ? minutes : 0;
  const hourValues = Array.from({ length: maxHour + 1 }, (_, index) => index);
  const minuteValues = Array.from({ length: 12 }, (_, index) => index * 5);

  const update = (nextHours: number, nextMinutes: number) => {
    onChange(`${String(nextHours).padStart(2, '0')}:${String(nextMinutes).padStart(2, '0')}`);
  };

  const dialValues = step === 'hours' ? hourValues : minuteValues;
  const radius = 82;
  const center = 110;

  return (
    <div className="relative w-full">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen((current) => !current)}
        className="modal-control flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left font-mono-code text-[14px] cursor-pointer">
        <span className="tabular-nums">{value}</span>
        <Clock className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />
      </button>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/25 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-label={label} className="w-full max-w-[320px] rounded-2xl border p-4 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)' }}>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>{label}</p>
                <p className="font-mono-code text-2xl font-semibold tabular-nums">{String(safeHours).padStart(2, '0')}:{String(safeMinutes).padStart(2, '0')}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar relógio" className="rounded-lg p-2 cursor-pointer hover:bg-black/5"><X className="h-4 w-4" /></button>
            </div>
            <div className="mb-3 grid grid-cols-2 rounded-xl p-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              <button type="button" onClick={() => setInputMode('clock')} className="rounded-lg py-2 text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: inputMode === 'clock' ? 'var(--bg-card)' : 'transparent', color: inputMode === 'clock' ? 'var(--ink)' : 'var(--ink-muted)' }}>Relógio</button>
              <button type="button" onClick={() => setInputMode('manual')} className="rounded-lg py-2 text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: inputMode === 'manual' ? 'var(--bg-card)' : 'transparent', color: inputMode === 'manual' ? 'var(--ink)' : 'var(--ink-muted)' }}>Digitar</button>
            </div>
            {inputMode === 'clock' ? <>
            <div className="mb-3 grid grid-cols-2 rounded-xl p-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              <button type="button" onClick={() => setStep('hours')} className="rounded-lg py-2 text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: step === 'hours' ? 'var(--bg-card)' : 'transparent', color: step === 'hours' ? 'var(--ink)' : 'var(--ink-muted)' }}>Horas</button>
              <button type="button" onClick={() => setStep('minutes')} className="rounded-lg py-2 text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: step === 'minutes' ? 'var(--bg-card)' : 'transparent', color: step === 'minutes' ? 'var(--ink)' : 'var(--ink-muted)' }}>Minutos</button>
            </div>
            <svg viewBox="0 0 220 220" className="mx-auto block w-full max-w-[260px]" role="group" aria-label={step === 'hours' ? 'Selecione a hora' : 'Selecione os minutos'}>
              <circle cx={center} cy={center} r="102" fill="var(--bg-subtle)" />
              <circle cx={center} cy={center} r="3" fill="var(--accent)" />
              {dialValues.map((number, index) => {
                const angle = (index / dialValues.length) * Math.PI * 2 - Math.PI / 2;
                const x = center + Math.cos(angle) * radius;
                const y = center + Math.sin(angle) * radius;
                const selected = step === 'hours' ? safeHours === number : safeMinutes === number;
                const display = step === 'hours' ? String(number).padStart(2, '0') : String(number).padStart(2, '0');
                return (
                  <g key={number} role="button" tabIndex={0} aria-label={step === 'hours' ? `${number} horas` : `${number} minutos`}
                    onClick={() => {
                      if (step === 'hours') { update(number, safeMinutes); setStep('minutes'); }
                      else { update(safeHours, number); }
                    }}
                    onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (step === 'hours') { update(number, safeMinutes); setStep('minutes'); } else update(safeHours, number); } }}
                    className="cursor-pointer">
                    <circle cx={x} cy={y} r="16" fill={selected ? 'var(--accent)' : 'transparent'} />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight={selected ? 700 : 500} fill={selected ? 'var(--accent-ink)' : 'var(--ink)'}>{display}</text>
                  </g>
                );
              })}
            </svg>
            </> : (
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 py-10">
                <label className="space-y-1 text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  Horas
                  <input type="number" inputMode="numeric" min={0} max={maxHour} value={safeHours}
                    onChange={(event) => update(Math.min(maxHour, Math.max(0, Number(event.target.value) || 0)), safeMinutes)}
                    className="modal-control text-center font-mono-code text-xl tabular-nums" />
                </label>
                <span className="pb-3 text-2xl font-semibold" style={{ color: 'var(--ink-muted)' }}>:</span>
                <label className="space-y-1 text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  Minutos
                  <input type="number" inputMode="numeric" min={0} max={59} value={safeMinutes}
                    onChange={(event) => update(safeHours, Math.min(59, Math.max(0, Number(event.target.value) || 0)))}
                    className="modal-control text-center font-mono-code text-xl tabular-nums" />
                </label>
              </div>
            )}
            <div className="mt-2 flex justify-end">
              <button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 text-[12px] font-semibold cursor-pointer" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>Concluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
