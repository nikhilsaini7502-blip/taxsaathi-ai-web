import { useMemo } from 'react';
import type { TaxInputs } from '../lib/taxEngine';
import { CAP_80C, deductionBuckets } from '../lib/taxEngine';
import { useMode } from '../context/ModeContext';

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

export function SavingsOptimizer({ inputs }: Props) {
  const { isGenZ } = useMode();
  const buckets = useMemo(() => deductionBuckets(inputs), [inputs]);
  const unused80c = Math.max(0, CAP_80C - Math.min(inputs.investment80C, CAP_80C));

  const tips: string[] = [];
  if (isGenZ) {
    if (unused80c > 0) tips.push(`80C mein ${inr(unused80c)} ka headroom — khali chhodna = charity to exchequer.`);
    if (inputs.hraReceived > 0 && inputs.rentPaid <= 0) tips.push('Rent amount add kar — HRA exemption zyada legit banega.');
    tips.push('80D (health), NPS 80CCD(1B) — agar eligible ho to add karo.');
  } else {
    if (unused80c > 0) tips.push(`Remaining Section 80C headroom: approximately ${inr(unused80c)}.`);
    if (inputs.hraReceived > 0 && inputs.rentPaid <= 0) tips.push('Providing annual rent paid improves the HRA exemption estimate.');
    tips.push('Consider Section 80D and NPS (80CCD(1B)) if applicable.');
  }

  return (
    <section className="win-panel mb-0">
      {/* Title bar */}
      <div className="win-titlebar" style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)' }}>
        <svg className="size-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18M7 16l4-4 4 4 5-7"/>
        </svg>
        <span className="text-white text-xs font-bold">
          {isGenZ ? '📊 Deduction Utilization' : 'Deduction Utilization'}
        </span>
      </div>

      <div className="p-3">
        <p className="text-xs text-[#000000] mb-2">
          {isGenZ
            ? 'Progress bars show how much of each limit is used — green gap = savings left.'
            : 'Progress bars show utilization against indicative caps for this model.'}
        </p>

        {/* Progress bars */}
        <Win2kGroupBox title="Utilization Progress" className="mb-3">
          <ul className="flex flex-col gap-3">
            {buckets.map((b) => {
              const pct = Math.min(100, Math.round((b.used / b.cap) * 100));
              const unused = Math.max(0, b.cap - b.used);
              return (
                <li key={b.id}>
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#000000]">{b.label}</span>
                    <span className="text-[10px] text-[#444444]">
                      {inr(b.used)} / {inr(b.cap)}
                    </span>
                  </div>
                  {/* Win2k progress bar */}
                  <div className="win-progress-track">
                    <div
                      className="win-progress-fill"
                      style={{ width: `${pct}%` }}
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${b.label}: ${pct}%`}
                    />
                  </div>
                  <p className="text-[10px] text-[#444444] mt-0.5">
                    {unused <= 0
                      ? isGenZ
                        ? 'Cap touch — main character energy.'
                        : 'Limit reached for this bucket.'
                      : isGenZ
                        ? `Unused ~ ${inr(unused)} — still room to optimize.`
                        : `Unused headroom ~ ${inr(unused)}.`}
                  </p>
                </li>
              );
            })}
          </ul>
        </Win2kGroupBox>

        {/* Tips */}
        <Win2kGroupBox title={isGenZ ? 'Quick Tips / Roasts' : 'Additional Considerations'}>
          <ul className="text-xs text-[#000000] list-disc list-inside space-y-1">
            {tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </Win2kGroupBox>
      </div>
    </section>
  );
}
