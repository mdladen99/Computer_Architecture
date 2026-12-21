import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2, Folder } from 'lucide-react';

interface SourceFileItem {
  path: string;
  name: string;
  group: string;
  bytes: number;
  lines: number;
  content: string;
}

interface SourceBundle {
  project: string;
  standard: string;
  compilerFlags: string;
  compiler: string;
  warnings: number;
  testsPassed: number;
  testsFailed: number;
  zipSize: number;
  fileCount: number;
  files: SourceFileItem[];
}

export const CSourceView: React.FC = () => {
  const [bundle, setBundle] = useState<SourceBundle | null>(null);
  const [selectedPath, setSelectedPath] = useState<string>('src/main.c');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/c-source-bundle.json')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load bundled C11 source files.');
        return res.json() as Promise<SourceBundle>;
      })
      .then((data) => {
        setBundle(data);
        if (data.files.some((f) => f.path === 'src/main.c')) {
          setSelectedPath('src/main.c');
        } else if (data.files.length > 0) {
          setSelectedPath(data.files[0].path);
        }
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const selectedFile = bundle?.files.find((f) => f.path === selectedPath) ?? null;

  const handleCopy = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  if (error) {
    return (
      <div className="bg-[#111827] border border-rose-500/40 rounded-xl p-6 text-sm text-rose-300">
        {error}
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-6 text-sm text-slate-400">
        Loading verified C11 project files…
      </div>
    );
  }

  const groups: Array<{ id: string; label: string }> = [
    { id: 'src', label: 'src/' },
    { id: 'include', label: 'include/' },
    { id: 'tests', label: 'tests/' },
    { id: 'root', label: 'Project Root' },
  ];

  return (
    <div className="space-y-6">
      {/* Verification Summary & Download */}
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-slate-100">Verified C11 Source Project</h2>
          <p className="text-xs font-mono text-slate-400">
            {bundle.fileCount} files · {bundle.compiler} · {bundle.warnings} warnings ·{' '}
            <span className="text-emerald-300">{bundle.testsPassed} passed, {bundle.testsFailed} failed</span>
          </p>
        </div>

      </div>

      {/* Build Instructions */}
      <div className="bg-[#111827] border border-[#1f2d45] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-300">
          Windows MinGW-w64 / VS Code / Linux GCC build command:
        </div>
        <code className="text-xs font-mono text-sky-300 bg-[#0b1120] border border-[#1f2d45] px-3 py-1.5 rounded-md overflow-x-auto max-w-full">
          make all test
        </code>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* File Tree */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-[#111827] border border-[#1f2d45] rounded-xl p-3 space-y-4 max-h-[680px] overflow-y-auto">
          {groups.map((grp) => {
            const items = bundle.files.filter((f) => f.group === grp.id);
            if (items.length === 0) return null;
            return (
              <div key={grp.id} className="space-y-1">
                <div className="flex items-center gap-1.5 px-2 text-xs font-mono text-slate-400">
                  <Folder className="w-3.5 h-3.5" />
                  <span>{grp.label}</span>
                </div>
                {items.map((item) => {
                  const active = item.path === selectedPath;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => setSelectedPath(item.path)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-500/15 text-sky-200 font-semibold'
                          : 'text-slate-300 hover:bg-[#162033]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <FileCode2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="text-[10px] text-slate-500 tabular-nums shrink-0">{item.lines}L</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </aside>

        {/* Source Viewer */}
        <section className="lg:col-span-8 xl:col-span-9 bg-[#111827] border border-[#1f2d45] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1f2d45] flex flex-wrap items-center justify-between gap-2 bg-[#0f172a]">
            <div className="text-xs font-mono text-slate-200">
              ALU-X/{selectedFile?.path}
              <span className="text-slate-500 ml-3 tabular-nums">
                {selectedFile?.lines} lines · {selectedFile?.bytes} bytes
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-200 bg-[#162033] hover:bg-[#1e2c45] border border-[#1f2d45] rounded-md transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-auto max-h-[620px] bg-[#0b1120]">
            <code>{selectedFile?.content}</code>
          </pre>
        </section>
      </div>
    </div>
  );
};
