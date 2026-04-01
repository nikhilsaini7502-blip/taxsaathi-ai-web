import { useState } from 'react';
import type { TaxInputs } from './lib/taxEngine';
import { ModeProvider, useMode } from './context/ModeContext';
import { AppShell, type ShellView } from './components/AppShell';
import { ChatPanel } from './components/ChatPanel';
import { IncomeForm } from './components/IncomeForm';
import { TaxCalculator } from './components/TaxCalculator';
import { SavingsOptimizer } from './components/SavingsOptimizer';
import { Form16Upload } from './components/Form16Upload';
import { TaxSavingsOptimizerPage } from './pages/TaxSavingsOptimizerPage';

const defaultInputs: TaxInputs = {
  grossSalary: 18_00_000,
  hraReceived: 2_40_000,
  rentPaid: 3_00_000,
  investment80C: 1_00_000,
  metro: true,
  deduction80D: 18_000,
  deduction80CCD1B: 10_000,
  deduction24b: 95_000,
  deduction80E: 45_000,
};

function Win2kGroupBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="win-groupbox">
      <span className="win-groupbox-label">{title}</span>
      {children}
    </div>
  );
}

function Shell() {
  const { isGenZ } = useMode();
  const [inputs, setInputs] = useState<TaxInputs>(defaultInputs);
  const [view, setView] = useState<ShellView>('dashboard');

  const patch = (p: Partial<TaxInputs>) => setInputs((prev) => ({ ...prev, ...p }));

  return (
    <AppShell view={view} onViewChange={setView}>
      {view === 'dashboard' ? (
        <>
          {/* Page header — Win2k info bar */}
          <div className="win-inset px-3 py-2 mb-3 flex items-center gap-2">
            <svg className="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden>
              <rect width="16" height="16" fill="#0000a0"/>
              <text x="8" y="12" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">i</text>
            </svg>
            <span className="text-xs text-[#000000]">
              {isGenZ
                ? 'India · Income Tax Companion — Form 16 OCR, chat, income inputs, regime compare — sab ek jagah.'
                : 'India · Income Tax Companion — Upload documents, ask questions, and review regime comparison.'}
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <Form16Upload onApplyToForm={patch} />
              <ChatPanel />
              <IncomeForm inputs={inputs} onChange={patch} />
            </div>
            <div className="flex flex-col gap-4">
              <TaxCalculator inputs={inputs} />
              <SavingsOptimizer inputs={inputs} />
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Page header */}
          <div className="win-inset px-3 py-2 mb-3 flex items-center gap-2">
            <svg className="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden>
              <rect width="16" height="16" fill="#0000a0"/>
              <text x="8" y="12" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">i</text>
            </svg>
            <span className="text-xs text-[#000000]">
              {isGenZ
                ? 'Deductions · Old regime — Sections 80C, 80D, 80CCD, 24(b), 80E — usage bars + AI step cards.'
                : 'Deductions · Old regime — Model Section 80C, 80D, 80CCD(1B), 24(b), and 80E with illustrative caps.'}
            </span>
          </div>

          <TaxSavingsOptimizerPage inputs={inputs} onChange={patch} />
        </>
      )}

      {/* Disclaimer */}
      <Win2kGroupBox title="Disclaimer">
        <p className="text-xs text-[#000000]">
          {isGenZ
            ? 'Ye app fun + education ke liye hai — ITR file karte waqt CA / official guidance follow karo.'
            : 'Illustrative estimates only. Consult a qualified professional for filing decisions and compliance.'}
        </p>
      </Win2kGroupBox>
    </AppShell>
  );
}

export default function App() {
  return (
    <ModeProvider>
      <Shell />
    </ModeProvider>
  );
}
