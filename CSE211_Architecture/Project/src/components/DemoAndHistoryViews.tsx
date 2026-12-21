import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Pause, Play, Trash2 } from 'lucide-react';
import {
  AluCategory,
  DEMO_SCENARIOS,
  DemoScenario,
  HistoryEntry,
  executeAlu,
  toBin8,
  toHex8,
} from '../lib/aluEngine';

interface DemoModeViewProps {
  onLoadScenario: (scenario: DemoScenario) => void;
}

export const DemoModeView: React.FC<DemoModeViewProps> = ({ onLoadScenario }) => {
  const [autoRunning, setAutoRunning] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (!autoRunning) return;
    onLoadScenario(DEMO_SCENARIOS[activeIdx]);
    const id = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % DEMO_SCENARIOS.length);
    }, 1800);
    return () => window.clearTimeout(id);
  }, [autoRunning, activeIdx, onLoadScenario]);

  const activeScenario = DEMO_SCENARIOS[activeIdx];
  const preview = executeAlu(
    activeScenario.op,
    activeScenario.a,
    activeScenario.b,
    activeScenario.carryIn ?? 0,
    activeScenario.signedMode
  );

  return (
    <div className="space-y-6">
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-100">Automated Demonstration Mode</h2>
          <p className="text-xs text-slate-400">
            Explore 11 preconfigured computer architecture scenarios without manually typing operands.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAutoRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors cursor-pointer"
        >
          {autoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {autoRunning ? 'Stop Tour' : 'Run Auto Tour'}
        </button>
      </div>

      {/* Spotlight Preview */}
      <div className="bg-[#111827] border border-sky-400/40 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-mono text-sky-300">
            Scenario {activeIdx + 1} / {DEMO_SCENARIOS.length} · {activeScenario.op}
          </div>
          <h3 className="text-base font-semibold text-slate-100">{activeScenario.title}</h3>
          <p className="text-sm text-slate-300">{activeScenario.summary}</p>
        </div>
        <div className="font-mono text-sm text-right tabular-nums">
          <div className="text-slate-400 text-xs">
            A={activeScenario.a} · B={activeScenario.b}
          </div>
          <div className="text-emerald-300 font-semibold text-lg">
            {preview.result} ({toHex8(preview.result)})
          </div>
          <div className="text-xs text-slate-400">{toBin8(preview.result)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {DEMO_SCENARIOS.map((sc, idx) => {
          const res = executeAlu(sc.op, sc.a, sc.b, 0, sc.signedMode);
          const active = idx === activeIdx;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setAutoRunning(false);
                setActiveIdx(idx);
                onLoadScenario(sc);
              }}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#162033] border-sky-400'
                  : 'bg-[#111827] border-[#1f2d45] hover:border-slate-500'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-mono text-sky-300">{sc.op}</span>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {sc.a}, {sc.b} → {res.result}
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-100 mb-1 flex items-center justify-between">
                <span>{sc.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{sc.summary}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface HistoryViewProps {
  entries: HistoryEntry[];
  onClear: () => void;
  onReplay: (entry: HistoryEntry) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ entries, onClear, onReplay }) => {
  const [filter, setFilter] = useState<'ALL' | AluCategory>('ALL');

  const counts = {
    total: entries.length,
    arith: entries.filter((e) => e.category === 'ARITHMETIC').length,
    logic: entries.filter((e) => e.category === 'LOGIC').length,
    shift: entries.filter((e) => e.category === 'SHIFT_ROTATE').length,
    compare: entries.filter((e) => e.category === 'COMPARE').length,
  };

  const filtered = filter === 'ALL' ? entries : entries.filter((e) => e.category === filter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total Ops', val: counts.total },
          { label: 'Arithmetic', val: counts.arith },
          { label: 'Logical', val: counts.logic },
          { label: 'Shift / Rotate', val: counts.shift },
          { label: 'Comparisons', val: counts.compare },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#111827] border border-[#1f2d45] rounded-xl p-4">
            <div className="text-xs text-slate-400">{stat.label}</div>
            <div className="text-2xl font-mono font-semibold text-slate-100 tabular-nums mt-1">
              {stat.val}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#0b1120] border border-[#1f2d45] rounded-lg overflow-x-auto">
            {(['ALL', 'ARITHMETIC', 'LOGIC', 'SHIFT_ROTATE', 'COMPARE'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filter === cat ? 'bg-[#1e2d47] text-sky-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat === 'ALL' ? 'All' : cat === 'SHIFT_ROTATE' ? 'Shift & Rotate' : cat.charAt(0) + cat.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClear}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-md transition-colors disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear History
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No operations recorded for this filter yet. Click <strong className="text-slate-200">Run &amp; Log</strong> in the Workbench or run a Demo scenario.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1f2d45] text-slate-400">
                  <th className="py-2 pr-3 font-medium">Op</th>
                  <th className="py-2 pr-3 font-medium text-right">A</th>
                  <th className="py-2 pr-3 font-medium text-right">B</th>
                  <th className="py-2 pr-3 font-medium text-right">Result</th>
                  <th className="py-2 pr-3 font-medium">Hex</th>
                  <th className="py-2 pr-3 font-medium">Binary</th>
                  <th className="py-2 pr-3 font-medium">Flags (SR)</th>
                  <th className="py-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="font-mono divide-y divide-[#182338]">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#162033]/60 transition-colors">
                    <td className="py-2.5 pr-3 text-sky-300 font-semibold">{entry.op}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-slate-200">{entry.a}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-slate-200">{entry.b}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {entry.error ? (
                        <span className="text-rose-400">DIV/0</span>
                      ) : (
                        <span className="text-emerald-300 font-semibold">{entry.result}</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums text-slate-300">
                      {entry.error ? '—' : toHex8(entry.result)}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums text-slate-300">
                      {entry.error ? '—' : toBin8(entry.result)}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums text-slate-400">
                      {entry.error ? 'ERR' : `CF:${entry.flags.defined.cf ? entry.flags.cf : '-'} BF:${entry.flags.defined.bf ? entry.flags.bf : '-'} ZF:${entry.flags.zf} NF:${entry.flags.nf} OF:${entry.flags.defined.of ? entry.flags.of : '-'}`}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onReplay(entry)}
                        className="font-sans text-xs text-sky-300 hover:text-sky-200 cursor-pointer"
                      >
                        Load
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
