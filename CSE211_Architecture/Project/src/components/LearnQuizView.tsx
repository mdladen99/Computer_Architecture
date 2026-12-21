import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { LEARN_TOPICS, QUIZ_QUESTIONS } from '../lib/curriculum';

const QUIZ_STORAGE_KEY = 'alux_quiz_answers_v1';

export const LearnQuizView: React.FC = () => {
  const [subTab, setSubTab] = useState<'learn' | 'quiz' | 'help'>('learn');
  const [activeTopicId, setActiveTopicId] = useState(LEARN_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>(() => {
    try {
      const saved = window.localStorage.getItem(QUIZ_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<number, number>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // ignore storage errors
    }
  }, [answers]);

  const activeTopic = LEARN_TOPICS.find((t) => t.id === activeTopicId) ?? LEARN_TOPICS[0];
  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#111827] border border-[#1f2d45] rounded-lg">
          {[
            { id: 'learn' as const, label: 'Learning Lab (12 Topics)' },
            { id: 'quiz' as const, label: `Interactive Quiz (${correctCount}/${QUIZ_QUESTIONS.length})` },
            { id: 'help' as const, label: 'In-App Help' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                subTab === tab.id ? 'bg-[#1e2d47] text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {subTab === 'quiz' && (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 bg-[#111827] hover:bg-[#162033] border border-[#1f2d45] rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart Quiz
          </button>
        )}
      </div>

      {subTab === 'learn' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <nav className="lg:col-span-4 bg-[#111827] border border-[#1f2d45] rounded-xl p-2 space-y-1">
            {LEARN_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveTopicId(topic.id)}
                className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer ${
                  topic.id === activeTopicId
                    ? 'bg-sky-500/15 text-sky-200 font-semibold'
                    : 'text-slate-300 hover:bg-[#162033]'
                }`}
              >
                {topic.title}
              </button>
            ))}
          </nav>

          <article className="lg:col-span-8 bg-[#111827] border border-[#1f2d45] rounded-xl p-6 space-y-5">
            <h2 className="text-xl font-semibold text-slate-100">{activeTopic.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-prose">{activeTopic.summary}</p>
            <ul className="space-y-2.5 text-sm text-slate-200">
              {activeTopic.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-sky-400 font-mono text-xs mt-1">•</span>
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
            {activeTopic.example && (
              <div className="p-4 rounded-lg bg-[#0b1120] border border-[#1f2d45] font-mono text-sm text-emerald-300">
                {activeTopic.example}
              </div>
            )}
          </article>
        </div>
      )}

      {subTab === 'quiz' && (
        <div className="space-y-4">
          <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-200">
              Answered <span className="font-mono font-semibold text-slate-100">{answeredCount}</span> of{' '}
              <span className="font-mono">{QUIZ_QUESTIONS.length}</span> questions
            </div>
            <div className="text-sm font-mono font-semibold text-emerald-300 tabular-nums">
              Score: {correctCount} / {QUIZ_QUESTIONS.length}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {QUIZ_QUESTIONS.map((q) => {
              const picked = answers[q.id];
              const isAnswered = picked !== undefined;
              const isRight = picked === q.correctIndex;
              return (
                <div key={q.id} className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-100 leading-snug">
                      {q.id}. {q.question}
                    </h3>
                    {isAnswered && (
                      isRight ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )
                    )}
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const chosen = picked === optIdx;
                      const correctOpt = optIdx === q.correctIndex;
                      let cls = 'bg-[#0b1120] border-[#1f2d45] text-slate-300 hover:border-slate-500';
                      if (isAnswered) {
                        if (correctOpt) cls = 'bg-emerald-500/15 border-emerald-400/70 text-emerald-200';
                        else if (chosen) cls = 'bg-rose-500/15 border-rose-400/70 text-rose-200';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`w-full text-left px-3 py-2 text-xs rounded-md border transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <p className="text-xs text-slate-300 pt-2 border-t border-[#1f2d45] leading-relaxed">
                      <span className={isRight ? 'text-emerald-300 font-semibold mr-1.5' : 'text-rose-300 font-semibold mr-1.5'}>
                        {isRight ? 'Correct:' : 'Explanation:'}
                      </span>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'help' && (
        <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-6 space-y-5 max-w-4xl">
          <h2 className="text-xl font-semibold text-slate-100">How to Use ALU-X</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-slate-300">
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-100">Simulator Workbench</h3>
              <p className="text-xs leading-relaxed text-slate-400">
                Toggle individual bits (D7–D0) or type values in decimal, signed (−128..−1), hex (0xHH), or binary (0b…). Select any of the 26 operations and click Run &amp; Log to record the result into History and update registers.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-100">Step-by-Step &amp; Demo Mode</h3>
              <p className="text-xs leading-relaxed text-slate-400">
                Switch the sub-view inside Simulator to animate ripple-carry additions, two’s-complement borrows, shift-and-add multiplication, repeated-subtraction division, or launch the 11-scenario automated tour.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-100">CPU Lab</h3>
              <p className="text-xs leading-relaxed text-slate-400">
                Encode custom 16-bit instructions or paste raw hex (like 0x0914) to inspect opcode/mode/immediate fields and control signals. Step through FETCH, DECODE, and EXECUTE to watch PC, IR, A, B, RES, and SR change.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-100">C11 Source Project &amp; ZIP</h3>
              <p className="text-xs leading-relaxed text-slate-400">
                Open the C Source tab to inspect all verified C11 source files, headers, Makefile, and automated test suite. Click Download ZIP at any time for the Windows/Linux GCC-ready project archive.
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400 pt-3 border-t border-[#1f2d45]">
            Academic Note: ALU-X is a software-based educational simulator implementing a clearly documented custom 8-bit architecture. It does not simulate physical electronic circuits or claim compatibility with a commercial processor ISA.
          </p>
        </div>
      )}
    </div>
  );
};
