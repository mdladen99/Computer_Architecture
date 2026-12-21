import React, { useState } from 'react';
import {
  ARCHITECTURE_BLOCKS,
  AluOutput,
  RegisterFile,
  getOpMeta,
  toBin8,
  toHex8,
} from '../lib/aluEngine';

interface ArchitectureViewProps {
  regs: RegisterFile;
  output: AluOutput;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ regs, output }) => {
  const [selectedBlockId, setSelectedBlockId] = useState('control');
  const [faA, setFaA] = useState(1);
  const [faB, setFaB] = useState(1);
  const [faCin, setFaCin] = useState(0);

  const selectedBlock = ARCHITECTURE_BLOCKS.find((b) => b.id === selectedBlockId) ?? ARCHITECTURE_BLOCKS[0];
  const meta = getOpMeta(output.op);

  const faSum = faA ^ faB ^ faCin;
  const faCout = (faA & faB) | (faCin & (faA ^ faB));

  const blockClass = (id: string) =>
    selectedBlockId === id ? 'cursor-pointer stroke-[#38bdf8]' : 'cursor-pointer stroke-[#2d4061] hover:stroke-[#38bdf8]';

  return (
    <div className="space-y-6">
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-1">
        <h2 className="text-lg font-semibold text-slate-100">ALU Datapath Architecture Explorer</h2>
        <p className="text-xs text-slate-400">
          Live conceptual block diagram connected to your active simulator values. Click any block to inspect its hardware role.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Interactive SVG Datapath */}
        <section className="xl:col-span-8 bg-[#111827] border border-[#1f2d45] rounded-xl p-5 overflow-x-auto">
          <svg
            viewBox="0 0 760 470"
            className="w-full min-w-[600px] h-auto select-none"
            role="img"
            aria-label="ALU-X Datapath Schematic"
          >
            <defs>
              <marker id="arrowCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Connecting Bus Lines */}
            <path d="M 190 95 L 190 215 L 270 215" fill="none" stroke="#38bdf8" strokeWidth="2.5" className="bus-flow" markerEnd="url(#arrowCyan)" />
            <path d="M 550 95 L 550 145" fill="none" stroke="#38bdf8" strokeWidth="2.5" className="bus-flow" markerEnd="url(#arrowCyan)" />
            <path d="M 550 205 L 550 215 L 490 215" fill="none" stroke="#38bdf8" strokeWidth="2.5" className="bus-flow" markerEnd="url(#arrowCyan)" />
            <path d="M 380 140 L 380 185" fill="none" stroke="#f59e0b" strokeWidth="2" markerEnd="url(#arrowCyan)" />
            <path d="M 465 110 L 500 165" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M 380 285 L 380 320" fill="none" stroke="#38bdf8" strokeWidth="2.5" className="bus-flow" markerEnd="url(#arrowCyan)" />
            <path d="M 380 378 L 380 402" fill="none" stroke="#38bdf8" strokeWidth="2.5" className="bus-flow" markerEnd="url(#arrowCyan)" />

            {/* Input A Register */}
            <g onClick={() => setSelectedBlockId('regA')}>
              <rect x="95" y="30" width="190" height="65" rx="8" fill="#0b1120" strokeWidth="2" className={blockClass('regA')} />
              <text x="190" y="56" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="600">Input A Register</text>
              <text x="190" y="78" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="JetBrains Mono">
                {output.a} · {toHex8(output.a)} · {toBin8(output.a)}
              </text>
            </g>

            {/* Input B Register */}
            <g onClick={() => setSelectedBlockId('regB')}>
              <rect x="455" y="30" width="190" height="65" rx="8" fill="#0b1120" strokeWidth="2" className={blockClass('regB')} />
              <text x="550" y="56" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="600">Input B Register</text>
              <text x="550" y="78" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="JetBrains Mono">
                {output.b} · {toHex8(output.b)} · {toBin8(output.b)}
              </text>
            </g>

            {/* Control Unit / Opcode Decoder */}
            <g onClick={() => setSelectedBlockId('control')}>
              <rect x="295" y="80" width="170" height="60" rx="8" fill="#162033" strokeWidth="2" className={blockClass('control')} />
              <text x="380" y="106" textAnchor="middle" fill="#f59e0b" fontSize="12" fontWeight="600">Control Unit / Decoder</text>
              <text x="380" y="125" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="JetBrains Mono">
                {meta.label} ({toHex8(meta.opcode)})
              </text>
            </g>

            {/* Multiplexer */}
            <g onClick={() => setSelectedBlockId('mux')}>
              <rect x="485" y="145" width="130" height="58" rx="8" fill="#0b1120" strokeWidth="2" className={blockClass('mux')} />
              <text x="550" y="170" textAnchor="middle" fill="#f1f5f9" fontSize="12" fontWeight="600">MUX (B / Imm)</text>
              <text x="550" y="189" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono">
                SRC: REG_B
              </text>
            </g>

            {/* ALU Core */}
            <g onClick={() => setSelectedBlockId('gates')}>
              <rect x="270" y="185" width="220" height="100" rx="10" fill="#0f2338" strokeWidth="2.5" className={blockClass('gates')} />
              <text x="380" y="212" textAnchor="middle" fill="#e0f2fe" fontSize="14" fontWeight="700">8-Bit ALU Core</text>
              <text x="380" y="233" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="JetBrains Mono">
                Arithmetic · Logic · Shift · Compare
              </text>
              <text x="380" y="256" textAnchor="middle" fill="#38bdf8" fontSize="12" fontFamily="JetBrains Mono">
                Active: {meta.label} ({meta.symbol})
              </text>
            </g>

            {/* Result Register */}
            <g onClick={() => setSelectedBlockId('result')}>
              <rect x="260" y="320" width="240" height="58" rx="8" fill="#0b1120" strokeWidth="2" className={blockClass('result')} />
              <text x="380" y="344" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="600">Result Register / ACC</text>
              <text x="380" y="365" textAnchor="middle" fill="#34d399" fontSize="12" fontFamily="JetBrains Mono">
                {output.error ? 'ERROR (DIV/0)' : `${output.result} · ${toHex8(output.result)} · ${toBin8(output.result)}`}
              </text>
            </g>

            {/* Status Flag Register */}
            <g onClick={() => setSelectedBlockId('flags')}>
              <rect x="220" y="402" width="320" height="56" rx="8" fill="#0b1120" strokeWidth="2" className={blockClass('flags')} />
              <text x="380" y="424" textAnchor="middle" fill="#f1f5f9" fontSize="12" fontWeight="600">Status Flag Register (SR)</text>
              <text x="380" y="445" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="JetBrains Mono">
                CF:{output.flags.defined.cf ? output.flags.cf : '-'}  BF:{output.flags.defined.bf ? output.flags.bf : '-'}  ZF:{output.flags.zf}  NF:{output.flags.nf}  OF:{output.flags.defined.of ? output.flags.of : '-'}
              </text>
            </g>

            {/* Live Bus Labels */}
            <text x="180" y="160" textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">8-bit Bus A</text>
            <text x="562" y="124" textAnchor="start" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">8-bit Bus B</text>
            <text x="72" y="448" textAnchor="start" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono">PC={regs.pc} · IR={toHex8(regs.ir & 0xff)}</text>
          </svg>
        </section>

        {/* Component Inspector + Interactive 1-Bit Full Adder */}
        <aside className="xl:col-span-4 space-y-6">
          <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-100">{selectedBlock.name}</h3>
            <p className="text-sm text-sky-300 leading-relaxed">{selectedBlock.role}</p>
            <p className="text-xs text-slate-300 leading-relaxed">{selectedBlock.detail}</p>

            <div className="pt-3 border-t border-[#1f2d45] flex flex-wrap gap-1.5">
              {ARCHITECTURE_BLOCKS.map((blk) => (
                <button
                  key={blk.id}
                  type="button"
                  onClick={() => setSelectedBlockId(blk.id)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                    blk.id === selectedBlockId
                      ? 'bg-sky-500/15 border-sky-400 text-sky-200'
                      : 'bg-[#0b1120] border-[#1f2d45] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {blk.name}
                </button>
              ))}
            </div>
          </section>

          <section className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Interactive 1-Bit Full Adder</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Eight chained copies build the 8-bit ripple-carry adder used for ADD and SUB.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Bit A', val: faA, toggle: () => setFaA((v) => (v ? 0 : 1)) },
                { label: 'Bit B', val: faB, toggle: () => setFaB((v) => (v ? 0 : 1)) },
                { label: 'Carry-In', val: faCin, toggle: () => setFaCin((v) => (v ? 0 : 1)) },
              ].map((inp) => (
                <button
                  key={inp.label}
                  type="button"
                  onClick={inp.toggle}
                  className={`p-3 rounded-lg border font-mono text-center transition-colors cursor-pointer ${
                    inp.val
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-[#0b1120] border-[#1f2d45] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="text-[11px] font-sans text-slate-400 mb-1">{inp.label}</div>
                  <div className="text-xl font-semibold tabular-nums">{inp.val}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-center">
              <div className="p-3 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                <div className="text-[11px] font-sans text-slate-400">Sum (A ⊕ B ⊕ Cin)</div>
                <div className="text-2xl font-semibold text-emerald-300 tabular-nums mt-0.5">{faSum}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0b1120] border border-[#1f2d45]">
                <div className="text-[11px] font-sans text-slate-400">Carry-Out (Cout)</div>
                <div className="text-2xl font-semibold text-amber-300 tabular-nums mt-0.5">{faCout}</div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
