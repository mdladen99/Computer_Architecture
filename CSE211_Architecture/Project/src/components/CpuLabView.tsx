import React, { useState } from 'react';
import { FastForward, Play, Plus, RotateCcw } from 'lucide-react';
import {
  AddrMode,
  CpuState,
  MODE_LABELS,
  OPCODE_TABLE,
  decodeControlSignals,
  decodeInstruction,
  encodeInstruction,
  parseU8,
  toBin16,
  toBin8,
  toHex16,
  toHex8,
} from '../lib/aluEngine';

interface CpuLabViewProps {
  cpu: CpuState;
  onStepStage: () => void;
  onStepInstruction: () => void;
  onResetCpu: () => void;
  onAppendInstruction: (word: number) => void;
}

export const CpuLabView: React.FC<CpuLabViewProps> = ({
  cpu,
  onStepStage,
  onStepInstruction,
  onResetCpu,
  onAppendInstruction,
}) => {
  const [selectedOpcode, setSelectedOpcode] = useState(1); // ADD
  const [selectedMode, setSelectedMode] = useState<AddrMode>(1); // REG_IMM
  const [immText, setImmText] = useState('20');
  const [rawHex, setRawHex] = useState('0x0914');

  const immVal = parseU8(immText) ?? 0;
  const encodedWord = encodeInstruction(selectedOpcode, selectedMode, immVal);
  const parsedRaw = /^0x[0-9a-f]{1,4}$/i.test(rawHex.trim())
    ? parseInt(rawHex.trim(), 16)
    : encodedWord;
  const decoded = decodeInstruction(parsedRaw);
  const signals = decodeControlSignals(decoded);
  const bin16 = toBin16(decoded.raw);

  const handleEncodeChange = (opcode: number, mode: AddrMode, imm: string) => {
    setSelectedOpcode(opcode);
    setSelectedMode(mode);
    setImmText(imm);
    const val = parseU8(imm) ?? 0;
    setRawHex(toHex16(encodeInstruction(opcode, mode, val)));
  };

  const stageList: Array<'FETCH' | 'DECODE' | 'EXECUTE'> = ['FETCH', 'DECODE', 'EXECUTE'];

  return (
    <div className="space-y-6">
      {/* Custom ISA notice */}
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <h2 className="text-lg font-semibold text-slate-100">CPU Lab: Instruction Decoder, Control Unit &amp; Execution Cycle</h2>
          <p className="text-xs text-slate-400">
            Uses ALU-X’s custom educational 16-bit instruction format (not an industry-standard ISA):
            <span className="font-mono text-sky-300 ml-1">[15:11 Opcode · 5b]</span>
            <span className="font-mono text-amber-300 ml-1">[10:8 Mode · 3b]</span>
            <span className="font-mono text-emerald-300 ml-1">[7:0 Immediate · 8b]</span>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onStepStage}
            disabled={cpu.halted}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Step Stage ({cpu.halted ? 'HALT' : cpu.stage})
          </button>
          <button
            type="button"
            onClick={onStepInstruction}
            disabled={cpu.halted}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-200 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors disabled:opacity-40 cursor-pointer"
          >
            <FastForward className="w-3.5 h-3.5" />
            Full Instr
          </button>
          <button
            type="button"
            onClick={onResetCpu}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-300 bg-[#0b1120] hover:bg-[#162033] border border-[#1f2d45] rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Fetch - Decode - Execute Stage Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stageList.map((st, idx) => {
          const active = !cpu.halted && cpu.stage === st;
          const desc =
            st === 'FETCH'
              ? 'Read 16-bit word from memory[PC] into IR, then increment PC.'
              : st === 'DECODE'
                ? 'Split IR into Opcode, Mode, and Imm8; assert Control Unit signals.'
                : 'Route operands to ALU or Register File; latch RES & Status Flags.';
          return (
            <div
              key={st}
              className={`p-4 rounded-xl border transition-colors ${
                active
                  ? 'bg-sky-500/12 border-sky-400'
                  : 'bg-[#111827] border-[#1f2d45]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-slate-400">Stage {idx + 1}</span>
                {active && <span className="text-xs font-medium text-sky-300">Next Up</span>}
              </div>
              <div className="text-base font-semibold text-slate-100 mb-1">{st}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          );
        })}
      </div>

      <div className="p-3.5 rounded-lg bg-[#0b1120] border border-[#1f2d45] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <span className="text-slate-200">{cpu.lastEvent}</span>
        <span className="text-slate-400 tabular-nums shrink-0">
          Instructions Executed: {cpu.cycles} · Status: {cpu.halted ? 'HALTED' : 'READY'}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Program Memory & Live Registers */}
        <section className="xl:col-span-6 bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-100">Simulated Program Memory</h3>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              PC = {cpu.regs.pc} · IR = {toHex16(cpu.regs.ir)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-[#1f2d45] text-slate-400">
                  <th className="py-2 pr-2 font-medium">Addr</th>
                  <th className="py-2 pr-2 font-medium">Word</th>
                  <th className="py-2 pr-2 font-medium">Disassembly</th>
                  <th className="py-2 font-medium text-right">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#182338]">
                {cpu.memory.map((word, addr) => {
                  const dec = decodeInstruction(word);
                  const isPc = !cpu.halted && addr === cpu.regs.pc;
                  return (
                    <tr
                      key={addr}
                      className={isPc ? 'bg-sky-500/12' : 'hover:bg-[#162033]/50'}
                    >
                      <td className="py-2 pr-2 text-slate-400 tabular-nums">[{addr.toString().padStart(2, '0')}]</td>
                      <td className="py-2 pr-2 text-sky-300 tabular-nums">{toHex16(word)}</td>
                      <td className="py-2 pr-2 text-slate-200">{dec.disassembly}</td>
                      <td className="py-2 text-right font-sans text-sky-300">
                        {isPc ? 'PC →' : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Live CPU Registers Compact Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2 border-t border-[#1f2d45]">
            {[
              { k: 'A', v: toHex8(cpu.regs.regA), d: cpu.regs.regA },
              { k: 'B', v: toHex8(cpu.regs.regB), d: cpu.regs.regB },
              { k: 'ACC', v: toHex8(cpu.regs.acc), d: cpu.regs.acc },
              { k: 'RES', v: toHex8(cpu.regs.result), d: cpu.regs.result },
              { k: 'PC', v: String(cpu.regs.pc), d: cpu.regs.pc },
              { k: 'SR', v: toHex8(cpu.regs.sr.raw), d: cpu.regs.sr.raw },
            ].map((reg) => (
              <div key={reg.k} className="p-2.5 rounded-lg bg-[#0b1120] border border-[#1f2d45] text-center font-mono">
                <div className="text-[11px] text-slate-400">{reg.k}</div>
                <div className="text-sm font-semibold text-slate-100 tabular-nums">{reg.v}</div>
                <div className="text-[10px] text-slate-500 tabular-nums">dec {reg.d}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Opcode Encoder / Decoder + Control Unit */}
        <section className="xl:col-span-6 bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-100">Instruction Encoder &amp; Decoder</h3>
            <button
              type="button"
              onClick={() => onAppendInstruction(decoded.raw)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-sky-300 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Append to Memory
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 text-xs text-slate-400">
              Opcode
              <select
                value={selectedOpcode}
                onChange={(e) => handleEncodeChange(Number(e.target.value), selectedMode, immText)}
                className="w-full px-2.5 py-2 text-xs font-mono text-slate-100 bg-[#0b1120] border border-[#1f2d45] rounded-md focus:outline-none focus:border-sky-400"
              >
                {OPCODE_TABLE.map((name, code) => (
                  <option key={name} value={code}>
                    0x{code.toString(16).toUpperCase().padStart(2, '0')} · {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs text-slate-400">
              Mode
              <select
                value={selectedMode}
                onChange={(e) => handleEncodeChange(selectedOpcode, Number(e.target.value) as AddrMode, immText)}
                className="w-full px-2.5 py-2 text-xs font-mono text-slate-100 bg-[#0b1120] border border-[#1f2d45] rounded-md focus:outline-none focus:border-sky-400"
              >
                {([0, 1, 2, 3] as AddrMode[]).map((m) => (
                  <option key={m} value={m}>
                    {m} · {MODE_LABELS[m]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs text-slate-400">
              Immediate (0–255)
              <input
                type="text"
                value={immText}
                onChange={(e) => handleEncodeChange(selectedOpcode, selectedMode, e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-mono text-slate-100 bg-[#0b1120] border border-[#1f2d45] rounded-md focus:outline-none focus:border-sky-400"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs text-slate-400">
            Raw 16-Bit Hex Word (type any hex instruction such as 0x0914 to decode directly)
            <input
              type="text"
              value={rawHex}
              onChange={(e) => setRawHex(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono text-sky-300 bg-[#0b1120] border border-[#1f2d45] rounded-md focus:outline-none focus:border-sky-400"
            />
          </label>

          {/* Bit Field Breakdown */}
          <div className="p-4 rounded-lg bg-[#0b1120] border border-[#1f2d45] space-y-3 font-mono">
            <div className="grid grid-cols-[5fr_3fr_8fr] gap-2 text-center">
              <div className="p-2 rounded bg-sky-500/15 border border-sky-400/50">
                <div className="text-[10px] text-sky-300">Opcode [15:11]</div>
                <div className="text-sm font-semibold text-sky-100 tracking-wider">{bin16.slice(0, 5)}</div>
                <div className="text-[10px] text-slate-400">{decoded.mnemonic}</div>
              </div>
              <div className="p-2 rounded bg-amber-500/15 border border-amber-400/50">
                <div className="text-[10px] text-amber-300">Mode [10:8]</div>
                <div className="text-sm font-semibold text-amber-100 tracking-wider">{bin16.slice(5, 8)}</div>
                <div className="text-[10px] text-slate-400">mode {decoded.mode}</div>
              </div>
              <div className="p-2 rounded bg-emerald-500/15 border border-emerald-400/50">
                <div className="text-[10px] text-emerald-300">Immediate [7:0]</div>
                <div className="text-sm font-semibold text-emerald-100 tracking-wider">{bin16.slice(8)}</div>
                <div className="text-[10px] text-slate-400">{decoded.imm} · {toHex8(decoded.imm)} · {toBin8(decoded.imm).slice(0, 4)} {toBin8(decoded.imm).slice(4)}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
              <span className="text-slate-400">Decoded Assembly</span>
              <span className="text-emerald-300 font-semibold">{decoded.disassembly}</span>
            </div>
          </div>

          {/* Control Unit Signals Matrix */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-100">Simulated Control Unit Signals</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              {[
                { name: 'MEM_RD', val: signals.memRead ? '1' : '0', active: signals.memRead },
                { name: 'IR_LD', val: signals.irLoad ? '1' : '0', active: signals.irLoad },
                { name: 'PC_INC', val: signals.pcInc ? '1' : '0', active: signals.pcInc },
                { name: 'ALU_EN', val: signals.aluEnable ? '1' : '0', active: signals.aluEnable },
                { name: 'ALU_OP', val: signals.aluOp, active: signals.aluEnable },
                { name: 'SRC_MUX', val: signals.srcMux, active: signals.srcMux === 'IMM8' },
                { name: 'WR_A', val: signals.regWriteA ? '1' : '0', active: signals.regWriteA },
                { name: 'WR_B', val: signals.regWriteB ? '1' : '0', active: signals.regWriteB },
                { name: 'RES_WR', val: signals.resWrite ? '1' : '0', active: signals.resWrite },
                { name: 'FLAG_WR', val: signals.flagWrite ? '1' : '0', active: signals.flagWrite },
                { name: 'HALT', val: signals.halt ? '1' : '0', active: signals.halt },
              ].map((sig) => (
                <div
                  key={sig.name}
                  className={`px-2.5 py-2 rounded-md border flex items-center justify-between gap-2 ${
                    sig.active
                      ? 'bg-sky-500/12 border-sky-400/50 text-sky-200'
                      : 'bg-[#0b1120] border-[#1f2d45] text-slate-500'
                  }`}
                >
                  <span>{sig.name}</span>
                  <span className="font-semibold">{sig.val}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
