import type { AppMode } from '../context/ModeContext';

/** Windows 2000-style card shell — raised panel */
export function cardShell(_isGenZ: boolean): string {
  return [
    'win-panel p-0 mb-0',
  ].join(' ');
}

export function primaryGradientButton(_isGenZ: boolean): string {
  return 'win-btn';
}

export function mainPageGradient(_mode: AppMode): string {
  return 'bg-[#d4d0c8]';
}

export function progressTrack(_isGenZ: boolean): string {
  return 'win-progress-track';
}

export function progressFill(_isGenZ: boolean): string {
  return 'win-progress-fill';
}
