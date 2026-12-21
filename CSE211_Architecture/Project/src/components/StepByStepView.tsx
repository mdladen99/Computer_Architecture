import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import {
  AluOp,
  executeAlu,
  getOpMeta,
  toBin16,
  toBin8,
  toHex8,
  u8,
} from '../lib/aluEngine';

interface StepItem {
  title: string;
  detail: string;
  highlightBit?: number;
  equation?: string;
}

interface StepByStepViewProps {
  op: AluOp;
  a: number;
  b: number;
  onSelectOp: (op: AluOp) => void;
}

export const StepByStepView: React.FC<StepByStepViewProps> = ({ op, a, b, onSelectOp }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const output = useMemo(() => executeAlu(op, a, b, 0, false), [op, a, b]);
  const meta = getOpMeta(op);

  const steps: StepItem[] = useMemo(() => {
    const binA = toBin8(a);
    const binB = toBin8(b);
    const list: StepItem[] = [];

    if (op === 'ADD' || op === 'INC') {
      const rhs = op === 'INC' ? 1 : b;
      const rhsBin = toBin8(rhs);
      list.push({
        title: 'Initialize Ripple-Carry Adder',
        detail: `Start at the Least Significant Bit (D0) with carry-in Cin = 0. Adding ${u8(a)} (${binA}) + ${u8(rhs)} (${rhsBin}).`,
        equation: `Cin[0] = 0`,
      });
      for (let bit = 0; bit < 8; bit++) {
        const ba = (u8(a) >> bit) & 1;
        const bb = (u8(rhs) >> bit) & 1;
        const cin = output.carries[bit];
        const cout = output.carries[bit + 1];
        const sum = (output.result >> bit) & 1;
        list.push({
          title: `Bit Slice D${bit}`,
          highlightBit: bit,
          detail: `Full Adder combines A[D${bit}]=${ba}, B[D${bit}]=${bb}, and Cin=${cin}. Sum bit becomes ${sum}; Carry-out ${cout} propagates to D${bit + 1}.`,
          equation: `${ba} + ${bb} + ${cin} = ${sum + cout * 2}  ->  Sum = ${sum}, Cout = ${cout}`,
        });
      }
      list.push({
        title: 'Finalize Result & Flags',
        detail: `Result is ${output.result} (${toHex8(output.result)} / ${toBin8(output.result)}). CF=${output.flags.cf}, ZF=${output.flags.zf}, NF=${output.flags.nf}, OF=${output.flags.of}.`,
      });
      return list;
    }

    if (op === 'SUB' || op === 'DEC') {
      const rhs = op === 'DEC' ? 1 : b;
      const invB = u8(~rhs);
      const twosB = u8(invB + 1);
      list.push({
        title: 'Two’s-Complement Concept',
        detail: `Hardware subtracts ${rhs} by computing A + (~B + 1). Inverting ${toBin8(rhs)} gives ${toBin8(invB)}; adding 1 gives ${toBin8(twosB)}.`,
        equation: `${u8(a)} − ${u8(rhs)} ≡ ${u8(a)} + ${twosB} (mod 256)`,
      });
      for (let bit = 0; bit < 8; bit++) {
        const ba = (u8(a) >> bit) & 1;
        const bb = (u8(rhs) >> bit) & 1;
        const bin = output.borrows[bit];
        const bout = output.borrows[bit + 1];
        const diff = (output.result >> bit) & 1;
        list.push({
          title: `Bit Slice D${bit}`,
          highlightBit: bit,
          detail: `Evaluate A[D${bit}]=${ba} − B[D${bit}]=${bb} − BorrowIn=${bin}. ${bout ? 'Borrow 2 from next bit.' : 'No borrow needed.'}`,
          equation: `Diff = ${diff}, BorrowOut = ${bout}`,
        });
      }
      list.push({
        title: 'Finalize Result & Borrow Flag',
        detail: `Final 8-bit result is ${output.result} (${toHex8(output.result)}). BF=${output.flags.bf}, CF=${output.flags.cf}, ZF=${output.flags.zf}, NF=${output.flags.nf}, OF=${output.flags.of}.`,
      });
      return list;
    }

    if (op === 'MUL') {
      list.push({
        title: 'Shift-and-Add Setup',
        detail: `Multiply ${u8(a)} (${binA}) × ${u8(b)} (${binB}) using 8 partial products summed into a 16-bit accumulator.`,
      });
      let accum = 0;
      for (let bit = 0; bit < 8; bit++) {
        const mb = (u8(b) >> bit) & 1;
        const partial = mb ? u8(a) << bit : 0;
        accum += partial;
        list.push({
          title: `Multiplier Bit D${bit} = ${mb}`,
          highlightBit: bit,
          detail: mb
            ? `Bit D${bit} of B is 1, so add A << ${bit} (${partial}) to accumulator.`
            : `Bit D${bit} of B is 0, so partial product is 0.`,
          equation: `Partial = ${partial}  |  Running Sum = ${accum} (0x${accum.toString(16).toUpperCase().padStart(4, '0')})`,
        });
      }
      list.push({
        title: 'Split 16-Bit Product',
        detail: `Full product is ${output.fullProduct} (${toBin16(output.fullProduct)}). Low 8-bit result = ${output.result}, CF = ${output.flags.cf}.`,
      });
      return list;
    }

    if (op === 'DIV') {
      if (u8(b) === 0) {
        return [
          {
            title: 'Divide-by-Zero Guard Triggered',
            detail: 'Divisor B is 0. Division is undefined and halted safely before shifting/subtracting.',
          },
        ];
      }
      list.push({
        title: 'Unsigned Division Setup',
        detail: `Compute ${u8(a)} ÷ ${u8(b)} by determining how many times ${u8(b)} fits into ${u8(a)}.`,
      });
      const maxSteps = Math.min(output.quotient, 8);
      for (let i = 1; i <= maxSteps; i++) {
        list.push({
          title: `Subtraction Step ${i}`,
          detail: `Subtract divisor ${u8(b)} from remaining dividend.`,
          equation: `${u8(a) - (i - 1) * u8(b)} − ${u8(b)} = ${u8(a) - i * u8(b)}  (Quotient = ${i})`,
        });
      }
      if (output.quotient > 8) {
        list.push({
          title: `Intermediate Steps (${output.quotient - 8} more)`,
          detail: `Repeated subtraction continues until remainder is less than ${u8(b)}.`,
        });
      }
      list.push({
        title: 'Final Quotient & Remainder',
        detail: `Quotient = ${output.quotient} (${toHex8(output.quotient)}), Remainder = ${output.remainder} (${toHex8(output.remainder)}).`,
      });
      return list;
    }

    // Logic or shift or compare
    list.push({
      title: `Prepare ${meta.label}`,
      detail: meta.description,
    });
    for (let bit = 0; bit < 8; bit++) {
      const ba = (u8(a) >> bit) & 1;
      const bb = (u8(b) >> bit) & 1;
      const br = (output.result >> bit) & 1;
      list.push({
        title: `Bit Position D${bit}`,
        highlightBit: bit,
        detail: meta.unary
          ? `Input bit A[D${bit}]=${ba} transforms to Result[D${bit}]=${br}.`
          : `Pair A[D${bit}]=${ba} ${meta.symbol} B[D${bit}]=${bb} evaluates to Result[D${bit}]=${br}.`,
      });
    }
    list.push({
      title: 'Execution Complete',
      detail: `Result = ${output.result} (${toHex8(output.result)} / ${toBin8(output.result)}).`,
    });
    return list;
  }, [a, b, op, output, meta]);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [op, a, b]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStepIndex((prev) => Math.min(prev + 1, steps.length - 1)), 850);
    return () => window.clearTimeout(id);
  }, [playing, stepIndex, steps.length]);

  const current = steps[stepIndex] ?? steps[0];
  const binA = toBin8(a);
  const binB = toBin8(b);
  const binR = toBin8(output.result);

  return (
    <div className="space-y-6">
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-100">Step-by-Step Execution Mode</h2>
          <p className="text-xs text-slate-400">
            Walk through carry propagation, two’s-complement borrows, partial products, or bitwise evaluations one step at a time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ADD', 'SUB', 'MUL', 'DIV', 'XOR'] as AluOp[]).map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => onSelectOp(choice)}
              className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                op === choice
                  ? 'bg-sky-500/15 border-sky-400 text-sky-200 font-semibold'
                  : 'bg-[#0b1120] border-[#1f2d45] text-slate-300 hover:border-slate-500'
              }`}
            >
              {choice}
            </button>
          ))}
        </div>
      </div>

      {/* Bit Strip Highlight */}
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
        <div className="overflow-x-auto">
          <div className="min-w-[460px] grid grid-cols-[110px_repeat(8,1fr)] gap-1.5 items-center font-mono text-center">
            <div className="text-left text-xs text-slate-400">Bit Index</div>
            {Array.from({ length: 8 }).map((_, idx) => {
              const bit = 7 - idx;
              const active = current?.highlightBit === bit;
              return (
                <div
                  key={bit}
                  className={`py-1 text-xs rounded ${
                    active ? 'bg-sky-500/20 text-sky-300 font-semibold' : 'text-slate-500'
                  }`}
                >
                  D{bit}
                </div>
              );
            })}

            <div className="text-left text-xs text-slate-400">Operand A</div>
            {binA.split('').map((ch, idx) => {
              const bit = 7 - idx;
              const active = current?.highlightBit === bit;
              return (
                <div
                  key={idx}
                  className={`py-2 rounded border text-sm ${
                    active
                      ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-semibold'
                      : 'bg-[#0b1120] border-[#1f2d45] text-slate-300'
                  }`}
                >
                  {ch}
                </div>
              );
            })}

            {!meta.unary && (
              <>
                <div className="text-left text-xs text-slate-400">Operand B</div>
                {binB.split('').map((ch, idx) => {
                  const bit = 7 - idx;
                  const active = current?.highlightBit === bit;
                  return (
                    <div
                      key={idx}
                      className={`py-2 rounded border text-sm ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-semibold'
                          : 'bg-[#0b1120] border-[#1f2d45] text-slate-300'
                      }`}
                    >
                      {ch}
                    </div>
                  );
                })}
              </>
            )}

            <div className="text-left text-xs text-emerald-300 font-medium">Result</div>
            {binR.split('').map((ch, idx) => {
              const bit = 7 - idx;
              const active = current?.highlightBit === bit;
              const computed = current?.highlightBit === undefined ? stepIndex > 0 : bit <= current.highlightBit;
              return (
                <div
                  key={idx}
                  className={`py-2 rounded border text-sm ${
                    active
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-semibold'
                      : computed
                        ? 'bg-[#0b1120] border-[#1f2d45] text-emerald-300'
                        : 'bg-[#0b1120] border-[#1f2d45] text-slate-600'
                  }`}
                >
                  {computed ? ch : '·'}
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Step Annotation */}
        <div className="p-4 rounded-lg bg-[#0b1120] border border-[#1f2d45] space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 font-mono">
            <span>Step {stepIndex + 1} of {steps.length}</span>
            <span>{meta.label} · A={u8(a)} · B={u8(b)}</span>
          </div>
          <h3 className="text-base font-semibold text-slate-100">{current?.title}</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{current?.detail}</p>
          {current?.equation && (
            <div className="text-sm font-mono text-sky-300 pt-1">{current.equation}</div>
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIndex((i) => Math.max(0, i - 1));
              }}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs text-slate-200 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
              disabled={stepIndex >= steps.length - 1}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs text-slate-200 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIndex(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-300 bg-[#0b1120] hover:bg-[#162033] border border-[#1f2d45] rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>
        </div>
      </div>
    </div>
  );
};
