import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCode2,
  FolderOpen,
  FolderPlus,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface ImportRepoModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (body: {
    name: string;
    description: string;
    localPath: string;
    files: Array<{ path: string; content: string }>;
  }) => Promise<void>;
}

const DEFAULT_TEMPLATE_FILES = [
  {
    path: 'src/index.ts',
    content: `import { createOrderService } from './services/orderService';\n\nconst orders = createOrderService();\nconsole.log('Service initialized:', orders.getStatus());\n`,
  },
  {
    path: 'src/services/orderService.ts',
    content: `export interface OrderRecord {\n  id: string;\n  totalCents: number;\n  currency: string;\n}\n\nexport function createOrderService() {\n  const records: OrderRecord[] = [];\n\n  return {\n    add(order: OrderRecord) {\n      records.push(order);\n      return order;\n    },\n    getStatus() {\n      return { count: records.length, healthy: true };\n    },\n  };\n}\n`,
  },
  {
    path: 'package.json',
    content: `{\n  "name": "order-service",\n  "version": "1.0.0",\n  "type": "module"\n}\n`,
  },
];

const IGNORED_DIRECTORY_NAMES = new Set([
  'node_modules',
  '.git',
  '.venv',
  'venv',
  'env',
  'env3',
  'virtualenv',
  '__pycache__',
  'site-packages',
  '.pytest_cache',
  '.mypy_cache',
  '.ruff_cache',
  '.tox',
  '.nox',
  '.idea',
  '.vscode',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.output',
  '.cache',
  '.turbo',
  'coverage',
  '.nyc_output',
  'vendor',
  'target',
  'bin',
  'obj',
  '.bundle',
  '.gradle',
  '.cargo',
]);

const IGNORED_PATH_SEGMENTS = [
  /(^|\/)(node_modules|\.git|\.venv|venv|env|__pycache__|site-packages|\.pytest_cache|\.mypy_cache|\.ruff_cache|\.idea|\.vscode|dist|build|\.next|\.nuxt|\.svelte-kit|\.output|\.cache|\.turbo|coverage|vendor|target)(\/|$)/i,
];

const IGNORED_EXTENSIONS = /\.(png|jpe?g|gif|webp|ico|svg|zip|tar|gz|bz2|7z|rar|exe|dll|so|dylib|bin|iso|dmg|woff2?|ttf|eot|pyc|pyo|pyd|whl|class|jar|war|db|sqlite|sqlite3|parquet|onnx|pt|pth|pkl|pickle|weights|lockb)$/i;

export function shouldIgnorePath(fullPath: string): boolean {
  const normalized = fullPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (IGNORED_PATH_SEGMENTS.some((pattern) => pattern.test(normalized))) {
    return true;
  }
  return IGNORED_EXTENSIONS.test(normalized);
}

function isTextFile(name: string): boolean {
  return !IGNORED_EXTENSIONS.test(name) && !shouldIgnorePath(name);
}

function normalizePath(rawPath: string): string {
  let cleaned = rawPath.replace(/\\/g, '/').trim();
  // Strip Windows drive letter (e.g. C:/ or D:\)
  cleaned = cleaned.replace(/^[a-zA-Z]:\/?/, '');
  // Strip leading slashes
  cleaned = cleaned.replace(/^\/+/, '');
  const segments = cleaned.split('/').filter((s) => s && s !== '.' && s !== '..');
  return segments.join('/');
}

export const ImportRepoModal: React.FC<ImportRepoModalProps> = ({ open, onClose, onImport }) => {
  const [name, setName] = useState('my-local-project');
  const [description, setDescription] = useState('Imported local workspace');
  const [localPath, setLocalPath] = useState('C:\\Workspaces\\my-local-project');
  const [files, setFiles] = useState<Array<{ path: string; content: string }>>(DEFAULT_TEMPLATE_FILES);
  const [loadingFolder, setLoadingFolder] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  if (!open) return null;

  // Modern File System Access API (Opens Windows Explorer Folder Picker)
  const handleOpenLocalDirectory = async () => {
    setError(null);
    if ('showDirectoryPicker' in window) {
      try {
        setLoadingFolder(true);
        // @ts-expect-error - showDirectoryPicker is standard in modern Chromium
        const dirHandle = await window.showDirectoryPicker({ mode: 'read' });
        if (!dirHandle) return;

        const folderName = dirHandle.name;
        setName(folderName);
        setLocalPath(`C:\\Workspaces\\${folderName}`);

        const loadedFiles: Array<{ path: string; content: string }> = [];

        async function walk(
          handle: FileSystemDirectoryHandle,
          currentPath = ''
        ): Promise<void> {
          if (loadedFiles.length >= 500) return;

          // @ts-ignore
          for await (const entry of (handle as any).values()) {
            if (loadedFiles.length >= 500) break;
            const entryPath = currentPath ? `${currentPath}/${entry.name}` : entry.name;

            if (entry.kind === 'directory') {
              const lower = entry.name.toLowerCase();
              if (IGNORED_DIRECTORY_NAMES.has(lower) || (entry.name.startsWith('.') && entry.name !== '.github')) {
                continue;
              }
              await walk(entry as FileSystemDirectoryHandle, entryPath);
            } else if (entry.kind === 'file') {
              if (shouldIgnorePath(entryPath) || !isTextFile(entry.name)) continue;
              const fileHandle = entry as FileSystemFileHandle;
              const fileObj = await fileHandle.getFile();
              if (fileObj.size > 2_000_000) continue; // skip files > 2MB
              const text = await fileObj.text();
              const safe = normalizePath(entryPath);
              if (safe) {
                loadedFiles.push({ path: safe, content: text });
              }
            }
          }
        }

        await walk(dirHandle, '');

        if (loadedFiles.length === 0) {
          setError('No text source files found in the chosen directory.');
        } else {
          setFiles(loadedFiles);
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Directory selection failed.');
      } finally {
        setLoadingFolder(false);
      }
    } else {
      // Fallback: trigger file input click
      const input = document.getElementById('devmind-folder-input') as HTMLInputElement | null;
      input?.click();
    }
  };

  const handleFolderInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setLoadingFolder(true);

    try {
      const loaded: Array<{ path: string; content: string }> = [];
      const firstPath = fileList[0]?.webkitRelativePath || '';
      const rootDir = firstPath.split('/')[0];
      if (rootDir) {
        setName(rootDir);
        setLocalPath(`C:\\Workspaces\\${rootDir}`);
      }

      for (let i = 0; i < fileList.length; i++) {
        if (loaded.length >= 500) break;
        const f = fileList[i];
        const rel = f.webkitRelativePath || f.name;
        if (shouldIgnorePath(rel) || !isTextFile(f.name) || f.size > 2_000_000) continue;
        const text = await f.text();
        // Strip top-level directory prefix if uniform
        let clean = rel.replace(/\\/g, '/');
        if (rootDir && clean.startsWith(`${rootDir}/`)) {
          clean = clean.slice(rootDir.length + 1);
        }
        const safe = normalizePath(clean);
        if (safe) {
          loaded.push({ path: safe, content: text });
        }
      }

      if (loaded.length > 0) {
        setFiles(loaded);
      } else {
        setError('No valid source files found in the selected folder.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read selected files.');
    } finally {
      setLoadingFolder(false);
    }
  };

  const handleMultipleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const loaded: Array<{ path: string; content: string }> = [];
    for (let i = 0; i < Math.min(fileList.length, 300); i++) {
      const f = fileList[i];
      if (f.size > 2_000_000 || shouldIgnorePath(f.name) || !isTextFile(f.name)) continue;
      const content = await f.text();
      const safe = normalizePath(f.name);
      if (safe) {
        loaded.push({ path: safe, content });
      }
    }
    if (loaded.length > 0) {
      setFiles((prev) => {
        const existingPaths = new Set(loaded.map((l) => l.path));
        return [...prev.filter((p) => !existingPaths.has(p.path)), ...loaded];
      });
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dt = e.dataTransfer;
    if (!dt.files || dt.files.length === 0) return;

    const loaded: Array<{ path: string; content: string }> = [];
    for (let i = 0; i < Math.min(dt.files.length, 300); i++) {
      const f = dt.files[i];
      if (f.size > 2_000_000 || shouldIgnorePath(f.name) || !isTextFile(f.name)) continue;
      const text = await f.text();
      const safe = normalizePath(f.name);
      if (safe) loaded.push({ path: safe, content: text });
    }
    if (loaded.length > 0) {
      setFiles(loaded);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const filteredFiles = files.filter((f) => !shouldIgnorePath(f.path));
    if (!name.trim() || filteredFiles.length === 0) {
      setError('Please provide a repository name and at least one valid source file (.venv, build output, and node_modules are excluded).');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onImport({
        name: name.trim(),
        description: description.trim() || 'Imported workspace',
        localPath: localPath.trim() || `C:\\Workspaces\\${name.trim()}`,
        files: filteredFiles,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to import repository.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-2xl overflow-hidden apple-sheet flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {/* Apple macOS Sheet Header */}
        <div className="px-5 h-12 border-b border-[var(--border-hairline)] bg-[var(--surface-chrome)] apple-vibrancy flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
              <FolderPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-semibold text-[var(--ink-primary)]">Open / Import Local Workspace</h2>
              <p className="text-[10px] text-[var(--ink-muted)]">Select local folder or files from your computer</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-md hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Main Action: Open Local Folder Button */}
          <div className="p-4 rounded-xl border-2 border-dashed border-[var(--accent-primary)]/40 bg-[var(--accent-soft)]/20 text-center space-y-2.5">
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={loadingFolder}
                onClick={handleOpenLocalDirectory}
                className="h-10 px-5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] font-medium text-xs flex items-center gap-2 shadow-sm transition-all"
              >
                {loadingFolder ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FolderOpen className="w-4 h-4" />
                )}
                <span>📂 Choose Folder from Windows Explorer</span>
              </button>

              <label className="h-10 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] font-medium text-xs flex items-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>Upload Files</span>
                <input type="file" multiple onChange={handleMultipleFiles} className="hidden" />
              </label>

              {/* Hidden directory input fallback */}
              <input
                id="devmind-folder-input"
                type="file"
                // @ts-expect-error - webkitdirectory standard
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleFolderInput}
                className="hidden"
              />
            </div>
            <p className="text-[11px] text-[var(--ink-secondary)]">
              Or drag & drop your project folder directly into this window. Automatically imports code and skips .venv, virtual environments, node_modules & build caches.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Project Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setLocalPath(`C:\\Workspaces\\${e.target.value.trim() || 'workspace'}`);
                }}
                required
                className="w-full h-8 px-3 text-xs rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Local Directory Path</label>
              <input
                type="text"
                value={localPath}
                onChange={(e) => setLocalPath(e.target.value)}
                className="w-full h-8 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Next.js fullstack application"
              className="w-full h-8 px-3 text-xs rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
            />
          </div>

          {/* Staged Files Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Staged Files ({files.length})
              </span>
              <div className="flex items-center gap-2.5">
                {files.some((f) => shouldIgnorePath(f.path)) && (
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((f) => !shouldIgnorePath(f.path)))}
                    className="text-[10px] text-[var(--accent-primary)] hover:underline flex items-center gap-1 font-medium"
                    title="Remove virtualenv, build artifacts, and caches"
                  >
                    Filter .venv / cache ({files.filter((f) => shouldIgnorePath(f.path)).length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFiles([])}
                  className="text-[10px] text-[var(--status-danger)] hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear
                </button>
              </div>
            </div>

            <div className="max-h-40 overflow-y-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] divide-y divide-[var(--border-hairline)] text-xs font-mono">
              {files.slice(0, 80).map((file, idx) => (
                <div key={idx} className="px-3 py-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--ink-primary)] truncate">{file.path}</span>
                  <span className="text-[10px] text-[var(--ink-muted)] shrink-0">
                    {(file.content.length / 1024).toFixed(1)} KB
                  </span>
                </div>
              ))}
              {files.length > 80 && (
                <div className="px-3 py-1 text-[11px] text-[var(--ink-muted)] text-center">
                  + {files.length - 80} more files
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl border border-[var(--status-danger)]/40 bg-[var(--status-danger)]/10 text-xs text-[var(--status-danger)] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between">
            <span className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)]" />
              Ready to index and launch workspace
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-8 px-3.5 text-xs rounded-lg border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || files.length === 0}
                className="h-8 px-4 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-40 flex items-center gap-1.5 shadow-sm transition-colors"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Import & Open Workspace
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
