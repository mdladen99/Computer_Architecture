/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AluOp,
  CpuState,
  DemoScenario,
  HistoryEntry,
  RegisterFile,
  createInitialCpuState,
  createInitialRegisters,
  executeAlu,
  getOpMeta,
  stepCpuStage,
  u8,
} from './lib/aluEngine';
import { WorkbenchView } from './components/WorkbenchView';
import { StepByStepView } from './components/StepByStepView';
import { DemoModeView, HistoryView } from './components/DemoAndHistoryViews';
import { CpuLabView } from './components/CpuLabView';
import { ArchitectureView } from './components/ArchitectureView';
import { LearnQuizView } from './components/LearnQuizView';


type PrimaryTab = 'simulator' | 'cpu' | 'architecture' | 'learn';
type SimSubTab = 'workbench' | 'steps' | 'demo' | 'history';

const HISTORY_STORAGE_KEY = 'alux_history_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<PrimaryTab>('simulator');
  const [simSubTab, setSimSubTab] = useState<SimSubTab>('workbench');

  const [op, setOp] = useState<AluOp>('ADD');
  const [a, setA] = useState<number>(10);
  const [b, setB] = useState<number>(20);
  const [carryIn, setCarryIn] = useState<number>(0);
  const [signedMode, setSignedMode] = useState<boolean>(false);

  const [regs, setRegs] = useState<RegisterFile>(() => createInitialRegisters());
  const [cpu, setCpu] = useState<CpuState>(() => createInitialCpuState());

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const liveOutput = useMemo(
    () => executeAlu(op, a, b, carryIn, signedMode),
    [op, a, b, carryIn, signedMode]
  );

  // Keep operand A/B and live preview status mirrored inside the register snapshot
  const displayedRegs: RegisterFile = useMemo(
    () => ({
      ...regs,
      regA: u8(a),
      regB: u8(b),
      result: liveOutput.error ? regs.result : liveOutput.result,
      sr: liveOutput.error ? regs.sr : liveOutput.flags,
    }),
    [regs, a, b, liveOutput]
  );

  const recordHistory = useCallback((nextOp: AluOp, nextA: number, nextB: number, nextCarry: number, nextSigned: boolean) => {
    const out = executeAlu(nextOp, nextA, nextB, nextCarry, nextSigned);
    const meta = getOpMeta(nextOp);
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      op: nextOp,
      category: meta.category,
      a: out.a,
      b: out.b,
      result: out.result,
      fullProduct: out.fullProduct,
      flags: out.flags,
      error: out.error,
      signedMode: nextSigned,
      timestamp: new Date().toISOString(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 100));
    if (!out.error) {
      setRegs((prev) => ({
        ...prev,
        regA: out.a,
        regB: out.b,
        acc: out.result,
        result: out.result,
        sr: out.flags,
      }));
    }
  }, []);

  const handleExecuteCommit = () => {
    recordHistory(op, a, b, carryIn, signedMode);
  };

  const handleSwapAB = () => {
    setA(b);
    setB(a);
  };

  const handleResetRegs = () => {
    setA(0);
    setB(0);
    setCarryIn(0);
    setRegs(createInitialRegisters());
  };

  const handleApplyPreset = (nextOp: AluOp, nextA: number, nextB: number, nextSigned: boolean) => {
    setOp(nextOp);
    setA(nextA);
    setB(nextB);
    setSignedMode(nextSigned);
    recordHistory(nextOp, nextA, nextB, carryIn, nextSigned);
  };

  const handleLoadDemoScenario = useCallback(
    (scenario: DemoScenario) => {
      setOp(scenario.op);
      setA(scenario.a);
      setB(scenario.b);
      setSignedMode(scenario.signedMode);
      if (scenario.carryIn !== undefined) setCarryIn(scenario.carryIn);
      recordHistory(scenario.op, scenario.a, scenario.b, scenario.carryIn ?? 0, scenario.signedMode);
    },
    [recordHistory]
  );

  const handleReplayHistory = (entry: HistoryEntry) => {
    setOp(entry.op);
    setA(entry.a);
    setB(entry.b);
    setSignedMode(entry.signedMode);
    setSimSubTab('workbench');
  };

  const handleStepCpuStage = () => {
    setCpu((prev) => stepCpuStage(prev));
  };

  const handleStepCpuInstruction = () => {
    setCpu((prev) => {
      if (prev.halted) return prev;
      let curr = prev;
      let guard = 0;
      do {
        curr = stepCpuStage(curr);
        guard += 1;
      } while (curr.stage !== 'FETCH' && !curr.halted && guard < 4);
      return curr;
    });
  };

  const handleResetCpu = () => {
    setCpu(createInitialCpuState());
  };

  const handleAppendInstruction = (word: number) => {
    setCpu((prev) => ({
      ...prev,
      memory: [...prev.memory, word],
      halted: false,
      lastEvent: `Appended instruction 0x${word.toString(16).toUpperCase().padStart(4, '0')} at memory[${prev.memory.length}].`,
    }));
  };

  const navItems: Array<{ id: PrimaryTab; label: string }> = [
    { id: 'simulator', label: 'Simulator' },
    { id: 'cpu', label: 'CPU Lab' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'learn', label: 'Learn & Quiz' },
    
  ];

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#0b1120]/95 backdrop-blur border-b border-[#1f2d45]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('simulator');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            ALU-X
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto" aria-label="Primary">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
                    active
                      ? 'text-sky-300 border-sky-400'
                      : 'text-slate-400 border-transparent hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-6 py-6 space-y-6">
        {activeTab === 'simulator' && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
                  Interactive 8-Bit Computer Architecture Simulator
                </h1>
                <p className="text-sm text-slate-400">
                  26 ALU operations · Binary carry &amp; borrow traces · Live status flags · Verified C11 engine
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#111827] border border-[#1f2d45] rounded-lg overflow-x-auto">
                {[
                  { id: 'workbench' as const, label: 'Workbench' },
                  { id: 'steps' as const, label: 'Step-by-Step' },
                  { id: 'demo' as const, label: 'Demo Mode' },
                  { id: 'history' as const, label: `History (${history.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSimSubTab(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      simSubTab === tab.id ? 'bg-[#1e2d47] text-sky-300' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {simSubTab === 'workbench' && (
              <WorkbenchView
                op={op}
                onSelectOp={setOp}
                a={a}
                b={b}
                onChangeA={setA}
                onChangeB={setB}
                carryIn={carryIn}
                onChangeCarryIn={setCarryIn}
                signedMode={signedMode}
                onChangeSignedMode={setSignedMode}
                output={liveOutput}
                regs={displayedRegs}
                onExecuteCommit={handleExecuteCommit}
                onSwapAB={handleSwapAB}
                onResetRegs={handleResetRegs}
                onApplyPreset={handleApplyPreset}
              />
            )}

            {simSubTab === 'steps' && (
              <StepByStepView op={op} a={a} b={b} onSelectOp={setOp} />
            )}

            {simSubTab === 'demo' && (
              <DemoModeView onLoadScenario={handleLoadDemoScenario} />
            )}

            {simSubTab === 'history' && (
              <HistoryView
                entries={history}
                onClear={() => setHistory([])}
                onReplay={handleReplayHistory}
              />
            )}
          </>
        )}

        {activeTab === 'cpu' && (
          <CpuLabView
            cpu={cpu}
            onStepStage={handleStepCpuStage}
            onStepInstruction={handleStepCpuInstruction}
            onResetCpu={handleResetCpu}
            onAppendInstruction={handleAppendInstruction}
          />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView regs={displayedRegs} output={liveOutput} />
        )}

        {activeTab === 'learn' && <LearnQuizView />}

        
      </main>

      <footer className="border-t border-[#1f2d45] py-5">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>ALU-X · Educational 8-Bit Computer Architecture Simulator - by laden</span>
        </div>
      </footer>
    </div>
  );
}
