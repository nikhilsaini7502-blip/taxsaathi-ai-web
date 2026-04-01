import { useMode } from '../context/ModeContext';

type Props = {
  variant?: 'default' | 'header';
};

export function ModeToggle({ variant = 'default' }: Props) {
  const { mode, setMode } = useMode();
  const header = variant === 'header';

  if (header) {
    return (
      <div className="flex items-center gap-3" role="group" aria-label="Theme mode">
        <label className="flex items-center gap-1.5 text-xs text-[#d4d0c8] cursor-default select-none">
          <input
            type="radio"
            name="win-mode-header"
            checked={mode === 'genz'}
            onChange={() => setMode('genz')}
            className="cursor-default"
            style={{ accentColor: '#ffffff' }}
          />
          GenZ
        </label>
        <label className="flex items-center gap-1.5 text-xs text-[#d4d0c8] cursor-default select-none">
          <input
            type="radio"
            name="win-mode-header"
            checked={mode === 'professional'}
            onChange={() => setMode('professional')}
            className="cursor-default"
            style={{ accentColor: '#ffffff' }}
          />
          Pro
        </label>
      </div>
    );
  }

  return (
    <div className="win-groupbox relative" role="group" aria-label="Theme mode" style={{ display: 'inline-block', padding: '12px 16px 8px' }}>
      <span className="win-groupbox-label">Mode</span>
      <div className="flex flex-col gap-1">
        <label className="flex items-center gap-2 text-sm cursor-default select-none">
          <input
            type="radio"
            name="win-mode"
            checked={mode === 'genz'}
            onChange={() => setMode('genz')}
            className="cursor-default"
          />
          GenZ Mode
        </label>
        <label className="flex items-center gap-2 text-sm cursor-default select-none">
          <input
            type="radio"
            name="win-mode"
            checked={mode === 'professional'}
            onChange={() => setMode('professional')}
            className="cursor-default"
          />
          Professional
        </label>
      </div>
    </div>
  );
}
