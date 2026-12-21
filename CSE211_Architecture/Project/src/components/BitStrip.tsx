import React, { useEffect, useState } from 'react';
import { parseU8, toBin8, toHex8, toSigned8, u8 } from '../lib/aluEngine';

interface BitStripProps {
  label: string;
  value: number;
  onChange: (nextVal: number) => void;
  disabled?: boolean;
  accent?: 'cyan' | 'slate';
}

const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];

export const BitStrip: React.FC<BitStripProps> = ({
  label,
  value,
  onChange,
  disabled = false,
  accent = 'cyan',
}) => {
  const [textInput, setTextInput] = useState(String(u8(value)));
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    setTextInput(String(u8(value)));
    setInputError(null);
  }, [value]);

  const handleToggleBit = (bitIndex: number) => {
    if (disabled) return;
    onChange(u8(value ^ (1 << bitIndex)));
  };

  const handleTextChange = (raw: string) => {
    setTextInput(raw);
    const parsed = parseU8(raw);
    if (parsed === null) {
      setInputError('Use 0–255, −128..−1, 0xHH, or 0b…');
    } else {
      setInputError(null);
      onChange(parsed);
    }
  };

  const bin = toBin8(value);
  const signedVal = toSigned8(value);

  return (
    <div className={disabled ? 'opacity-45 transition-opacity' : 'transition-opacity'}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm font-semibold text-slate-100 whitespace-nowrap">{label}</span>
          <span className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap">
            Dec {u8(value)} · Signed {signedVal >= 0 ? `+${signedVal}` : signedVal} · {toHex8(value)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={textInput}
            disabled={disabled}
            onChange={(e) => handleTextChange(e.target.value)}
            aria-label={`${label} numeric input`}
            placeholder="0..255 or 0xFF"
            className="w-28 px-2.5 py-1.5 text-xs font-mono text-slate-100 bg-[#0b1120] border border-[#1f2d45] rounded-md focus:outline-none focus:border-sky-400 transition-colors"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(0)}
            className="px-2.5 py-1.5 text-xs text-slate-300 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            Zero
          </button>
        </div>
      </div>

      {inputError && (
        <p className="text-xs text-rose-400 mb-2">Invalid input: {inputError}</p>
      )}

      <div className="grid grid-cols-8 gap-1.5">
        {WEIGHTS.map((weight, idx) => {
          const bitPos = 7 - idx;
          const isOne = bin[idx] === '1';
          const activeClasses =
            accent === 'cyan'
              ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
              : 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200';
          return (
            <button
              key={bitPos}
              type="button"
              disabled={disabled}
              onClick={() => handleToggleBit(bitPos)}
              aria-label={`Toggle ${label} bit D${bitPos}`}
              className={`flex flex-col items-center justify-center py-2 rounded-md border font-mono transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                isOne
                  ? activeClasses
                  : 'bg-[#0b1120] border-[#1f2d45] text-slate-400 hover:border-slate-500 hover:text-slate-200'
              }`}
            >
              <span className="text-[10px] text-slate-400 leading-none mb-1">D{bitPos}</span>
              <span className="text-base font-semibold leading-none tabular-nums">{bin[idx]}</span>
              <span className="text-[10px] text-slate-500 leading-none mt-1 tabular-nums">{weight}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
