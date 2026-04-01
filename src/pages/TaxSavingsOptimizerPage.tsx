import { useMemo } from 'react';
import { useMode } from '../context/ModeContext';
import type { TaxInputs } from '../lib/taxEngine';
import {
  CAP_24B,
  CAP_80C,
  CAP_80CCD1B,
  CAP_80D_AGGREGATE,
  CAP_80E_ILLUSTRATIVE,
  fullyOptimizedInputs,
  oldRegime,
  potentialSectionSave,
  type OptimizerSectionId,
} from '../lib/taxEngine';

type Props = {
  inputs: TaxInputs;
  onChange: (patch: Partial<TaxInputs>) => void;
};

function inr(n: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

type SectionDef = {
  id: OptimizerSectionId;
  title: string;
  subtitle: string;
  cap: number;
  used: number;
  usedKey: keyof TaxInputs;
};

function parseNum(s: string): number {
  const n = parseFloat(s.replace(/,/g, ''));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function Win2kGroupBox({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`win-groupbox ${className}`}>
      <span className="win-groupbox-label">{title}</span>
      {children}
    </div>
  );
}

export function TaxSavingsOptimizerPage({ inputs, onChange }: Props) {
  const { isGenZ } = useMode();

  const sections: SectionDef[] = useMemo(
    () => [
      {
        id: '80c',
        title: 'Section 80C',
        subtitle: 'ELSS, PPF, EPF, LIC, tuition fees, etc.',
        cap: CAP_80C,
        used: Math.min(inputs.investment80C, CAP_80C),
        usedKey: 'investment80C',
      },
      {
        id: '80d',
        title: 'Section 80D',
        subtitle: 'Health insurance premiums (self, family, parents)',
        cap: CAP_80D_AGGREGATE,
        used: Math.min(inputs.deduction80D, CAP_80D_AGGREGATE),
        usedKey: 'deduction80D',
      },
      {
        id: '80ccd',
        title: 'Section 80CCD(1B)',
        subtitle: 'Additional NPS contribution (over 80C)',
        cap: CAP_80CCD1B,
        used: Math.min(inputs.deduction80CCD1B, CAP_80CCD1B),
        usedKey: 'deduction80CCD1B',
      },
      {
        id: '24b',
        title: 'Section 24(b)',
        subtitle: 'Home loan interest (self-occupied, illustrative cap)',
        cap: CAP_24B,
        used: Math.min(inputs.deduction24b, CAP_24B),
        usedKey: 'deduction24b',
      },
      {
        id: '80e',
        title: 'Section 80E',
        subtitle: 'Education loan interest (illustrative planning cap)',
        cap: CAP_80E_ILLUSTRATIVE,
        used: Math.min(inputs.deduction80E, CAP_80E_ILLUSTRATIVE),
        usedKey: 'deduction80E',
      },
    ],
    [inputs]
  );

  const taxBefore = oldRegime(inputs).totalTax;
  const taxAfter = oldRegime(fullyOptimizedInputs(inputs)).totalTax;
  const totalSave = Math.max(0, taxBefore - taxAfter);

  const recs = isGenZ
    ? [
        {
          step: '01',
          title: '80C ko max out, bro',
          body: 'ELSS SIP + mandatory PF + tuition mix karke ₹1.5L tak bharo — last week March mein panic ELSS se better year-round SIP.',
        },
        {
          step: '02',
          title: 'Parents ki health = 80D W',
          body: 'Senior parents ke liye top-up policy check karo; aggregate limits ke andar premium push karke taxable ghatao.',
        },
        {
          step: '03',
          title: 'NPS Tier-1 + home loan chess',
          body: '₹50k extra 80CCD(1B) + 24(b) interest proof tight rakho — dono parallel play old regime mein tax ko soft kar dete hain.',
        },
      ]
    : [
        {
          step: '01',
          title: 'Utilise Section 80C fully',
          body: 'Align ELSS, voluntary PF/PPF, and eligible tuition payments to approach the ₹1.5 lakh ceiling systematically across the year.',
        },
        {
          step: '02',
          title: 'Review Section 80D coverage',
          body: 'Model premiums for self, family, and parents within applicable sub-limits; retain policy documents and payment proofs for audit readiness.',
        },
        {
          step: '03',
          title: 'Layer NPS and housing interest',
          body: 'Consider the additional ₹50,000 under 80CCD(1B) alongside home loan interest documentation under Section 24(b), where applicable.',
        },
      ];

  return (
    <div className="flex flex-col gap-4">

      {/* Summary bar — Win2000 raised groupbox */}
      <Win2kGroupBox title="Summary — Old Regime Optimizer">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="win-inset p-3" style={{ background: '#ffffff' }}>
            <p className="text-[10px] font-bold uppercase text-[#444444]">
              {isGenZ ? 'Tax (Before Optimizer)' : 'Total Tax — Current Plan'}
            </p>
            <p className="text-xl font-bold text-[#000000] tabular-nums mt-1">{inr(taxBefore)}</p>
            <p className="text-[10px] text-[#444444] mt-0.5">Old regime estimate</p>
          </div>
          <div className="win-inset p-3" style={{ background: '#ffffff' }}>
            <p className="text-[10px] font-bold uppercase text-[#444444]">
              {isGenZ ? 'Tax (After Optimizer)' : 'Total Tax — Optimized'}
            </p>
            <p className="text-xl font-bold text-[#008000] tabular-nums mt-1">{inr(taxAfter)}</p>
            <p className="text-[10px] text-[#444444] mt-0.5">Assumes all caps fully used</p>
          </div>
          <div className="win-inset p-3" style={{ background: '#ffffff' }}>
            <p className="text-[10px] font-bold uppercase text-[#444444]">
              {isGenZ ? 'Potential Flex' : 'Potential Savings'}
            </p>
            <p className="text-xl font-bold text-[#0000a0] tabular-nums mt-1">{inr(totalSave)}</p>
            <p className="text-[10px] text-[#444444] mt-0.5">Before minus after (approx)</p>
          </div>
        </div>
      </Win2kGroupBox>

      {/* Sections */}
      {sections.map((s) => {
        const unused = Math.max(0, s.cap - s.used);
        const pct = s.cap > 0 ? Math.min(100, Math.round((s.used / s.cap) * 100)) : 0;
        const save = potentialSectionSave(inputs, s.id);
        return (
          <Win2kGroupBox key={s.id} title={s.title}>
            <p className="text-xs text-[#444444] mb-2">{s.subtitle}</p>

            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="text-[10px] font-bold px-2 py-0.5"
                style={{ background: '#c0c000', color: '#000000', border: '1px solid #808080' }}
              >
                Unused: {inr(unused)}
              </span>
              <span
                className="text-[10px] font-bold px-2 py-0.5"
                style={{ background: '#008000', color: '#ffffff', border: '1px solid #004000' }}
              >
                {isGenZ ? 'Save ~ ' : 'Potential saving ~ '}{inr(save)}
              </span>
            </div>

            <div className="flex justify-between text-[10px] text-[#444444] mb-1">
              <span>Usage: {inr(s.used)} / {inr(s.cap)}</span>
              <span>{pct}%</span>
            </div>
            <div className="win-progress-track mb-2">
              <div
                className="win-progress-fill"
                style={{ width: `${pct}%` }}
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>

            <label className="text-xs font-bold text-[#000000] block">
              {isGenZ ? 'Adjust amount (annual):' : 'Adjust annual amount:'}
              <input
                type="text"
                inputMode="numeric"
                value={String(Math.round((inputs[s.usedKey] as number) || 0))}
                onChange={(e) => onChange({ [s.usedKey]: parseNum(e.target.value) } as Partial<TaxInputs>)}
                className="win-input w-full mt-1 font-mono"
              />
            </label>
          </Win2kGroupBox>
        );
      })}

      {/* AI Recommendations */}
      <Win2kGroupBox title={isGenZ ? 'AI Playbook — 3 Step Cards' : 'AI Recommendations'}>
        <p className="text-xs text-[#444444] mb-3">
          {isGenZ ? 'Generic game plan — CA se fact-check zaroori.' : 'General guidance only; validate with a qualified advisor.'}
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {recs.map((r) => (
            <div key={r.step} className="win-panel p-3">
              <div
                className="inline-flex items-center justify-center text-white font-bold text-xs mb-2"
                style={{
                  width: 28, height: 28,
                  background: '#0000a0',
                  border: '2px solid #000080',
                }}
              >
                {r.step}
              </div>
              <h3 className="text-sm font-bold text-[#000000] mb-1">{r.title}</h3>
              <p className="text-xs text-[#444444] leading-relaxed">{r.body}</p>
              <p className="text-[10px] font-bold text-[#0000a0] mt-2 uppercase">TaxSaathi AI</p>
            </div>
          ))}
        </div>
      </Win2kGroupBox>
    </div>
  );
}
