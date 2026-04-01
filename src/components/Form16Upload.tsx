import { useCallback, useRef, useState } from 'react';
import { useMode } from '../context/ModeContext';
import { type ExtractedField } from '../lib/form16DemoExtract';
import type { TaxInputs } from '../lib/taxEngine';

export type { ExtractedField };

type FieldStatus = 'verified' | 'warning' | 'error';

function StatusBadge({ status }: { status: FieldStatus }) {
  const styles: Record<FieldStatus, string> = {
    verified: 'bg-[#008000] text-white',
    warning: 'bg-[#c0c000] text-[#000000]',
    error: 'bg-[#c00000] text-white',
  };
  const labels: Record<FieldStatus, string> = {
    verified: 'OK',
    warning: '!',
    error: 'X',
  };
  return (
    <span
      className={`inline-block px-2 py-0.5 text-[10px] font-bold ${styles[status]}`}
      style={{ border: '1px solid #000000' }}
    >
      {labels[status]}
    </span>
  );
}

type Props = {
  onApplyToForm?: (patch: Partial<TaxInputs>) => void;
};

export function Form16Upload({ onApplyToForm }: Props) {
  const { isGenZ } = useMode();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fields, setFields] = useState<ExtractedField[] | null>(null);
  const [confidencePct, setConfidencePct] = useState(72);
  const [applyPatch, setApplyPatch] = useState<Partial<TaxInputs> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [ocrNote, setOcrNote] = useState<string | null>(null);
  const [extractSource, setExtractSource] = useState<'ocr' | 'demo' | 'hybrid' | null>(null);

  const runExtract = useCallback(async (file: File) => {
    setFileName(file.name);
    setFields(null);
    setApplyPatch(null);
    setOcrNote(null);
    setExtractSource(null);
    setIsProcessing(true);
    setProgressPct(0);
    setProgressLabel('Starting…');

    const labelFor = (phase: string) => {
      if (phase === 'pdf_text') return 'Extracting PDF text…';
      if (phase === 'ocr_image') return 'Running OCR on image…';
      if (phase === 'ocr_pdf') return 'OCR on scanned PDF pages…';
      return 'Reading document…';
    };

    try {
      const { runForm16Ocr } = await import('../lib/form16Ocr');
      const result = await runForm16Ocr(file, (phase, ratio) => {
        setProgressLabel(labelFor(phase));
        setProgressPct(Math.round(ratio * 100));
      });
      setFields(result.fields);
      setApplyPatch(result.patch);
      setConfidencePct(result.confidencePct);
      setOcrNote(result.note ?? null);
      setExtractSource(result.source);
    } catch (e) {
      setFields(null);
      setApplyPatch(null);
      setOcrNote(
        e instanceof Error ? `Extraction failed: ${e.message}` : 'Extraction failed.'
      );
      setExtractSource('demo');
    } finally {
      setIsProcessing(false);
      setProgressPct(100);
    }
  }, []);

  const onPick = useCallback(
    (files: FileList | null) => {
      const f = files?.[0];
      if (!f) return;
      void runExtract(f);
    },
    [runExtract]
  );

  const applyDemo = () => {
    if (!onApplyToForm || !applyPatch) return;
    onApplyToForm(applyPatch);
  };

  return (
    <section className="win-panel mb-0">
      {/* Title bar */}
      <div className="win-titlebar" style={{ background: 'linear-gradient(to right, #0a246a, #a6caf0)' }}>
        <svg className="size-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        <span className="text-white text-xs font-bold">
          {isGenZ ? '📄 Form 16 Upload (OCR)' : 'Form 16 Document Upload'}
        </span>
      </div>

      <div className="p-3">
        <p className="text-xs text-[#000000] mb-2">
          {isGenZ
            ? 'PDF ya image — browser mein hi OCR + PDF text. Encrypted / poor scans = incomplete data.'
            : 'Upload Form 16 PDF or image. Extracted locally in your browser (PDF.js + Tesseract OCR). Encrypted PDFs or poor scans may need manual checks.'}
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/*"
          className="sr-only"
          onChange={(e) => {
            onPick(e.target.files);
            e.target.value = '';
          }}
        />

        <div
          className="win-inset p-6 text-center cursor-pointer hover:bg-[#e0e0e0]"
          style={{ background: '#ffffff', border: '2px dashed #808080' }}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <svg className="size-10 mx-auto text-[#808080]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
          </svg>
          <p className="mt-2 text-sm font-bold text-[#000000]">
            {isGenZ ? 'Click to upload Form 16' : 'Click to browse and upload Form 16'}
          </p>
          <p className="text-xs text-[#444444] mt-1">PDF, PNG, JPG · processed locally</p>
        </div>

        {isProcessing && (
          <div className="win-groupbox mt-3">
            <span className="win-groupbox-label">Processing...</span>
            <p className="text-xs text-[#000000] mb-2">{progressLabel || 'Working…'}</p>
            <div className="win-progress-track">
              <div className="win-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        {fileName && !fields && !isProcessing && ocrNote && (
          <div className="win-groupbox mt-3" style={{ borderColor: '#c00000' }}>
            <span className="win-groupbox-label" style={{ background: '#d4d0c8', color: '#c00000' }}>Error</span>
            <p className="text-xs text-[#c00000]">{ocrNote}</p>
            <button type="button" className="win-btn text-xs mt-2" onClick={() => { setFileName(null); setOcrNote(null); }}>
              OK
            </button>
          </div>
        )}

        {fileName && fields && (
          <div className="mt-3 space-y-3">
            <div className="win-groupbox">
              <span className="win-groupbox-label">File Info</span>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#000000]">{fileName}</p>
                <button
                  type="button"
                  className="win-btn text-xs"
                  onClick={() => {
                    setFileName(null);
                    setFields(null);
                    setApplyPatch(null);
                    setOcrNote(null);
                    setExtractSource(null);
                  }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="win-groupbox">
              <span className="win-groupbox-label">Extraction Confidence</span>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs text-[#000000]">
                  {confidencePct}% estimated match
                </span>
                <span className="text-xs font-bold text-[#0000a0]">
                  {extractSource === 'ocr' ? 'OCR' : extractSource === 'hybrid' ? 'Mixed' : 'Fallback'}
                </span>
              </div>
              <div className="win-progress-track">
                <div className="win-progress-fill" style={{ width: `${confidencePct}%` }} />
              </div>
            </div>

            <div className="win-groupbox">
              <span className="win-groupbox-label">Extracted Fields</span>
              {ocrNote && (
                <p className="text-[10px] text-[#c0c000] mb-2">{ocrNote}</p>
              )}
              <ul className="space-y-2">
                {fields.map((f) => (
                  <li key={f.id} className="win-inset p-2 bg-white">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-[#000000]">{f.label}</span>
                      <StatusBadge status={f.status} />
                    </div>
                    <p className="font-mono text-xs text-[#000000]">{f.value}</p>
                    {f.hint && (
                      <p className="text-[10px] text-[#444444] mt-0.5">{f.hint}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {onApplyToForm && applyPatch && (
              <button type="button" onClick={applyDemo} className="win-btn w-full text-sm">
                {isGenZ ? 'Apply to Form' : 'Apply Extracted Values to Income Form'}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
