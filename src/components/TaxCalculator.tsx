import { useMemo } from 'react';
import type { TaxInputs } from '../lib/taxEngine';
import { newRegime, oldRegime } from '../lib/taxEngine';
import { useMode } from '../context/ModeContext';
import { useAnimatedCount } from '../hooks/useAnimatedCount';

type Props = { inputs: TaxInputs };

function inr(n: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

function Win2kGroupBox({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`win-groupbox ${className}`}>
      <span className="win-groupbox-label">{title}</span>
      {children}
    </div>
  );
}

export function TaxCalculator({ inputs }: Props) {
  const { isGenZ } = useMode();
  const oldR = useMemo(() => oldRegime(inputs), [inputs]);
  const newR = useMemo(() => newRegime(inputs), [inputs]);
  const diff = oldR.totalTax - newR.totalTax;
  const better = diff > 0 ? 'new' : diff < 0 ? 'old' : 'tie';

  const animOld = useAnimatedCount(oldR.totalTax);
  const animNew = useAnimatedCount(newR.totalTax);

  return (
    <section className="win-panel mb-0">
      {/* Section title bar */}
      <div className="win-titlebar" style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)' }}>
        <svg className="size-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M3 12h18M3 18h18" />
        </svg>
        <span className="text-white text-xs font-bold">
          {isGenZ ? 'Old vs New Regime ⚔️' : 'Regime Comparison'}
        </span>
      </div>

      <div className="p-3">
        <p className="text-xs text-[#000000] mb-3">
          {isGenZ
            ? 'Approx numbers — IT Dept se pehle yahan practice match.'
            : 'Illustrative computation using simplified slabs and rebates; verify with official rules.'}
        </p>

        {/* Regime cards side by side */}
        <div className="flex gap-3 mb-3">
          {/* Old Regime */}
          <Win2kGroupBox
            title="Old Regime"
            className={`flex-1 ${better === 'old' ? 'border-[#0000a0]' : ''}`}
          >
            <div className="flex items-center gap-1 mb-1">
              {better === 'old' && (
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5"
                  style={{ background: '#008000', color: '#ffffff', border: '1px solid #004000' }}
                >
                  ★ LOWER TAX
                </span>
              )}
            </div>
            <p className="text-xs text-[#444444] mb-0.5">Total Tax</p>
            <p className="text-lg font-bold text-[#000000] tabular-nums leading-tight">{inr(animOld)}</p>
            <p className="text-[10px] text-[#444444] mt-1">Taxable ~ {inr(oldR.taxable)}</p>
          </Win2kGroupBox>

          {/* New Regime */}
          <Win2kGroupBox
            title="New Regime"
            className={`flex-1 ${better === 'new' ? 'border-[#0000a0]' : ''}`}
          >
            <div className="flex items-center gap-1 mb-1">
              {better === 'new' && (
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5"
                  style={{ background: '#008000', color: '#ffffff', border: '1px solid #004000' }}
                >
                  ★ LOWER TAX
                </span>
              )}
            </div>
            <p className="text-xs text-[#444444] mb-0.5">Total Tax</p>
            <p className="text-lg font-bold text-[#000000] tabular-nums leading-tight">{inr(animNew)}</p>
            <p className="text-[10px] text-[#444444] mt-1">Taxable ~ {inr(newR.taxable)}</p>
          </Win2kGroupBox>
        </div>

        {/* Verdict box */}
        <Win2kGroupBox title="Estimated Outcome">
          <p className="text-sm text-[#000000] font-bold">
            {better === 'tie' && 'Both regimes are approximately equal for these inputs.'}
            {better === 'new' && `New regime saves approximately ${inr(Math.abs(diff))}.`}
            {better === 'old' && `Old regime saves approximately ${inr(Math.abs(diff))}.`}
          </p>
          {isGenZ && (
            <p className="text-xs text-[#444444] mt-1">
              {better === 'new' && `New regime jeeta by ~${inr(Math.abs(diff))} — deductions ka flex kam pada.`}
              {better === 'old' && `Old regime OP — ~${inr(Math.abs(diff))} bach rahe ho. Deduction gigachad.`}
              {better === 'tie' && 'Dono almost same — flip a coin (or use CA coin).'}
            </p>
          )}
        </Win2kGroupBox>
      </div>
    </section>
  );
}
