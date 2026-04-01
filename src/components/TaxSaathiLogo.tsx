type Props = {
  className?: string;
  compact?: boolean;
};

export function TaxSaathiLogo({ className = '', compact }: Props) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {/* Classic Win2k app icon style */}
      <div
        className="flex items-center justify-center"
        style={{
          width: compact ? 16 : 20,
          height: compact ? 16 : 20,
          background: 'linear-gradient(135deg, #0000a0 0%, #4040ff 50%, #0000a0 100%)',
          border: '1px solid #000080',
          flexShrink: 0,
        }}
        aria-hidden
      >
        <svg
          style={{ width: compact ? 10 : 13, height: compact ? 10 : 13 }}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="M4 6.5h16M4 12h10M4 17.5h14" />
          <path d="M17.5 8.5L21 12l-3.5 3.5V8.5z" fill="#ffffff" stroke="none" />
        </svg>
      </div>
      {!compact && (
        <span
          className="font-bold text-white"
          style={{ fontSize: 13, fontFamily: "'Trebuchet MS', 'MS Sans Serif', Arial, sans-serif", letterSpacing: 0 }}
        >
          TaxSaathi AI
        </span>
      )}
      {compact && (
        <span
          className="font-bold text-white"
          style={{ fontSize: 12, fontFamily: "'Trebuchet MS', 'MS Sans Serif', Arial, sans-serif" }}
        >
          TaxSaathi
        </span>
      )}
    </div>
  );
}
