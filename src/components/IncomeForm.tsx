import type { TaxInputs } from '../lib/taxEngine';
import { useMode } from '../context/ModeContext';

type Props = {
  inputs: TaxInputs;
  onChange: (patch: Partial<TaxInputs>) => void;
};

function formatInr(n: number): string {
  if (!Number.isFinite(n) || n === 0) return '';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

function parseInr(s: string): number {
  const d = s.replace(/,/g, '').replace(/[^\d.]/g, '');
  const n = parseFloat(d);
  return Number.isFinite(n) ? n : 0;
}

function Win2kGroupBox({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`win-groupbox ${className}`}>
      <span className="win-groupbox-label">{title}</span>
      {children}
    </div>
  );
}

function Win2kField({
  label,
  hint,
  value,
  fieldKey,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  fieldKey: keyof TaxInputs;
  onChange: (p: Partial<TaxInputs>) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-xs font-bold text-[#000000]">{label}:</label>
      <input
        type="text"
        inputMode="decimal"
        value={value ? formatInr(value) : ''}
        onChange={(e) => onChange({ [fieldKey]: parseInr(e.target.value) } as Partial<TaxInputs>)}
        placeholder="0"
        className="win-input w-full text-sm"
        style={{ width: '100%' }}
      />
      <span className="text-[10px] text-[#444444]">{hint}</span>
    </div>
  );
}

export function IncomeForm({ inputs, onChange }: Props) {
  const { isGenZ } = useMode();

  return (
    <section className="win-panel mb-0">
      {/* Title bar */}
      <div className="win-titlebar" style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)' }}>
        <svg className="size-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="0" strokeLinecap="square"/>
          <path d="M3 9h18M9 21V9" strokeLinecap="square"/>
        </svg>
        <span className="text-white text-xs font-bold">
          {isGenZ ? '💸 Income & Investments' : 'Income and Deductions'}
        </span>
      </div>

      <div className="p-3">
        <p className="text-xs text-[#000000] mb-2">
          {isGenZ
            ? 'Numbers daal, drama kam — all fields are annual figures (INR).'
            : 'Enter annual figures in Indian Rupees. Rent improves HRA exemption accuracy.'}
        </p>

        {/* Income section */}
        <Win2kGroupBox title="Income Details" className="mb-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Win2kField
              label={isGenZ ? 'Gross Salary (Annual)' : 'Gross Salary (Per Annum)'}
              hint="Salary including all components before exemptions."
              value={inputs.grossSalary}
              fieldKey="grossSalary"
              onChange={onChange}
            />
            <Win2kField
              label="HRA Received (Annual)"
              hint="As per salary structure / Form 16."
              value={inputs.hraReceived}
              fieldKey="hraReceived"
              onChange={onChange}
            />
            <Win2kField
              label="Rent Paid (Annual)"
              hint="For HRA exemption calculation."
              value={inputs.rentPaid}
              fieldKey="rentPaid"
              onChange={onChange}
            />
            <Win2kField
              label="Section 80C Investments"
              hint="ELSS, PF, PPF, LIC, tuition — max ₹1.5L."
              value={inputs.investment80C}
              fieldKey="investment80C"
              onChange={onChange}
            />
          </div>
        </Win2kGroupBox>

        {/* Options */}
        <Win2kGroupBox title="Options">
          <label className="flex items-center gap-2 text-sm cursor-default select-none">
            <input
              type="checkbox"
              checked={inputs.metro}
              onChange={(e) => onChange({ metro: e.target.checked })}
              className="cursor-default"
            />
            {isGenZ
              ? 'Metro city (50% basic rule for HRA)'
              : 'Residing in a metro city (for HRA limit)'}
          </label>
        </Win2kGroupBox>
      </div>
    </section>
  );
}
