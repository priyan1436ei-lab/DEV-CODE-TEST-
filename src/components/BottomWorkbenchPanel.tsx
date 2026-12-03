<<<<<<< HEAD
import React, { useMemo, useState } from 'react';
=======
import React, { useEffect, useMemo, useRef, useState } from 'react';
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
import {
  AlertCircle,
  AlertTriangle,
  Blocks,
  ChevronDown,
  ChevronUp,
<<<<<<< HEAD
  Info,
  Loader2,
  Maximize2,
  Minimize2,
  ScrollText,
  ShieldAlert,
  Terminal as TerminalIcon,
=======
  CornerDownLeft,
  Info,
  Loader2,
  Play,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Terminal as TerminalIcon,
  Trash2,
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
} from 'lucide-react';
import type {
  AuditLogEntry,
  ExtensionDiagnostic,
  ExtensionRuntimeLog,
  SecurityFinding,
} from '../types/devmind';
<<<<<<< HEAD
import { VsCodeTerminalPane } from './VsCodeTerminalPane';

export type WorkbenchTab = 'problems' | 'extensions' | 'audit' | 'terminal';

=======
import { devmindApi } from '../services/api';

export type WorkbenchTab = 'problems' | 'extensions' | 'audit' | 'terminal';

interface TerminalHistoryItem {
  id: string;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  timestamp: string;
}

>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
interface BottomWorkbenchPanelProps {
  diagnostics: ExtensionDiagnostic[];
  securityFindings: SecurityFinding[];
  runtimeLogs: ExtensionRuntimeLog[];
  auditLogs: AuditLogEntry[];
  activeTab: WorkbenchTab;
  onTabChange: (tab: WorkbenchTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenFileLine: (filePath: string, line: number) => void;
  activeProjectId?: string;
  projectName?: string;
}

export const BottomWorkbenchPanel: React.FC<BottomWorkbenchPanelProps> = ({
  diagnostics,
  securityFindings,
  runtimeLogs,
  auditLogs,
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapse,
  onOpenFileLine,
  activeProjectId,
  projectName = 'workspace',
}) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');
<<<<<<< HEAD
  const [terminalBusy, setTerminalBusy] = useState(false);
  const [panelMaximized, setPanelMaximized] = useState(false);
=======

  // Terminal state
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalRunning, setTerminalRunning] = useState(false);
  const [terminalCwd, setTerminalCwd] = useState<string>('');
  const [terminalHistory, setTerminalHistory] = useState<TerminalHistoryItem[]>([
    {
      id: 'init-1',
      command: 'echo "DevMind Studio Integrated Terminal v2.1 (PowerShell / Shell ready)"',
      stdout: 'DevMind Studio Integrated Terminal v2.1 (PowerShell / Shell ready)\nWorking directory: ' + projectName,
      stderr: '',
      exitCode: 0,
      durationMs: 4,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [cmdIndex, setCmdIndex] = useState<number | null>(null);
  const [sentCommands, setSentCommands] = useState<string[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const terminalInputRef = useRef<HTMLInputElement>(null);

  const displayFolderName = terminalCwd
    ? terminalCwd.split(/[/\\]/).filter(Boolean).pop() || projectName
    : projectName;

  const executeCommand = async (cmdToRun: string) => {
    const trimmed = cmdToRun.trim();
    if (!trimmed || terminalRunning) return;

    if (trimmed === 'clear' || trimmed === 'cls') {
      setTerminalHistory([]);
      setTerminalInput('');
      return;
    }

    setTerminalRunning(true);
    setSentCommands((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 50));
    setCmdIndex(null);

    try {
      const res = await devmindApi.executeTerminal({
        command: trimmed,
        projectId: activeProjectId,
        cwd: terminalCwd || undefined,
      });
      if (res.cwd) {
        setTerminalCwd(res.cwd);
      }
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `cmd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          command: trimmed,
          stdout: res.stdout,
          stderr: res.stderr,
          exitCode: res.exitCode,
          durationMs: res.durationMs,
          timestamp: res.timestamp,
        },
      ]);
    } catch (err) {
      setTerminalHistory((prev) => [
        ...prev,
        {
          id: `cmd_err_${Date.now()}`,
          command: trimmed,
          stdout: '',
          stderr: err instanceof Error ? err.message : 'Command execution failed.',
          exitCode: 1,
          durationMs: 0,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setTerminalRunning(false);
      setTerminalInput('');
      setTimeout(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executeCommand(terminalInput);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (sentCommands.length === 0) return;
      const nextIdx = cmdIndex === null ? 0 : Math.min(cmdIndex + 1, sentCommands.length - 1);
      setCmdIndex(nextIdx);
      setTerminalInput(sentCommands[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdIndex === null) return;
      if (cmdIndex === 0) {
        setCmdIndex(null);
        setTerminalInput('');
      } else {
        const nextIdx = cmdIndex - 1;
        setCmdIndex(nextIdx);
        setTerminalInput(sentCommands[nextIdx]);
      }
    }
  };

  useEffect(() => {
    if (activeTab === 'terminal' && !collapsed) {
      terminalInputRef.current?.focus();
    }
  }, [activeTab, collapsed]);
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca

  const openSecurity = useMemo(
    () => securityFindings.filter((f) => f.status === 'open'),
    [securityFindings]
  );

  const combinedProblems = useMemo(() => {
    const items: Array<{
      id: string;
      severity: 'error' | 'warning' | 'info';
      source: string;
      code: string;
      message: string;
      filePath: string;
      line: number;
    }> = [
      ...openSecurity.map((f) => ({
        id: `sec:${f.id}`,
        severity: (f.severity === 'critical' || f.severity === 'high' ? 'error' : 'warning') as
          | 'error'
          | 'warning',
        source: `Security (${f.cwe})`,
        code: f.ruleId,
        message: f.title,
        filePath: f.filePath,
        line: f.line,
      })),
      ...diagnostics.map((d) => ({
        id: `ext:${d.id}`,
        severity: d.severity,
        source: d.source,
        code: d.code,
        message: d.message,
        filePath: d.filePath,
        line: d.line,
      })),
    ];

    if (severityFilter === 'all') return items;
    return items.filter((item) => item.severity === severityFilter);
  }, [openSecurity, diagnostics, severityFilter]);

  const errorCount = useMemo(
    () =>
      openSecurity.filter((f) => f.severity === 'critical' || f.severity === 'high').length +
      diagnostics.filter((d) => d.severity === 'error').length,
    [openSecurity, diagnostics]
  );

  const warningCount = useMemo(
    () =>
      openSecurity.filter((f) => f.severity !== 'critical' && f.severity !== 'high').length +
      diagnostics.filter((d) => d.severity === 'warning').length,
    [openSecurity, diagnostics]
  );

  const totalProblems = openSecurity.length + diagnostics.length;

  return (
    <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)] flex flex-col shrink-0">
      {/* Apple Xcode-style Segmented Console Header */}
<<<<<<< HEAD
      <div className="min-h-10 py-1 px-2.5 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] apple-vibrancy select-none">
        <div className="apple-segmented min-w-0 overflow-x-auto max-w-full shrink">
=======
      <div className="h-10 px-3 flex items-center justify-between border-b border-[var(--border-hairline)] apple-vibrancy select-none">
        <div className="apple-segmented">
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          <button
            type="button"
            data-active={activeTab === 'problems' && !collapsed}
            onClick={() => {
              onTabChange('problems');
              if (collapsed) onToggleCollapse();
            }}
<<<<<<< HEAD
            className="apple-segmented-item h-6 px-2 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Problems</span>
=======
            className="apple-segmented-item h-6 px-2.5 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Problems
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
            <span className="font-mono tabular-nums text-[10px] text-[var(--ink-muted)]">
              {totalProblems}
            </span>
          </button>

          <button
            type="button"
            data-active={activeTab === 'extensions' && !collapsed}
            onClick={() => {
              onTabChange('extensions');
              if (collapsed) onToggleCollapse();
            }}
<<<<<<< HEAD
            className="apple-segmented-item h-6 px-2 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Blocks className="w-3.5 h-3.5 shrink-0" />
            <span>Extensions</span>
=======
            className="apple-segmented-item h-6 px-2.5 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
          >
            <Blocks className="w-3.5 h-3.5" />
            Extension Host
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
            <span className="font-mono tabular-nums text-[10px] text-[var(--ink-muted)]">
              {runtimeLogs.length}
            </span>
          </button>

          <button
            type="button"
            data-active={activeTab === 'terminal' && !collapsed}
            onClick={() => {
              onTabChange('terminal');
              if (collapsed) onToggleCollapse();
            }}
<<<<<<< HEAD
            className="apple-segmented-item h-6 px-2 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <TerminalIcon className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
            <span>Terminal</span>
            {terminalBusy && <Loader2 className="w-3 h-3 animate-spin text-[var(--accent-primary)]" />}
=======
            className="apple-segmented-item h-6 px-2.5 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
          >
            <TerminalIcon className="w-3.5 h-3.5 text-[var(--status-success)]" />
            Terminal
            {terminalRunning && <Loader2 className="w-3 h-3 animate-spin text-[var(--accent-primary)]" />}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          </button>

          <button
            type="button"
            data-active={activeTab === 'audit' && !collapsed}
            onClick={() => {
              onTabChange('audit');
              if (collapsed) onToggleCollapse();
            }}
<<<<<<< HEAD
            className="apple-segmented-item h-6 px-2 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <ScrollText className="w-3.5 h-3.5 shrink-0" />
            <span>Audit Log</span>
=======
            className="apple-segmented-item h-6 px-2.5 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
          >
            <ScrollText className="w-3.5 h-3.5" />
            Audit Log
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
            <span className="font-mono tabular-nums text-[10px] text-[var(--ink-muted)]">
              {auditLogs.length}
            </span>
          </button>
        </div>

<<<<<<< HEAD
        <div className="flex items-center gap-1.5 shrink-0">
          {!collapsed && activeTab === 'problems' && (
            <div className="flex items-center gap-1.5 text-[11px] shrink-0">
              <span className="hidden xl:inline font-mono tabular-nums text-[var(--status-danger)] whitespace-nowrap">
                {errorCount} errors
              </span>
              <span className="hidden xl:inline text-[var(--ink-muted)]">·</span>
              <span className="hidden xl:inline font-mono tabular-nums text-[var(--status-warning)] whitespace-nowrap">
=======
        <div className="flex items-center gap-3">
          {!collapsed && activeTab === 'problems' && (
            <div className="flex items-center gap-2 text-[11px]">
              <span className="font-mono tabular-nums text-[var(--status-danger)]">
                {errorCount} errors
              </span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span className="font-mono tabular-nums text-[var(--status-warning)]">
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                {warningCount} warnings
              </span>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'all' | 'error' | 'warning' | 'info')}
<<<<<<< HEAD
                aria-label="Filter problems by severity"
                className="h-6 px-1.5 text-[11px] rounded-md bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:outline-none shrink-0"
              >
                <option value="all">All ({totalProblems})</option>
                <option value="error">Errors ({errorCount})</option>
                <option value="warning">Warnings ({warningCount})</option>
=======
                className="h-6 px-2 text-[11px] rounded-md bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:outline-none"
              >
                <option value="all">All</option>
                <option value="error">Errors</option>
                <option value="warning">Warnings</option>
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                <option value="info">Info</option>
              </select>
            </div>
          )}

          <button
            type="button"
<<<<<<< HEAD
            onClick={() => {
              if (collapsed) onToggleCollapse();
              setPanelMaximized((v) => !v);
            }}
            title={panelMaximized ? 'Restore panel size' : 'Maximize panel size'}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors shrink-0"
          >
            {panelMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand console' : 'Collapse console'}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors shrink-0"
=======
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand console' : 'Collapse console'}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors"
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          >
            {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Body */}
      {!collapsed && (
<<<<<<< HEAD
        <div className={`${panelMaximized ? 'h-[340px]' : 'h-[210px]'} overflow-y-auto overflow-x-hidden bg-[var(--surface-canvas)] transition-all`}>
=======
        <div className="h-[192px] overflow-y-auto bg-[var(--surface-canvas)]">
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          {activeTab === 'problems' && (
            combinedProblems.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--ink-muted)]">
                No problems detected in the active workspace.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {combinedProblems.map((problem) => (
                  <button
                    key={problem.id}
                    type="button"
                    onClick={() => onOpenFileLine(problem.filePath, problem.line)}
<<<<<<< HEAD
                    className="w-full px-3.5 py-2 text-left hover:bg-[var(--surface-hover)] flex flex-col gap-0.5 text-xs transition-colors overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-3 w-full min-w-0">
                      <div className="flex items-center gap-2 flex-1 min-w-0 overflow-hidden">
                        {problem.severity === 'error' ? (
                          <AlertCircle className="w-3.5 h-3.5 text-[var(--status-danger)] shrink-0" />
                        ) : problem.severity === 'warning' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-[var(--status-warning)] shrink-0" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-[var(--status-info)] shrink-0" />
                        )}
                        <span className="text-[var(--ink-primary)] font-medium truncate">
                          {problem.message}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-[var(--ink-secondary)] shrink-0 max-w-[45%] truncate text-right">
                        {problem.filePath}:{problem.line}
                      </span>
                    </div>
                    <div className="pl-5.5 text-[10.5px] font-mono text-[var(--ink-muted)] truncate w-full text-left">
                      {problem.source} · {problem.code}
                    </div>
=======
                    className="w-full px-4 py-2 text-left hover:bg-[var(--surface-hover)] flex items-center justify-between gap-4 text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {problem.severity === 'error' ? (
                        <AlertCircle className="w-3.5 h-3.5 text-[var(--status-danger)] shrink-0" />
                      ) : problem.severity === 'warning' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-[var(--status-warning)] shrink-0" />
                      ) : (
                        <Info className="w-3.5 h-3.5 text-[var(--status-info)] shrink-0" />
                      )}
                      <span className="text-[var(--ink-primary)] truncate">{problem.message}</span>
                      <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                        {problem.source} · {problem.code}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--ink-secondary)] shrink-0">
                      {problem.filePath}:{problem.line}
                    </span>
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                  </button>
                ))}
              </div>
            )
          )}

          {activeTab === 'extensions' && (
            runtimeLogs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--ink-muted)]">
                No Extension Host runtime activity logged yet.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] font-mono text-xs">
                {runtimeLogs.map((log) => (
                  <div key={log.id} className="px-4 py-1.5 flex items-center gap-3">
                    <span className="text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span
                      className={`text-[10px] uppercase w-10 shrink-0 ${
                        log.level === 'error'
                          ? 'text-[var(--status-danger)]'
                          : log.level === 'warn'
                          ? 'text-[var(--status-warning)]'
                          : 'text-[var(--accent-primary)]'
                      }`}
                    >
                      {log.level}
                    </span>
                    <span className="text-[11px] text-[var(--ink-secondary)] shrink-0">
                      {log.extensionId}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)] shrink-0">[{log.event}]</span>
                    <span className="text-[var(--ink-primary)] truncate">{log.message}</span>
                  </div>
                ))}
              </div>
            )
          )}

          {activeTab === 'audit' && (
            auditLogs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--ink-muted)]">
                No audit entries recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] font-mono text-xs">
                {auditLogs.slice(0, 80).map((entry) => (
                  <div key={entry.id} className="px-4 py-1.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[11px] text-[var(--ink-muted)] tabular-nums shrink-0">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                      <span className="text-[11px] text-[var(--accent-primary)] shrink-0">
                        {entry.eventType}
                      </span>
                      <span className="text-[var(--ink-primary)] truncate font-sans">
                        {entry.summary}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                      {entry.actor}
                    </span>
                  </div>
                ))}
              </div>
            )
          )}
          {activeTab === 'terminal' && (
<<<<<<< HEAD
            <VsCodeTerminalPane
              activeProjectId={activeProjectId}
              projectName={projectName}
              visible={activeTab === 'terminal' && !collapsed}
              onStatusChange={setTerminalBusy}
            />
=======
            <div className="h-full flex flex-col bg-[var(--surface-canvas)] font-mono text-xs select-text">
              {/* Terminal Quick Presets Toolbar */}
              <div className="px-3 py-1.5 border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] flex items-center justify-between gap-2 overflow-x-auto text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)] text-[10px] uppercase font-semibold">Quick Run:</span>
                  {[
                    { label: 'npm test', cmd: 'npm test' },
                    { label: 'git status', cmd: 'git status' },
                    { label: 'node -v', cmd: 'node -v' },
                    { label: 'dir / ls', cmd: typeof navigator !== 'undefined' && navigator.userAgent.includes('Win') ? 'dir' : 'ls -la' },
                    { label: 'pwd', cmd: 'pwd' },
                    { label: 'tsc --noEmit', cmd: 'npx tsc --noEmit' },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      disabled={terminalRunning}
                      onClick={() => void executeCommand(preset.cmd)}
                      className="h-5 px-2 rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] transition-colors text-[10px]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[var(--ink-muted)]">
                    {terminalRunning ? 'Executing command...' : 'Ready'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTerminalHistory([])}
                    title="Clear Terminal"
                    className="p-1 text-[var(--ink-muted)] hover:text-[var(--status-danger)] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Output log */}
              <div className="flex-1 p-3 overflow-y-auto space-y-3 font-mono text-[11.5px] leading-relaxed">
                {terminalHistory.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center gap-2 text-[var(--accent-primary)] font-semibold">
                      <span className="text-[var(--status-success)]">devmind:{displayFolderName} $</span>
                      <span>{item.command}</span>
                      <span className="text-[10px] text-[var(--ink-muted)] font-normal ml-auto">
                        {item.durationMs}ms
                      </span>
                    </div>

                    {item.stdout && (
                      <pre className="text-[var(--ink-primary)] whitespace-pre-wrap font-mono pl-3 border-l-2 border-[var(--border-hairline)]">
                        {item.stdout}
                      </pre>
                    )}

                    {item.stderr && (
                      <pre className="text-[var(--status-danger)] whitespace-pre-wrap font-mono pl-3 border-l-2 border-[var(--status-danger)]/50">
                        {item.stderr}
                      </pre>
                    )}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>

              {/* Interactive prompt form */}
              <form
                onSubmit={handleTerminalSubmit}
                className="px-3 py-2 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] flex items-center gap-2"
              >
                <span className="text-[var(--status-success)] font-semibold shrink-0">
                  devmind:{displayFolderName} $
                </span>
                <input
                  ref={terminalInputRef}
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={terminalRunning}
                  placeholder={terminalRunning ? 'Running process...' : 'Enter shell command (e.g. npm test, git status)...'}
                  className="flex-1 bg-transparent border-none text-[var(--ink-primary)] font-mono text-[11.5px] focus:outline-none placeholder:text-[var(--ink-muted)]"
                />
                <button
                  type="submit"
                  disabled={terminalRunning || !terminalInput.trim()}
                  className="h-6 px-2.5 rounded bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-[11px] font-sans flex items-center gap-1 transition-colors"
                >
                  {terminalRunning ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <>
                      <span>Run</span>
                      <CornerDownLeft className="w-3 h-3" />
                    </>
                  )}
                </button>
              </form>
            </div>
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          )}
        </div>
      )}
    </div>
  );
};
