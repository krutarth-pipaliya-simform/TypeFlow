import { useResultsStore } from '../store/useResultsStore';

const KEYBOARD_ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
  ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
  ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
  ['Space'],
];

function getKeyColor(errorCount: number, maxErrors: number) {
  if (errorCount === 0) return 'bg-surface-900 border-slate-800 text-slate-400';

  // Calculate severity from 0 to 1
  const severity = maxErrors > 0 ? errorCount / maxErrors : 0;

  if (severity < 0.3) return 'bg-yellow-900/50 border-yellow-700/50 text-yellow-200';
  if (severity < 0.7) return 'bg-orange-900/50 border-orange-700/50 text-orange-200';
  return 'bg-red-900/80 border-red-700/50 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
}

function getKeyWidth(key: string) {
  switch (key) {
    case 'Backspace':
      return 'w-24';
    case 'Tab':
      return 'w-20';
    case '\\':
      return 'w-16';
    case 'Caps':
      return 'w-24';
    case 'Enter':
      return 'w-24';
    case 'Shift':
      return 'w-28';
    case 'Space':
      return 'w-96';
    default:
      return 'w-12';
  }
}

interface KeyboardHeatmapProps {
  customMistypedKeys?: Record<string, number>;
}

export function KeyboardHeatmap({ customMistypedKeys }: KeyboardHeatmapProps = {}) {
  const { currentResult } = useResultsStore();

  const mistyped = customMistypedKeys || currentResult?.mistypedKeys;

  if (!mistyped) return null;

  const maxErrors = Math.max(0, ...Object.values(mistyped));

  return (
    <div className="w-full bg-surface-900/30 border border-slate-800/50 rounded-3xl p-8 overflow-x-auto">
      <div className="min-w-[800px] flex flex-col gap-2 items-center">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-2 w-full justify-center">
            {row.map((key, keyIndex) => {
              // Convert display key to match stored keystroke format
              const searchKey = key === 'Space' ? ' ' : key.toLowerCase();
              const errorCount = mistyped[searchKey] || 0;
              const colorClass = getKeyColor(errorCount, maxErrors);
              const widthClass = getKeyWidth(key);

              return (
                <div
                  key={`${key}-${keyIndex}`}
                  className={`
                    h-12 ${widthClass} ${colorClass}
                    rounded-lg border flex items-center justify-center font-mono text-sm
                    transition-all duration-300 relative group
                  `}
                >
                  {key}

                  {/* Tooltip for errors */}
                  {errorCount > 0 && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-surface-950 border border-slate-700 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                      {errorCount} errors
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
