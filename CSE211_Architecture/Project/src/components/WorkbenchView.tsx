import React, { useState } from 'react';
import { ArrowLeftRight, Play, RotateCcw } from 'lucide-react';
import {
  ALU_OPS,
  AluCategory,
  AluOp,
  AluOutput,
  RegisterFile,
  getOpMeta,
  toBin16,
  toBin8,
  toHex16,
  toHex8,
  toSigned8,
  u8,
} from '../lib/aluEngine';
import { BitStrip } from './BitStrip';

interface WorkbenchViewProps {
  op: AluOp;
  onSelectOp: (op: AluOp) => void;
  a: number;
  b: number;
  onChangeA: (v: number) => void;
  onChangeB: (v: number) => void;
  carryIn: number;
  onChangeCarryIn: (c: number) => void;
  signedMode: boolean;
  onChangeSignedMode: (s: boolean) => void;
  output: AluOutput;
  regs: RegisterFile;
  onExecuteCommit: () => void;
  onSwapAB: () => void;
  onResetRegs: () => void;
  onApplyPreset: (op: AluOp, a: number, b: number, signedMode: boolean) => void;
}

const CATEGORIES: { id: AluCategory; label: string }[] = [
  { id: 'ARITHMETIC', label: 'Arithmetic' },
  { id: 'LOGIC', label: 'Logical' },
  { id: 'SHIFT_ROTATE', label: 'Shift & Rotate' },
  { id: 'COMPARE', label: 'Compare' },
];

export const WorkbenchView: React.FC<WorkbenchViewProps> = ({
  op,
  onSelectOp,
  a,
  b,
  onChangeA,
  onChangeB,
  carryIn,
  onChangeCarryIn,
  signedMode,
  onChangeSignedMode,
  output,
  regs,
  onExecuteCommit,
  onSwapAB,
  onResetRegs,
  onApplyPreset,
}) => {
  const activeMeta = getOpMeta(op);
  const [selectedCategory, setSelectedCategory] = useState<AluCategory>(activeMeta.category === 'NONE' ? 'ARITHMETIC' : activeMeta.category);

  const visibleOps = ALU_OPS.filter((item) => item.category === selectedCategory);
  const binA = toBin8(output.a);
  const effB = op === 'INC' || op === 'DEC' ? 1 : output.b;
  const binB = toBin8(effB);
  const binRes = toBin8(output.result);

  const handleCategoryClick = (cat: AluCategory) => {
    setSelectedCategory(cat);
    const first = ALU_OPS.find((item) => item.category === cat);
    if (first && activeMeta.category !== cat) {
      onSelectOp(first.op);
    }
  };

  const flagEntries: Array<{ key: 'cf' | 'bf' | 'zf' | 'nf' | 'of'; name: string; label: string }> = [
    { key: 'cf', name: 'CF', label: 'Carry' },
    { key: 'bf', name: 'BF', label: 'Borrow' },
    { key: 'zf', name: 'ZF', label: 'Zero' },
    { key: 'nf', name: 'NF', label: 'Sign' },
    { key: 'of', name: 'OF', label: 'Overflow' },
  ];

  const registerRows = [
    { name: 'REG A', value: regs.regA, width: 8, desc: 'Primary operand' },
    { name: 'REG B', value: regs.regB, width: 8, desc: 'Secondary operand' },
    { name: 'ACC', value: regs.acc, width: 8, desc: 'Accumulator' },
    { name: 'RES', value: regs.result, width: 8, desc: 'ALU output latch' },
    { name: 'PC', value: regs.pc, width: 8, desc: 'Program counter' },
    { name: 'IR', value: regs.ir, width: 16, desc: 'Instruction reg' },
    { name: 'SR', value: regs.sr.raw, width: 8, desc: 'Status flags' },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Main Interactive Stage */}
      <div className="xl:col-span-8 space-y-6">
        {/* Operation Selector */}
        <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#0b1120] border border-[#1f2d45] rounded-lg overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#1e2d47] text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeMeta.category === 'COMPARE' && (
                <div className="flex items-center gap-1 p-0.5 bg-[#0b1120] border border-[#1f2d45] rounded-lg">
                  <button
                    type="button"
                    onClick={() => onChangeSignedMode(false)}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      !signedMode ? 'bg-[#1e2d47] text-sky-300 font-medium' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Unsigned
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSignedMode(true)}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      signedMode ? 'bg-[#1e2d47] text-sky-300 font-medium' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Signed
                  </button>
                </div>
              )}

              {(op === 'RCL' || op === 'RCR') && (
                <button
                  type="button"
                  onClick={() => onChangeCarryIn(carryIn ? 0 : 1)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    carryIn
                      ? 'bg-amber-500/15 border-amber-400/60 text-amber-300'
                      : 'bg-[#0b1120] border-[#1f2d45] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Carry-In: {carryIn}
                </button>
              )}

              <button
                type="button"
                onClick={onExecuteCommit}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Run &amp; Log
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {visibleOps.map((item) => {
              const active = item.op === op;
              return (
                <button
                  key={item.op}
                  type="button"
                  onClick={() => onSelectOp(item.op)}
                  className={`px-3 py-2 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-[#0b1120] border-[#1f2d45] text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {item.label} <span className="text-slate-400 ml-1">{item.symbol}</span>
                </button>
              );
            })}
          </div>

          <p className="text-sm text-slate-300 leading-relaxed pt-1 border-t border-[#1f2d45]">
            <span className="font-mono text-sky-300 mr-2">Opcode {toHex8(activeMeta.opcode)}</span>
            {activeMeta.description}
          </p>
        </section>

        {/* Interactive Bit Inputs */}
        <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-5">
          <BitStrip label="Operand A" value={a} onChange={onChangeA} accent="cyan" />

          <div className="flex items-center justify-between gap-4 border-t border-[#1f2d45] pt-4">
            <span className="text-xs text-slate-400">
              Click any bit cell (D7–D0) to flip 0/1, or enter decimal, signed, hex (0x), or binary (0b).
            </span>
            <button
              type="button"
              onClick={onSwapAB}
              disabled={activeMeta.unary}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Swap A &amp; B
            </button>
          </div>

          <BitStrip
            label={activeMeta.unary ? 'Operand B (unused for unary operation)' : 'Operand B'}
            value={b}
            onChange={onChangeB}
            disabled={activeMeta.unary}
            accent="slate"
          />
        </section>

        {/* Binary Visualization Engine */}
        <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-100">Binary Calculation &amp; Result</h2>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {activeMeta.unary
                ? `${activeMeta.label} (${u8(a)})`
                : `${u8(a)} ${activeMeta.symbol} ${u8(b)}${activeMeta.category === 'COMPARE' ? (signedMode ? ' [signed]' : ' [unsigned]') : ''}`}
            </span>
          </div>

          {output.error ? (
            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/40 text-rose-200 text-sm">
              <strong className="font-semibold">Error — Division by Zero:</strong> {output.errorMsg}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                  <div className="text-xs text-slate-400 mb-1">Unsigned Dec</div>
                  <div className="text-xl font-mono font-semibold text-slate-100 tabular-nums">
                    {activeMeta.category === 'COMPARE' ? (output.compareTrue ? 'TRUE (1)' : 'FALSE (0)') : output.result}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                  <div className="text-xs text-slate-400 mb-1">Signed (2’s Comp)</div>
                  <div className="text-xl font-mono font-semibold text-slate-100 tabular-nums">
                    {activeMeta.category === 'COMPARE'
                      ? output.compareTrue ? '1' : '0'
                      : toSigned8(output.result) >= 0
                        ? `+${toSigned8(output.result)}`
                        : toSigned8(output.result)}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                  <div className="text-xs text-slate-400 mb-1">Hexadecimal</div>
                  <div className="text-xl font-mono font-semibold text-sky-300 tabular-nums">
                    {toHex8(output.result)}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                  <div className="text-xs text-slate-400 mb-1">8-Bit Binary</div>
                  <div className="text-lg font-mono font-semibold text-emerald-300 tabular-nums tracking-wider">
                    {binRes.slice(0, 4)} {binRes.slice(4)}
                  </div>
                </div>
              </div>

              {/* Extra info for MUL and DIV */}
              {op === 'MUL' && (
                <div className="p-4 rounded-lg bg-[#0b1120] border border-[#1f2d45] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-400">Full 16-Bit Product (high byte + low byte)</div>
                    <div className="text-lg font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                      {output.fullProduct} · {toHex16(output.fullProduct)}
                    </div>
                  </div>
                  <div className="text-sm font-mono text-slate-200 tabular-nums tracking-wider">
                    <span className="text-amber-300">{toBin16(output.fullProduct).slice(0, 8)}</span>{' '}
                    <span className="text-emerald-300">{toBin16(output.fullProduct).slice(8)}</span>
                    <div className="text-[11px] text-slate-400 mt-1 text-right">
                      High byte: {output.fullProduct >> 8} · Low 8-bit result: {output.result}
                    </div>
                  </div>
                </div>
              )}

              {op === 'DIV' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                    <div className="text-xs text-slate-400">Quotient (A ÷ B)</div>
                    <div className="text-lg font-mono font-semibold text-emerald-300 tabular-nums mt-0.5">
                      {output.quotient} · {toHex8(output.quotient)} · {toBin8(output.quotient)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                    <div className="text-xs text-slate-400">Remainder (A mod B)</div>
                    <div className="text-lg font-mono font-semibold text-amber-300 tabular-nums mt-0.5">
                      {output.remainder} · {toHex8(output.remainder)} · {toBin8(output.remainder)}
                    </div>
                  </div>
                </div>
              )}

              {/* Bit-level alignment table */}
              <div className="overflow-x-auto">
                <div className="min-w-[460px] p-4 rounded-lg bg-[#0b1120] border border-[#1f2d45] font-mono text-sm">
                  {(op === 'ADD' || op === 'INC') && (
                    <div className="grid grid-cols-[120px_repeat(8,1fr)_72px] gap-1 items-center text-center mb-1.5 text-xs text-amber-300">
                      <span className="text-left text-slate-400">Carry-In</span>
                      {Array.from({ length: 8 }).map((_, idx) => {
                        const bit = 7 - idx;
                        return <span key={bit}>{output.carries[bit]}</span>;
                      })}
                      <span className="text-right">Cout={output.carries[8]}</span>
                    </div>
                  )}

                  {(op === 'SUB' || op === 'DEC') && (
                    <div className="grid grid-cols-[120px_repeat(8,1fr)_72px] gap-1 items-center text-center mb-1.5 text-xs text-amber-300">
                      <span className="text-left text-slate-400">Borrow-In</span>
                      {Array.from({ length: 8 }).map((_, idx) => {
                        const bit = 7 - idx;
                        return <span key={bit}>{output.borrows[bit]}</span>;
                      })}
                      <span className="text-right">Bout={output.borrows[8]}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-[120px_repeat(8,1fr)_72px] gap-1 items-center text-center py-1 text-slate-200">
                    <span className="text-left text-xs text-slate-400">Operand A</span>
                    {binA.split('').map((ch, i) => (
                      <span key={i} className={ch === '1' ? 'text-sky-300 font-semibold' : 'text-slate-500'}>
                        {ch}
                      </span>
                    ))}
                    <span className="text-right text-xs text-slate-400">{toHex8(output.a)}</span>
                  </div>

                  {!activeMeta.unary || op === 'INC' || op === 'DEC' ? (
                    <div className="grid grid-cols-[120px_repeat(8,1fr)_72px] gap-1 items-center text-center py-1 text-slate-200">
                      <span className="text-left text-xs text-slate-400">
                        {activeMeta.symbol} {op === 'INC' || op === 'DEC' ? 'Const 1' : 'Operand B'}
                      </span>
                      {binB.split('').map((ch, i) => (
                        <span key={i} className={ch === '1' ? 'text-slate-100 font-semibold' : 'text-slate-500'}>
                          {ch}
                        </span>
                      ))}
                      <span className="text-right text-xs text-slate-400">{toHex8(effB)}</span>
                    </div>
                  ) : null}

                  <div className="border-t border-[#1f2d45] my-1.5" />

                  <div className="grid grid-cols-[120px_repeat(8,1fr)_72px] gap-1 items-center text-center py-1">
                    <span className="text-left text-xs text-emerald-300 font-semibold">Result</span>
                    {binRes.split('').map((ch, i) => (
                      <span key={i} className={ch === '1' ? 'text-emerald-300 font-semibold' : 'text-slate-500'}>
                        {ch}
                      </span>
                    ))}
                    <span className="text-right text-xs text-emerald-300">{toHex8(output.result)}</span>
                  </div>

                  {activeMeta.category === 'SHIFT_ROTATE' && (
                    <div className="mt-2 pt-2 border-t border-[#1f2d45] text-xs text-slate-300 flex items-center justify-between">
                      <span>Bit shifted / rotated out into CF</span>
                      <span className="font-semibold text-amber-300">CF ← {output.bitOut}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Live Status Flag Register */}
        <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-100">Live Status Flag Register (SR)</h2>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              Packed SR: {toHex8(output.flags.raw)} · {toBin8(output.flags.raw)}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {flagEntries.map((flag) => {
              const defined = output.flags.defined[flag.key];
              const val = output.flags[flag.key];
              return (
                <div
                  key={flag.key}
                  className={`p-3 rounded-lg border transition-colors ${
                    !defined
                      ? 'bg-[#0b1120] border-[#1f2d45] text-slate-500'
                      : val === 1
                        ? flag.key === 'of' || flag.key === 'bf'
                          ? 'bg-amber-500/12 border-amber-400/60 text-amber-200'
                          : 'bg-emerald-500/12 border-emerald-400/60 text-emerald-200'
                        : 'bg-[#0b1120] border-[#1f2d45] text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-semibold">{flag.name}</span>
                    <span className="text-[11px] text-slate-400">{defined ? flag.label : 'N/A'}</span>
                  </div>
                  <div className="text-2xl font-mono font-semibold tabular-nums">
                    {defined ? val : '—'}
                  </div>
                  <div className="text-[11px] mt-1 leading-snug text-slate-400">
                    {output.flags.reasons[flag.key]}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-400">
            Carry (CF) detects unsigned overflow beyond 0–255; Overflow (OF) detects signed two’s-complement overflow outside −128 to +127. Flags marked N/A are undefined for the current operation.
          </p>
        </section>
      </div>

      {/* Right Rail: Registers & Presets */}
      <aside className="xl:col-span-4 space-y-6">
        <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-100">Register File</h2>
            <button
              type="button"
              onClick={onResetRegs}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1f2d45] text-slate-400">
                  <th className="py-2 pr-2 font-medium">Reg</th>
                  <th className="py-2 pr-2 font-medium">Hex</th>
                  <th className="py-2 pr-2 font-medium text-right">Dec</th>
                  <th className="py-2 font-medium text-right">Binary</th>
                </tr>
              </thead>
              <tbody className="font-mono divide-y divide-[#182338]">
                {registerRows.map((row) => (
                  <tr key={row.name} className="hover:bg-[#162033]/60 transition-colors">
                    <td className="py-2.5 pr-2">
                      <div className="text-slate-100 font-semibold">{row.name}</div>
                      <div className="font-sans text-[11px] text-slate-400">{row.desc}</div>
                    </td>
                    <td className="py-2.5 pr-2 text-sky-300 tabular-nums">
                      {row.width === 16 ? toHex16(row.value) : toHex8(row.value)}
                    </td>
                    <td className="py-2.5 pr-2 text-right text-slate-200 tabular-nums">
                      {row.width === 16 ? '—' : row.value}
                    </td>
                    <td className="py-2.5 text-right text-slate-300 tabular-nums tracking-wide">
                      {row.width === 16
                        ? `${toBin16(row.value).slice(0, 8)} ${toBin16(row.value).slice(8)}`
                        : toBin8(row.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-100">Quick Edge-Case Presets</h2>
          <p className="text-xs text-slate-400">
            Load classic 8-bit boundary cases to see flags and binary propagation in action.
          </p>
          <div className="space-y-2">
            {[
              { label: 'Carry without Signed Overflow', detail: 'ADD 200 + 100', op: 'ADD' as AluOp, a: 200, b: 100, s: false },
              { label: 'Signed Overflow without Carry', detail: 'ADD 120 + 20', op: 'ADD' as AluOp, a: 120, b: 20, s: true },
              { label: 'Subtraction with Borrow', detail: 'SUB 10 − 25', op: 'SUB' as AluOp, a: 10, b: 25, s: false },
              { label: '16-Bit Multiplication', detail: 'MUL 20 × 15', op: 'MUL' as AluOp, a: 20, b: 15, s: false },
              { label: 'Division by Zero Guard', detail: 'DIV 47 ÷ 0', op: 'DIV' as AluOp, a: 47, b: 0, s: false },
              { label: 'Signed vs Unsigned Compare', detail: 'LT −10 (246) < 5', op: 'CMP_LT' as AluOp, a: 246, b: 5, s: true },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  const meta = getOpMeta(preset.op);
                  setSelectedCategory(meta.category === 'NONE' ? 'ARITHMETIC' : meta.category);
                  onApplyPreset(preset.op, preset.a, preset.b, preset.s);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left rounded-lg bg-[#0b1120] border border-[#1f2d45] hover:border-sky-400/70 transition-colors cursor-pointer"
              >
                <span className="text-xs font-medium text-slate-200">{preset.label}</span>
                <span className="text-xs font-mono text-sky-300 whitespace-nowrap">{preset.detail}</span>
              </button>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
};
