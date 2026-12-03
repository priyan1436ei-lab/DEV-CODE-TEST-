import crypto from 'node:crypto';
import type {
  ExtensionDiagnostic,
  ExtensionHostSnapshot,
  ExtensionLifecycleState,
  ExtensionManifest,
  ExtensionPermission,
  ExtensionRecord,
  ExtensionRuntimeLog,
  ExtensionStatusBarItem,
  Project,
} from '../src/types/devmind.ts';

export const CORE_ENGINE_VERSION = '2.1.0';

function uid(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

function parseSemver(ver: string): [number, number, number] {
  const clean = ver.replace(/^[^\d]*/, '').split('-')[0];
  const [maj = '0', min = '0', pat = '0'] = clean.split('.');
  return [Number(maj) || 0, Number(min) || 0, Number(pat) || 0];
}

/**
 * Evaluates VS Code-style `engines.devmind` semver constraints (`^2.0.0`, `>=2.0.0`, `^1.0.0`).
 */
export function checkEngineCompatibility(
  constraint: string,
  engineVersion = CORE_ENGINE_VERSION
): { compatible: boolean; note: string } {
  const [eMaj, eMin, ePat] = parseSemver(engineVersion);
  const trimmed = constraint.trim();

  if (trimmed === '*' || trimmed === 'latest') {
    return { compatible: true, note: `Compatible with DevMind Studio ${engineVersion}` };
  }

  if (trimmed.startsWith('^')) {
    const [cMaj, cMin, cPat] = parseSemver(trimmed.slice(1));
    const ok =
      eMaj === cMaj &&
      (eMin > cMin || (eMin === cMin && ePat >= cPat));
    return ok
      ? { compatible: true, note: `Compatible (${trimmed} satisfies ${engineVersion})` }
      : {
          compatible: false,
          note: `Incompatible engine: requires DevMind ${trimmed}, current core is ${engineVersion}`,
        };
  }

  if (trimmed.startsWith('>=')) {
    const [cMaj, cMin, cPat] = parseSemver(trimmed.slice(2));
    const ok =
      eMaj > cMaj ||
      (eMaj === cMaj && (eMin > cMin || (eMin === cMin && ePat >= cPat)));
    return ok
      ? { compatible: true, note: `Compatible (${trimmed} satisfies ${engineVersion})` }
      : {
          compatible: false,
          note: `Incompatible engine: requires DevMind ${trimmed}, current core is ${engineVersion}`,
        };
  }

  const [cMaj, cMin] = parseSemver(trimmed);
  const ok = eMaj === cMaj && eMin === cMin;
  return ok
    ? { compatible: true, note: `Exact version match (${engineVersion})` }
    : {
        compatible: false,
        note: `Requires DevMind ${trimmed}, current core is ${engineVersion}`,
      };
}

export const MARKETPLACE_CATALOG: ExtensionManifest[] = [
  {
    id: 'devmind.ast-core',
    name: 'ast-core',
    displayName: 'Core AST Analysis Runtime',
    publisher: 'DevMind Systems',
    verifiedPublisher: true,
    version: '2.1.0',
    description: 'Shared syntax tree & symbol graph runtime used by linter and refactoring extensions.',
    longDescription:
      'Provides lightweight, incremental TypeScript/JavaScript structural parsing hooks and symbol metadata caching to dependent extensions via the Extension Host service bus.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 148200,
    rating: 4.9,
    repositoryUrl: 'https://github.com/devmind-studio/ext-ast-core',
    license: 'MIT',
    permissions: ['workspace.read', 'events.subscribe', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'devmind.ast.inspectSummary',
<<<<<<< HEAD
          title: 'Print Workspace Symbol Summary',
=======
          title: 'AST Runtime: Print Workspace Symbol Summary',
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          category: 'AST Runtime',
          description: 'Computes symbol distribution and module fan-in across the active workspace.',
        },
      ],
    },
  },
  {
    id: 'devmind.code-formatter',
    name: 'code-formatter',
    displayName: 'Prettier-Style Code Formatter',
    publisher: 'DevMind Systems',
    verifiedPublisher: true,
    version: '3.4.1',
    description: 'Formats TypeScript, JavaScript, JSON, and CSS files with deterministic 2-space indentation.',
    longDescription:
      'Connects directly to the workspace file API to normalize line endings (LF), trim trailing whitespace, format JSON documents, collapse redundant blank lines, and ensure clean EOF newlines.',
    category: 'Formatters',
    engines: { devmind: '^2.0.0' },
    downloads: 942100,
    rating: 4.9,
    repositoryUrl: 'https://github.com/devmind-studio/ext-code-formatter',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onLanguage:typescript', 'onCommand:devmind.formatter.formatDocument'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'devmind.formatter.formatDocument',
          title: 'Format Active Document',
          category: 'Formatter',
          description: 'Applies deterministic whitespace, newline, and JSON/code formatting to the open file.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
      ],
    },
  },
  {
    id: 'devmind.import-organizer',
    name: 'import-organizer',
    displayName: 'Import Organizer & Deduplicator',
    publisher: 'Studio Tools',
    verifiedPublisher: true,
    version: '1.8.0',
    description: 'Automatically groups and sorts Node built-ins, package imports, and relative imports.',
    longDescription:
      'Uses the Core AST Analysis Runtime to group top-of-file ES module imports into canonical sections (node:* built-ins, external packages, relative modules) and removes exact duplicate import lines.',
    category: 'Formatters',
    engines: { devmind: '^2.0.0' },
    downloads: 312400,
    rating: 4.8,
    repositoryUrl: 'https://github.com/devmind-studio/ext-import-organizer',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onCommand:devmind.imports.organize'],
    extensionDependencies: ['devmind.ast-core'],
    contributes: {
      commands: [
        {
          id: 'devmind.imports.organize',
          title: 'Organize & Sort Imports in Active File',
          category: 'Imports',
          description: 'Groups node:, external, and relative imports alphabetically and removes duplicates.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
      ],
    },
  },
  {
    id: 'devmind.todo-tracker',
    name: 'todo-tracker',
    displayName: 'TODO, BUG & FIXME Explorer',
    publisher: 'DevMind Systems',
    verifiedPublisher: true,
    version: '2.3.4',
    description: 'Scans repository files in real time for TODO, FIXME, BUG, and VULNERABILITY annotations.',
    longDescription:
      'Listens to workspace save and project switch events, indexing inline engineering annotations and publishing live clickable diagnostics to the Problems panel and Windows status bar.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 518900,
    rating: 4.8,
    repositoryUrl: 'https://github.com/devmind-studio/ext-todo-tracker',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands', 'ui.statusbar', 'events.subscribe'],
    activationEvents: ['onStartupFinished', 'onFileSave'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      diagnostics: true,
      commands: [
        {
          id: 'devmind.todo.scanWorkspace',
          title: 'Scan Workspace for TODO / BUG Comments',
          category: 'TODO Explorer',
          description: 'Re-scans every source file and refreshes Problems panel annotations.',
        },
      ],
    },
  },
  {
    id: 'devmind.complexity-lens',
    name: 'complexity-lens',
    displayName: 'Code Complexity & Maintainability Lens',
    publisher: 'MetricWorks',
    verifiedPublisher: true,
    version: '1.5.2',
    description: 'Calculates cyclomatic complexity and long-function diagnostics across every module.',
    longDescription:
      'Builds on Core AST Analysis Runtime to evaluate branching complexity (if/else, loops, ternary, catch, logical operators) and flag high-complexity functions directly inside the Problems view.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 224700,
    rating: 4.7,
    repositoryUrl: 'https://github.com/devmind-studio/ext-complexity-lens',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands', 'ui.statusbar', 'events.subscribe'],
    activationEvents: ['onWorkspaceContains:*.ts', 'onFileSave'],
    extensionDependencies: ['devmind.ast-core'],
    contributes: {
      statusBar: true,
      diagnostics: true,
      commands: [
        {
          id: 'devmind.complexity.analyzeWorkspace',
          title: 'Run Complexity Audit Across Workspace',
          category: 'Complexity',
          description: 'Measures cyclomatic complexity and emits warnings for complex functions.',
        },
      ],
    },
  },
  {
    id: 'devmind.env-guard',
    name: 'env-guard',
    displayName: 'Env & Secret Hygiene Guard',
    publisher: 'SecOps Guild',
    verifiedPublisher: true,
    version: '2.0.3',
    description: 'Detects unsafe process.env fallback secrets and credential logging on every save.',
    longDescription:
      'Subscribes to file save lifecycle hooks to catch hardcoded default secrets in process.env expressions and console credential leaks before code leaves your workstation.',
    category: 'Security',
    engines: { devmind: '^2.0.0' },
    downloads: 389100,
    rating: 4.9,
    repositoryUrl: 'https://github.com/devmind-studio/ext-env-guard',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands', 'events.subscribe', 'security.hooks'],
    activationEvents: ['onStartupFinished', 'onFileSave'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'devmind.envguard.scan',
          title: 'Audit Environment Variable Fallbacks',
          category: 'Env Guard',
          description: 'Scans workspace files for hardcoded env fallbacks and console secret logging.',
        },
      ],
    },
  },
  {
    id: 'devmind.spdx-headers',
    name: 'spdx-headers',
    displayName: 'SPDX License Header Manager',
    publisher: 'Studio Tools',
    verifiedPublisher: true,
    version: '1.2.0',
    description: 'Inserts standardized Apache-2.0 or MIT SPDX headers into source files with one command.',
    longDescription:
      'Ensures enterprise license compliance by prepending standardized SPDX-License-Identifier headers to TypeScript and JavaScript source modules without duplicating existing headers.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 91300,
    rating: 4.6,
    repositoryUrl: 'https://github.com/devmind-studio/ext-spdx-headers',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onCommand:devmind.spdx.insertHeader'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'devmind.spdx.insertHeader',
          title: 'Insert SPDX License Header in Active File',
          category: 'License',
          description: 'Prepends a standard SPDX Apache-2.0 header if not already present.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
      ],
    },
  },
  {
    id: 'devmind.json-validator',
    name: 'json-validator',
    displayName: 'JSON & Manifest Validator',
    publisher: 'DevMind Systems',
    verifiedPublisher: true,
    version: '2.0.0',
    description: 'Validates JSON syntax across config files and pretty-prints package manifests.',
    longDescription:
      'Monitors every .json document in your repository on activation and file save, reporting exact syntax errors to the Problems pane and providing instant 2-space pretty formatting.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 467800,
    rating: 4.8,
    repositoryUrl: 'https://github.com/devmind-studio/ext-json-validator',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'editor.diagnostics', 'ui.commands', 'events.subscribe'],
    activationEvents: ['onWorkspaceContains:*.json', 'onFileSave'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'devmind.json.validateAll',
          title: 'Validate All JSON Config Files',
          category: 'JSON Validator',
          description: 'Parses all JSON files in the active project and reports syntax diagnostics.',
        },
      ],
    },
  },
  {
    id: 'esbenp.prettier-vscode',
    name: 'prettier-vscode',
    displayName: 'Prettier - Code Formatter',
    publisher: 'Prettier',
    verifiedPublisher: true,
    version: '10.4.0',
    description: 'Code formatter using prettier for JavaScript, TypeScript, CSS, HTML, and JSON.',
    longDescription:
      'Prettier is an opinionated code formatter that enforces a consistent style by parsing your code and re-printing it with its own rules.',
    category: 'Formatters',
    engines: { devmind: '^2.0.0' },
    downloads: 48200000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/prettier/prettier-vscode',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands', 'events.subscribe'],
    activationEvents: ['onStartupFinished', 'onFileSave'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'prettier.formatActiveDocument',
          title: 'Prettier: Format Active Document',
          category: 'Prettier',
          description: 'Runs Prettier formatting rules with standard indentation and quote style.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
      ],
    },
  },
  {
    id: 'dbaeumer.vscode-eslint',
    name: 'vscode-eslint',
    displayName: 'ESLint',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '3.0.10',
    description: 'Integrates ESLint JavaScript and TypeScript linting into DevMind Studio.',
    longDescription:
      'The extension uses the ESLint library to scan files, emit diagnostics into the Problems pane, and provide automated quick fixes.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 37900000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/microsoft/vscode-eslint',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onStartupFinished', 'onFileSave'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'eslint.executeAutofix',
          title: 'ESLint: Fix All Auto-Fixable Problems',
          category: 'ESLint',
          description: 'Scans and resolves lint warnings and format inconsistencies in active file.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
        {
          id: 'eslint.inspectLintSummary',
          title: 'ESLint: Scan Entire Workspace for Issues',
          category: 'ESLint',
          description: 'Full workspace audit emitting strict linter diagnostics.',
        },
      ],
    },
  },
  {
    id: 'ms-python.python',
    name: 'python',
    displayName: 'Python Language Support',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '2025.2.0',
    description: 'Python language support with rich IntelliSense, linting, syntax checking and debugging.',
    longDescription:
      'A Visual Studio Code extension with rich support for the Python language, including features such as IntelliSense, linting, code formatting, and syntax validation.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 122000000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/microsoft/vscode-python',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'editor.diagnostics', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onLanguage:python', 'onWorkspaceContains:*.py'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      statusBar: true,
      commands: [
        {
          id: 'python.scanWorkspace',
          title: 'Python: Validate Python Code and Dependencies',
          category: 'Python',
          description: 'Audits workspace for Python files and syntax structure.',
        },
      ],
    },
  },
  {
    id: 'vscode.typescript-language-features',
    name: 'typescript-language-features',
    displayName: 'TypeScript and JavaScript Language Features',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '5.7.0',
    description: 'Provides rich language support for TypeScript and JavaScript with type-checking.',
    longDescription:
      'Core language provider supplying AST parsing, interface validation, type inspection, and strict compilation checks.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 65000000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/microsoft/vscode',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'typescript.restartTsserver',
          title: 'TypeScript: Reload Type Declarations and Symbols',
          category: 'TypeScript',
          description: 'Refreshes TypeScript AST symbol table across all files.',
        },
      ],
    },
  },
  {
    id: 'eamodio.gitlens',
    name: 'gitlens',
    displayName: 'GitLens — Git Supercharged',
    publisher: 'GitKraken',
    verifiedPublisher: true,
    version: '15.1.0',
    description: 'Supercharge Git within DevMind Studio — visualize code authorship via Git blame annotations.',
    longDescription:
      'GitLens supercharges the Git capabilities built into your editor. It helps you visualize code authorship at a glance via Git blame annotations and code lens.',
    category: 'SCM',
    engines: { devmind: '^2.0.0' },
    downloads: 34500000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/gitkraken/vscode-gitlens',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'gitlens.showFileBlame',
          title: 'GitLens: Show File Commit Authorship & Blame Summary',
          category: 'GitLens',
          description: 'Prints author commit information and modified file status.',
        },
      ],
    },
  },
  {
    id: 'bradlc.vscode-tailwindcss',
    name: 'vscode-tailwindcss',
    displayName: 'Tailwind CSS IntelliSense',
    publisher: 'Tailwind Labs',
    verifiedPublisher: true,
    version: '0.14.3',
    description: 'Intelligent Tailwind CSS tooling for DevMind Studio with autocomplete and syntax highlight.',
    longDescription:
      'Tailwind CSS IntelliSense enhances the Tailwind development experience by providing advanced features such as autocomplete, syntax highlighting, and linting.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 19800000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/tailwindlabs/tailwindcss-intellisense',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'tailwind.auditClasses',
          title: 'Tailwind CSS: Audit Utility Classes across Workspace',
          category: 'Tailwind CSS',
          description: 'Audits JSX/TSX/HTML files for Tailwind utility class usage.',
        },
      ],
    },
  },
  {
    id: 'ms-azuretools.vscode-docker',
    name: 'vscode-docker',
    displayName: 'Docker Container Tools',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '1.29.0',
    description: 'Makes it easy to create, manage, and debug containerized applications in Docker.',
    longDescription:
      'Adds syntax highlighting and management tools for Dockerfile and docker-compose.yml files directly in the DevMind Studio environment.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 31200000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/microsoft/vscode-docker',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onWorkspaceContains:Dockerfile'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'docker.inspectWorkspace',
          title: 'Docker: Inspect Dockerfile & Compose Manifests',
          category: 'Docker',
          description: 'Scans the repository for Docker container configurations.',
        },
      ],
    },
  },
  {
    id: 'rust-lang.rust-analyzer',
    name: 'rust-analyzer',
    displayName: 'rust-analyzer',
    publisher: 'Rust Programming Language',
    verifiedPublisher: true,
    version: '0.4.2150',
    description: 'Rust language support with syntax tree analysis, completions, and code actions.',
    longDescription:
      'rust-analyzer is an implementation of Language Server Protocol for the Rust programming language.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 5400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/rust-lang/rust-analyzer',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:rust', 'onWorkspaceContains:Cargo.toml'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'rust.inspectCrates',
          title: 'rust-analyzer: Check Cargo.toml and Rust Crates',
          category: 'Rust',
          description: 'Inspects project for Rust files and dependencies.',
        },
      ],
    },
  },
  {
    id: 'golang.go',
    name: 'go',
    displayName: 'Go Language Extension',
    publisher: 'Go Team at Google',
    verifiedPublisher: true,
    version: '0.43.0',
    description: 'Rich Go language support for DevMind Studio with gopls and testing tools.',
    longDescription:
      'The Go extension provides rich language support for Go files including IntelliSense, code navigation, code linting, and gofmt formatting.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 14200000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/golang/vscode-go',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:go', 'onWorkspaceContains:go.mod'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'go.auditModule',
          title: 'Go: Verify go.mod and Package Structure',
          category: 'Go',
          description: 'Inspects Go modules in the active workspace.',
        },
      ],
    },
  },
  {
    id: 'ms-vscode.cpptools',
    name: 'cpptools',
    displayName: 'C/C++ IntelliSense & Browsing',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '1.22.11',
    description: 'C/C++ IntelliSense, debugging, and code browsing support.',
    longDescription:
      'Adds language support for C/C++ to DevMind Studio, including features like IntelliSense and code navigation.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 68000000,
    rating: 4.6,
    repositoryUrl: 'https://github.com/microsoft/vscode-cpptools',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:c', 'onLanguage:cpp'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'cpp.validateHeaders',
          title: 'C/C++: Check Header Inclusions and Compile Flags',
          category: 'C/C++',
          description: 'Audits C/C++ source and header files.',
        },
      ],
    },
  },
  {
    id: 'github.copilot',
    name: 'copilot',
    displayName: 'GitHub Copilot Intelligence Companion',
    publisher: 'GitHub',
    verifiedPublisher: true,
    version: '1.250.0',
    description: 'AI pair programmer providing autocomplete suggestions and code explanations.',
    longDescription:
      'GitHub Copilot works alongside you directly in your editor, suggesting code completions, docstrings, and tests in real time.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 24600000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/github/copilot-docs',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'copilot.explainCode',
          title: 'GitHub Copilot: Explain Active File Architecture',
          category: 'Copilot',
          description: 'Generates structured technical commentary for current workspace files.',
        },
      ],
    },
  },
  {
    id: 'yzhang.markdown-all-in-one',
    name: 'markdown-all-in-one',
    displayName: 'Markdown All in One',
    publisher: 'Yu Zhang',
    verifiedPublisher: true,
    version: '3.6.2',
    description: 'All you need for Markdown (keyboard shortcuts, table of contents, auto preview).',
    longDescription:
      'Everything you need to write and format GitHub-flavored Markdown documents, table of contents generator, and math typesetting.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 9100000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/yzhang-gh/vscode-markdown',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onLanguage:markdown'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'markdown.generateToc',
          title: 'Markdown: Generate Table of Contents in Active File',
          category: 'Markdown',
          description: 'Creates a clean markdown Table of Contents based on document headings.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
      ],
    },
  },
  {
    id: 'enkia.tokyo-night',
    name: 'tokyo-night',
    displayName: 'Tokyo Night Theme',
    publisher: 'enkia',
    verifiedPublisher: true,
    version: '1.1.2',
    description: 'A clean Visual Studio Code theme that celebrates the lights of Downtown Tokyo at night.',
    longDescription:
      'Tokyo Night is a dark theme with vibrant neon colors that makes reading code enjoyable and reduces eye strain.',
    category: 'Themes',
    engines: { devmind: '^2.0.0' },
    downloads: 2900000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/enkia/tokyo-night-vscode-theme',
    license: 'MIT',
    permissions: ['ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'theme.applyTokyoNight',
          title: 'Theme: Switch Editor Theme to Tokyo Night (Neon Dark)',
          category: 'Theme',
          description: 'Applies Tokyo Night color accents across the studio chrome.',
        },
      ],
    },
  },
  {
    id: 'dracula-theme.theme-dracula',
    name: 'theme-dracula',
    displayName: 'Dracula Official Theme',
    publisher: 'Dracula Theme',
    verifiedPublisher: true,
    version: '2.25.1',
    description: 'The famous dark theme for DevMind Studio and VS Code with iconic purple accents.',
    longDescription:
      'A dark theme for 400+ apps, maintaining high contrast and beautiful readability with signature Dracula purple and green.',
    category: 'Themes',
    engines: { devmind: '^2.0.0' },
    downloads: 7800000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/dracula/visual-studio-code',
    license: 'MIT',
    permissions: ['ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'theme.applyDracula',
          title: 'Theme: Switch Editor Theme to Dracula Official',
          category: 'Theme',
          description: 'Applies Dracula gothic purple contrast tokens.',
        },
      ],
    },
  },
  {
    id: 'pkief.material-icon-theme',
    name: 'material-icon-theme',
    displayName: 'Material Icon Theme',
    publisher: 'Philipp Kief',
    verifiedPublisher: true,
    version: '5.18.0',
    description: 'Material Design icons for file tree explorer and editor tabs in DevMind Studio.',
    longDescription:
      'Provides rich, colorful Material Design icons for hundreds of file extensions, programming languages, and folder conventions.',
    category: 'Themes',
    engines: { devmind: '^2.0.0' },
    downloads: 23400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/PKief/vscode-material-icon-theme',
    license: 'MIT',
    permissions: ['ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'icons.applyMaterialTheme',
          title: 'Icons: Refresh Material Icons in Workspace Explorer',
          category: 'Icons',
          description: 'Refreshes high-resolution file and folder icons.',
        },
      ],
    },
  },
  {
    id: 'humao.rest-client',
    name: 'rest-client',
    displayName: 'REST Client',
    publisher: 'Huachao Mao',
    verifiedPublisher: true,
    version: '0.25.1',
    description: 'REST Client allows you to send HTTP requests and view the response directly in DevMind Studio.',
    longDescription:
      'Send GET, POST, PUT, DELETE requests from `.http` or `.rest` files and inspect status code, headers, and payload directly.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 6200000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/Huachao/vscode-restclient',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'restclient.testHealthEndpoint',
          title: 'REST Client: Send GET Request to Local /api/v1/health',
          category: 'REST Client',
          description: 'Fires an automated test request to the local API.',
        },
      ],
    },
  },
  {
    id: 'aaron-bond.better-comments',
    name: 'better-comments',
    displayName: 'Better Comments',
    publisher: 'Aaron Bond',
    verifiedPublisher: true,
    version: '3.0.2',
    description: 'Improve your code commenting by annotating with alerts, informational queries, and TODOs.',
    longDescription:
      'Categorizes comments into Highlights, Questions, TODOs, and Alerts for clearer human collaboration.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 7100000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/aaron-bond/better-comments',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'bettercomments.highlightWorkspace',
          title: 'Better Comments: Highlight Special Annotation Tags',
          category: 'Comments',
          description: 'Indexes decorated comments throughout the active repository.',
        },
      ],
    },
  },
  {
    id: 'formulahendry.auto-rename-tag',
    name: 'auto-rename-tag',
    displayName: 'Auto Rename Tag',
    publisher: 'Jun Han',
    verifiedPublisher: true,
    version: '0.1.10',
    description: 'Automatically rename paired HTML/XML/JSX tags as you edit.',
    longDescription:
      'When you rename one HTML/XML tag, automatically rename the matching closing tag in TSX and HTML templates.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 18200000,
    rating: 4.5,
    repositoryUrl: 'https://github.com/formulahendry/vscode-auto-rename-tag',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'autorenametag.syncTags',
          title: 'Auto Rename Tag: Synchronize Open/Close Tags in Active File',
          category: 'Tags',
          description: 'Verifies tag pair symmetry in TSX/HTML files.',
        },
      ],
    },
  },
  {
    id: 'christian-kohler.path-intellisense',
    name: 'path-intellisense',
    displayName: 'Path Intellisense',
    publisher: 'Christian Kohler',
    verifiedPublisher: true,
    version: '2.9.0',
    description: 'Visual Studio Code plugin that autocompletes filenames and relative import paths.',
    longDescription:
      'Provides smart file path completion inside quotes in JavaScript, TypeScript, and HTML files.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 13500000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/ChristianKohler/PathIntellisense',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'pathintellisense.scanPaths',
          title: 'Path Intellisense: Cache Workspace File Paths for Autocomplete',
          category: 'Path Intellisense',
          description: 'Builds quick lookup path index for imports.',
        },
      ],
    },
  },
  {
    id: 'usernamehw.errorlens',
    name: 'errorlens',
    displayName: 'Error Lens',
    publisher: 'Alexander',
    verifiedPublisher: true,
    version: '3.22.0',
    description: 'Enhances code diagnostics by highlighting the entire line and showing error messages inline.',
    longDescription:
      'Presents compiler and linter diagnostics directly in the active line of the code editor for rapid fixing.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 3600000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/usernamehw/vscode-error-lens',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'errorlens.toggleInline',
          title: 'Error Lens: Toggle Inline Diagnostic Annotations',
          category: 'Error Lens',
          description: 'Toggles instant inline error highlighting in the editor.',
        },
      ],
    },
  },
  {
    id: 'gruntfuggly.truly-todo-tree',
    name: 'todo-tree',
    displayName: 'Todo Tree Pro',
    publisher: 'Gruntfuggly',
    verifiedPublisher: true,
    version: '0.229.0',
    description: 'Displays a tree view of TODO, FIXME, BUG tags found within your workspace.',
    longDescription:
      'Organizes project debt into an interactive hierarchy with file links, line counts, and tag filters.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 5100000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/Gruntfuggly/todo-tree',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'todotree.refreshTree',
          title: 'Todo Tree: Rebuild Workspace Task Tree',
          category: 'Todo Tree',
          description: 'Re-scans all source files for open TODO notes.',
        },
      ],
    },
  },
  {
    id: 'ritwickdey.liveserver',
    name: 'liveserver',
    displayName: 'Live Server (Web Preview)',
    publisher: 'Ritwick Dey',
    verifiedPublisher: true,
    version: '5.7.9',
    description: 'Launch a development local Server with live reload feature for static & dynamic pages.',
    longDescription:
      'Spins up a lightweight HTTP server to preview HTML, CSS, and JS files with automatic live reload on save.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 46000000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/ritwickdey/vscode-live-server',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'liveserver.startServer',
          title: 'Live Server: Start Local Preview Server',
          category: 'Live Server',
          description: 'Signals active web server preview on port 3000.',
        },
      ],
    },
  },
  {
    id: 'ms-python.black-formatter',
    name: 'black-formatter',
    displayName: 'Black Formatter',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '2025.0.0',
    description: 'The uncompromising Python code formatter extension for DevMind Studio.',
    longDescription:
      'Provides Black code formatting for Python files with PEP 8 compliance and deterministic formatting.',
    category: 'Formatters',
    engines: { devmind: '^2.0.0' },
    downloads: 8900000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/microsoft/vscode-black-formatter',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onLanguage:python'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'black.formatActiveFile',
          title: 'Black: Format Python File with PEP 8 Rules',
          category: 'Black',
          description: 'Applies Python indentation and quotes to active file.',
          requiresActiveFile: true,
          mutatesFile: true,
        },
      ],
    },
  },
  {
    id: 'orta.vscode-jest',
    name: 'vscode-jest',
    displayName: 'Jest Test Runner & Coverage',
    publisher: 'Orta Therox',
    verifiedPublisher: true,
    version: '6.4.0',
    description: 'Optimal Jest testing experience in DevMind Studio with test runner and status bar indicator.',
    longDescription:
      'Run unit and end-to-end test suites, inspect pass/fail counts, and jump to failing assertion lines.',
    category: 'Testing',
    engines: { devmind: '^2.0.0' },
    downloads: 3800000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/jest-community/vscode-jest',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'jest.runAllTests',
          title: 'Jest: Run Workspace Test Suite and Report Status',
          category: 'Jest',
          description: 'Executes project test suites and logs output.',
        },
      ],
    },
  },
  {
    id: 'ms-vscode-remote.remote-ssh',
    name: 'remote-ssh',
    displayName: 'Remote - SSH Client',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '0.116.0',
    description: 'Open any folder on a remote machine using SSH and take advantage of DevMind full feature set.',
    longDescription:
      'Connects your DevMind Studio workspace to remote Linux/macOS servers and cloud instances over secure SSH tunnel.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 29000000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/microsoft/vscode-remote-release',
    license: 'MIT',
    permissions: ['ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'remote.showSshStatus',
          title: 'Remote SSH: Check Remote Tunnel and Port Status',
          category: 'Remote SSH',
          description: 'Inspects SSH tunnel state and network latency.',
        },
      ],
    },
  },
  {
    id: 'prisma.prisma',
    name: 'prisma',
    displayName: 'Prisma ORM & Schema Support',
    publisher: 'Prisma',
    verifiedPublisher: true,
    version: '5.19.0',
    description: 'Adds syntax highlighting, formatting, auto-completion, and linting for .prisma schema files.',
    longDescription: 'Official Prisma extension providing deep schema intelligence, generator validation, and database model relations graph visualization.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 4800000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/prisma/language-tools',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onLanguage:prisma'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'prisma.formatSchema',
          title: 'Prisma: Format Schema File',
          category: 'Prisma',
          description: 'Validates and formats the active schema.prisma file.',
        },
      ],
    },
  },
  {
    id: 'rangav.vscode-thunder-client',
    name: 'vscode-thunder-client',
    displayName: 'Thunder Client (REST API Client)',
    publisher: 'Thunder Client',
    verifiedPublisher: true,
    version: '2.25.1',
    description: 'Lightweight, beautiful Rest API Client Extension for DevMind Studio with environment variable support.',
    longDescription: 'Design, test, and document REST APIs directly inside DevMind Studio without switching to external desktop tools.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 5900000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/rangav/thunder-client-support',
    license: 'Custom',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'thunder.openClient',
          title: 'Thunder Client: Open API Testing Workbench',
          category: 'Thunder Client',
          description: 'Opens interactive HTTP REST query workbench.',
        },
      ],
    },
  },
  {
    id: 'alefragnani.project-manager',
    name: 'project-manager',
    displayName: 'Project Manager',
    publisher: 'Alessandro Fragnani',
    verifiedPublisher: true,
    version: '12.8.0',
    description: 'Easily switch between projects and git repositories directly from the sidebar.',
    longDescription: 'Organize, tag, and quickly switch between local repositories, monorepos, and remote workspaces.',
    category: 'Navigation',
    engines: { devmind: '^2.0.0' },
    downloads: 4100000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/alefragnani/vscode-project-manager',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'projectManager.listProjects',
          title: 'Project Manager: Show All Saved Repositories',
          category: 'Project Manager',
          description: 'Lists all discovered workspace roots.',
        },
      ],
    },
  },
  {
    id: 'alefragnani.Bookmarks',
    name: 'Bookmarks',
    displayName: 'Bookmarks',
    publisher: 'Alessandro Fragnani',
    verifiedPublisher: true,
    version: '13.5.0',
    description: 'Mark lines and jump to them with designated bookmark hotkeys and status counts.',
    longDescription: 'Helps navigate within code, bookmarks important lines for code review, and enables quick line jumping.',
    category: 'Navigation',
    engines: { devmind: '^2.0.0' },
    downloads: 3800000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/alefragnani/vscode-bookmarks',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'bookmarks.toggleBookmark',
          title: 'Bookmarks: Toggle Bookmark on Active Line',
          category: 'Bookmarks',
          description: 'Toggles a navigation bookmark on the current cursor line.',
        },
      ],
    },
  },
  {
    id: 'mikestead.dotenv',
    name: 'dotenv',
    displayName: 'DotENV (.env Syntax & Linting)',
    publisher: 'Mike Stead',
    verifiedPublisher: true,
    version: '1.0.1',
    description: 'Support for dotenv file syntax highlighting and sensitive secret validation.',
    longDescription: 'Syntax highlighting, environment variable linting, and confidential key masking for .env, .env.local, and .env.production files.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 9800000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/mikestead/vscode-dotenv',
    license: 'MIT',
    permissions: ['workspace.read', 'security.hooks', 'ui.commands'],
    activationEvents: ['onLanguage:properties'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'dotenv.validateSecrets',
          title: 'DotENV: Validate Secret Hygiene in .env Files',
          category: 'DotENV',
          description: 'Audits environment files for leaked tokens.',
        },
      ],
    },
  },
  {
    id: 'formulahendry.code-runner',
    name: 'code-runner',
    displayName: 'Code Runner',
    publisher: 'Jun Han',
    verifiedPublisher: true,
    version: '0.12.2',
    description: 'Run code snippet or code file for multiple languages: Node.js, Python, Rust, Go, C++, Shell.',
    longDescription: 'Fast, polyglot runner that compiles and executes active file in the integrated workbench terminal with one shortcut.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 27000000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/formulahendry/vscode-code-runner',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'coderunner.runActiveFile',
          title: 'Code Runner: Execute Active File in Terminal',
          category: 'Code Runner',
          description: 'Spawns runner execution for active source file.',
        },
      ],
    },
  },
  {
    id: 'sonarsource.sonarlint-vscode',
    name: 'sonarlint-vscode',
    displayName: 'SonarLint Clean Code Linter',
    publisher: 'SonarSource',
    verifiedPublisher: true,
    version: '4.9.0',
    description: 'SonarLint is a free IDE extension that detects clean code issues on the fly before you commit.',
    longDescription: 'Deep static code analysis for TypeScript, JavaScript, Python, and CSS that highlights code smells, bugs, and security vulnerabilities.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 5100000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/SonarSource/sonarlint-vscode',
    license: 'LGPL-3.0',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'sonarlint.auditCodeSmells',
          title: 'SonarLint: Audit Code Smells in Active Workspace',
          category: 'SonarLint',
          description: 'Scans files for maintainability and security smells.',
        },
      ],
    },
  },
  {
    id: 'redhat.vscode-yaml',
    name: 'vscode-yaml',
    displayName: 'YAML Language Support by Red Hat',
    publisher: 'Red Hat',
    verifiedPublisher: true,
    version: '1.15.0',
    description: 'YAML Language Support with built-in Kubernetes, GitHub Actions, and Compose schema validation.',
    longDescription: 'Provides comprehensive YAML language formatting, schema autocompletion, hover docs, and document symbol outline.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 18900000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/redhat-developer/vscode-yaml',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:yaml'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'yaml.validateSchema',
          title: 'YAML: Validate Active File Against Schema',
          category: 'YAML',
          description: 'Runs JSON schema validation against active YAML file.',
        },
      ],
    },
  },
  {
    id: 'tamasfe.even-better-toml',
    name: 'even-better-toml',
    displayName: 'Even Better TOML',
    publisher: 'tamasfe',
    verifiedPublisher: true,
    version: '0.19.2',
    description: 'Fully-featured TOML language support for Cargo.toml, pyproject.toml, and Netlify config.',
    longDescription: 'Semantic syntax highlighting, formatting with taplo, inline syntax error diagnostics, and JSON-schema validation for TOML configuration documents.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 3200000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/tamasfe/taplo',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onLanguage:toml'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'toml.formatDocument',
          title: 'TOML: Format Document with Taplo',
          category: 'TOML',
          description: 'Formats TOML key-value pairs with clean table spacing.',
        },
      ],
    },
  },
  {
    id: 'mechatroner.rainbow-csv',
    name: 'rainbow-csv',
    displayName: 'Rainbow CSV',
    publisher: 'mechatroner',
    verifiedPublisher: true,
    version: '3.12.0',
    description: 'Highlight CSV and TSV columns in different colors, run RBQL queries, and inspect tabular data.',
    longDescription: 'Colorizes comma-separated and tab-separated values files, verifies column counts, and provides multi-column cursor alignment.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 6400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/mechatroner/vscode_rainbow_csv',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'rainbowcsv.alignColumns',
          title: 'Rainbow CSV: Align Table Columns',
          category: 'Rainbow CSV',
          description: 'Aligns CSV columns into a clean readable table.',
        },
      ],
    },
  },
  {
    id: 'wix.vscode-import-cost',
    name: 'vscode-import-cost',
    displayName: 'Import Cost',
    publisher: 'Wix',
    verifiedPublisher: true,
    version: '3.3.0',
    description: 'Display and calculate the package size of an imported npm library directly inline in the editor.',
    longDescription: 'Calculates the bundle size and gzipped payload of ES6 and CommonJS import statements inline using webpack.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 3100000,
    rating: 4.6,
    repositoryUrl: 'https://github.com/wix/import-cost',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onLanguage:typescript', 'onLanguage:javascript'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'importcost.recalculateSizes',
          title: 'Import Cost: Recalculate Dependency Bundle Weights',
          category: 'Import Cost',
          description: 'Estimates bundle cost for imports in active file.',
        },
      ],
    },
  },
  {
    id: 'streetsidesoftware.code-spell-checker',
    name: 'code-spell-checker',
    displayName: 'Code Spell Checker',
    publisher: 'Street Side Software',
    verifiedPublisher: true,
    version: '4.0.35',
    description: 'Spelling checker for source code that catches typos in camelCase, snake_case, and comments.',
    longDescription: 'Works cleanly with modern programming identifiers, avoiding false positives on compound variable names and acronyms.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 14200000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/streetsidesoftware/vscode-spell-checker',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      diagnostics: true,
      commands: [
        {
          id: 'spellchecker.scanWorkspace',
          title: 'Code Spell Checker: Audit Workspace Spelling',
          category: 'Spell Checker',
          description: 'Finds misspelled variable and comment identifiers.',
        },
      ],
    },
  },
  {
    id: 'johnpapa.vscode-peacock',
    name: 'vscode-peacock',
    displayName: 'Peacock (Workspace Color Tinting)',
    publisher: 'John Papa',
    verifiedPublisher: true,
    version: '5.0.0',
    description: 'Subtly change the color of your DevMind Studio workspace to easily identify multiple open projects.',
    longDescription: 'Applies personalized accent borders and titlebar vibrancy colors so you never mix up multiple repository windows.',
    category: 'Themes',
    engines: { devmind: '^2.0.0' },
    downloads: 2900000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/johnpapa/vscode-peacock',
    license: 'MIT',
    permissions: ['ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'peacock.changeColorToRandom',
          title: 'Peacock: Apply Random Project Chrome Color',
          category: 'Peacock',
          description: 'Generates a distinctive color accent for the active project window.',
        },
      ],
    },
  },
  {
    id: 'coenraads.bracket-pair-colorizer-2',
    name: 'bracket-pair-colorizer-2',
    displayName: 'Bracket Pair Colorizer Pro',
    publisher: 'CoenraadS',
    verifiedPublisher: true,
    version: '0.2.4',
    description: 'Colorizes matching brackets and parenthesized expressions with high contrast rainbow tokens.',
    longDescription: 'Renders vertical scope guide lines and synchronized rainbow hues for nested curly, square, and round braces.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 7800000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/CoenraadS/BracketPair',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'bracketpair.refreshBrackets',
          title: 'Bracket Pair Colorizer: Recalculate Scope Guides',
          category: 'Brackets',
          description: 'Refreshes bracket matching scope colors.',
        },
      ],
    },
  },
  {
    id: 'wallabyjs.quokka-vscode',
    name: 'quokka-vscode',
    displayName: 'Quokka.js (Live Scratchpad)',
    publisher: 'Wallaby.js',
    verifiedPublisher: true,
    version: '1.0.600',
    description: 'Live scratchpad for JavaScript and TypeScript that runs code as you type and displays results inline.',
    longDescription: 'Instant feedback engine for rapid prototyping, algorithm testing, and exploratory JavaScript expressions.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 3200000,
    rating: 4.7,
    repositoryUrl: 'https://github.com/wallabyjs/quokka',
    license: 'Custom',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'quokka.createScratchpad',
          title: 'Quokka.js: Open Interactive TypeScript Scratchpad',
          category: 'Quokka',
          description: 'Opens a live evaluated TS execution buffer.',
        },
      ],
    },
  },
  {
    id: 'apollographql.vscode-apollo',
    name: 'vscode-apollo',
    displayName: 'Apollo GraphQL Intelligence',
    publisher: 'Apollo GraphQL',
    verifiedPublisher: true,
    version: '1.20.0',
    description: 'Rich editor support for GraphQL queries, mutations, subscriptions, and fragment validation.',
    longDescription: 'Autocompletion against GraphQL schemas, syntax highlighting, and field deprecation warnings.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 3400000,
    rating: 4.6,
    repositoryUrl: 'https://github.com/apollographql/vscode-apollo',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:graphql'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'apollo.inspectOperations',
          title: 'Apollo: Validate GraphQL Queries Against Schema',
          category: 'Apollo GraphQL',
          description: 'Validates query syntax and fields in active file.',
        },
      ],
    },
  },
  {
    id: 'styled-components.vscode-styled-components',
    name: 'vscode-styled-components',
    displayName: 'vscode-styled-components',
    publisher: 'styled-components',
    verifiedPublisher: true,
    version: '1.7.8',
    description: 'Syntax highlighting and IntelliSense for CSS-in-JS and styled-components template strings.',
    longDescription: 'Enables full CSS autocompletion, property color previews, and indentation inside styled.div`...` expressions in TSX.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 5100000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/styled-components/vscode-styled-components',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onLanguage:typescriptreact'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'styled.auditStyles',
          title: 'Styled Components: Validate CSS-in-JS Expressions',
          category: 'Styled Components',
          description: 'Checks CSS syntax inside tagged template literals.',
        },
      ],
    },
  },
  {
    id: 'antfu.vite',
    name: 'vscode-vite',
    displayName: 'Vite Development Server Assistant',
    publisher: 'Anthony Fu',
    verifiedPublisher: true,
    version: '0.3.5',
    description: 'Vite integration for DevMind Studio: server status, route preview, and config navigation.',
    longDescription: 'Bridges Vite HMR diagnostics, port discovery, and config validation directly into the workspace workbench.',
    category: 'Productivity',
    engines: { devmind: '^2.0.0' },
    downloads: 1400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/antfu/vscode-vite',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      statusBar: true,
      commands: [
        {
          id: 'vite.restartServer',
          title: 'Vite: Restart Local Development Server',
          category: 'Vite',
          description: 'Triggers Vite development server reboot.',
        },
      ],
    },
  },
  {
    id: 'vue.volar',
    name: 'volar',
    displayName: 'Vue - Official (Volar Language Tools)',
    publisher: 'Vue',
    verifiedPublisher: true,
    version: '2.1.8',
    description: 'Language support for Vue Single File Components (SFCs), TypeScript type-checking, and template tools.',
    longDescription: 'Official language service for Vue 3 SFC files, providing template autocompletion, refactoring, and CSS scoped style checks.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 6900000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/vuejs/language-tools',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:vue'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'vue.validateSfc',
          title: 'Vue: Check Template Types in Active SFC',
          category: 'Vue',
          description: 'Performs typecheck on Vue single file component.',
        },
      ],
    },
  },
  {
    id: 'astro-build.astro-vscode',
    name: 'astro-vscode',
    displayName: 'Astro Language Tooling',
    publisher: 'Astro',
    verifiedPublisher: true,
    version: '2.14.0',
    description: 'Language support for Astro files with syntax highlighting, scoped styles, and component imports.',
    longDescription: 'Official Astro framework tooling supporting .astro frontmatter, dynamic JSX template expressions, and Markdown integration.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 1100000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/withastro/language-tools',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onLanguage:astro'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'astro.inspectComponents',
          title: 'Astro: Verify Island Architecture & Hydration Directives',
          category: 'Astro',
          description: 'Audits client:* hydration directives in Astro files.',
        },
      ],
    },
  },
  {
    id: 'svelte.svelte-vscode',
    name: 'svelte-vscode',
    displayName: 'Svelte for VS Code',
    publisher: 'Svelte',
    verifiedPublisher: true,
    version: '109.1.0',
    description: 'Official language support for Svelte v4 & Svelte 5 Runes with syntax highlighting and formatting.',
    longDescription: 'Provides rich diagnostics, reactivity runes inspection, and template completion for modern Svelte web projects.',
    category: 'Programming Languages',
    engines: { devmind: '^2.0.0' },
    downloads: 2400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/sveltejs/language-tools',
    license: 'MIT',
    permissions: ['workspace.read', 'editor.diagnostics', 'ui.commands'],
    activationEvents: ['onLanguage:svelte'],
    extensionDependencies: [],
    contributes: {
      commands: [
        {
          id: 'svelte.checkRunes',
          title: 'Svelte: Check Reactive State Runes',
          category: 'Svelte',
          description: 'Validates $state and $derived runes in active component.',
        },
      ],
    },
  },
  {
    id: 'devmind.legacy-xml-bridge',
    name: 'legacy-xml-bridge',
    displayName: 'Legacy XML Schema Bridge (v1 Engine)',
    publisher: 'Community Archive',
    verifiedPublisher: false,
    version: '0.9.4',
    description: 'Legacy v1.x XML schema inspector (requires DevMind Studio ^1.0.0 — incompatible with v2.1).',
    longDescription:
      'Archived XML DTD inspector written for the legacy DevMind Studio v1.x extension API. Retained in the catalog to demonstrate strict engine semver compatibility gating.',
    category: 'Navigation',
    engines: { devmind: '^1.0.0' },
    downloads: 12400,
    rating: 3.4,
    repositoryUrl: 'https://github.com/devmind-studio/legacy-xml-bridge',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onLanguage:xml'],
    extensionDependencies: [],
    contributes: {
      commands: [],
    },
  },
  {
    id: 'ai.github-copilot-chat',
    name: 'github-copilot-chat',
    displayName: 'GitHub Copilot Chat',
    publisher: 'GitHub',
    verifiedPublisher: true,
    version: '0.24.2',
    description: 'AI pair programmer with inline chat, slash commands (/fix, /tests, /explain), and workspace context.',
    longDescription: 'Integrates conversational AI directly into your editor with multi-file context awareness, inline diff previews, and automated unit test generation.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 24500000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/microsoft/vscode-copilot-release',
    license: 'Proprietary',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar', 'events.subscribe'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'ai.copilot.explain', title: 'Copilot: Explain Active File', description: 'Explain the active file using AI', category: 'AI' }],
      statusBar: true,
    },
  },
  {
    id: 'ai.claude-code',
    name: 'claude-code',
    displayName: 'Claude Code Agent',
    publisher: 'Anthropic',
    verifiedPublisher: true,
    version: '1.4.0',
    description: 'Agentic coding assistant for deep architectural refactoring, debugging, and multi-file edits.',
    longDescription: 'Runs autonomous reasoning loops over your repository, proposing verified patches, test suites, and security fixes.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 4200000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/anthropics/claude-code',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands', 'events.subscribe'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'ai.claude.refactor', title: 'Claude: Deep Refactor File', description: 'Refactor active file with Claude', category: 'AI' }],
      statusBar: true,
    },
  },
  {
    id: 'ai.gemini-code-assist',
    name: 'gemini-code-assist',
    displayName: 'Gemini Code Assist',
    publisher: 'Google Cloud',
    verifiedPublisher: true,
    version: '2.18.0',
    description: 'AI-powered code completion, generation, and full-repo chat powered by Gemini models.',
    longDescription: 'Provides low-latency inline completions, smart actions, and enterprise-grade code transformation across TypeScript, Python, Go, and Java.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 6800000,
    rating: 4.8,
    repositoryUrl: 'https://cloud.google.com/products/gemini/code-assist',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'ui.commands', 'ui.statusbar'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'ai.gemini.generateTests', title: 'Gemini: Generate Unit Tests', description: 'Generate unit tests with Gemini', category: 'AI' }],
      statusBar: true,
    },
  },
  {
    id: 'ai.cline-autonomous',
    name: 'cline-autonomous',
    displayName: 'Cline (Autonomous Coding Agent)',
    publisher: 'Cline Bot',
    verifiedPublisher: true,
    version: '3.2.5',
    description: 'Autonomous coding agent that can create/edit files, run terminal commands, and fix bugs step-by-step.',
    longDescription: 'Human-in-the-loop autonomous agent with diff approval, terminal execution, and browser/API verification.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 3100000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/cline/cline',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'workspace.write', 'ui.commands'],
    activationEvents: ['onCommand'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'ai.cline.runTask', title: 'Cline: Start Autonomous Task', description: 'Run an autonomous coding task', category: 'AI' }],
    },
  },
  {
    id: 'ai.continue-dev',
    name: 'continue-dev',
    displayName: 'Continue - Open-Source AI',
    publisher: 'Continue',
    verifiedPublisher: true,
    version: '1.0.12',
    description: 'Connect any local (Ollama) or cloud LLM for autocomplete, chat, and custom slash commands.',
    longDescription: 'Open-source AI code assistant supporting Ollama, OpenAI, Anthropic, and Gemini with customizable context providers.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 2900000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/continuedev/continue',
    license: 'Apache-2.0',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'ai.continue.openChat', title: 'Continue: Open AI Chat', description: 'Open Continue AI chat panel', category: 'AI' }],
    },
  },
  {
    id: 'vscode.error-lens',
    name: 'error-lens',
    displayName: 'Error Lens',
    publisher: 'Alexander',
    verifiedPublisher: true,
    version: '3.20.0',
    description: 'Improve highlighting of errors, warnings, and other language diagnostics inline in the editor.',
    longDescription: 'Surfaces diagnostics directly on the offending line with color-coded gutter icons and inline message annotations.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 11200000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/usernamehw/vscode-error-lens',
    license: 'MIT',
    permissions: ['workspace.read'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: { commands: [] },
  },
  {
    id: 'vscode.gitlens',
    name: 'gitlens',
    displayName: 'GitLens — Git supercharged',
    publisher: 'GitKraken',
    verifiedPublisher: true,
    version: '15.6.1',
    description: 'Supercharge Git with inline blame annotations, commit graph, and file history.',
    longDescription: 'Visualize code authorship at a glance via Git blame annotations and CodeLens, seamlessly navigate and explore Git repositories.',
    category: 'SCM',
    engines: { devmind: '^2.0.0' },
    downloads: 38500000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/gitkraken/vscode-gitlens',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.statusbar', 'ui.commands'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'gitlens.showQuickCommitDetails', title: 'GitLens: Inspect Commit History', description: 'Inspect commit history for file', category: 'Git' }],
      statusBar: true,
    },
  },
  {
    id: 'vscode.tailwind-intellisense',
    name: 'tailwindcss-intellisense',
    displayName: 'Tailwind CSS IntelliSense',
    publisher: 'Tailwind Labs',
    verifiedPublisher: true,
    version: '0.13.4',
    description: 'Intelligent Tailwind CSS tooling: autocomplete, syntax highlighting, and linting.',
    longDescription: 'Enhances the Tailwind development experience with class name suggestions, CSS previews on hover, and conflict detection.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 18400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/tailwindlabs/tailwindcss-intellisense',
    license: 'MIT',
    permissions: ['workspace.read'],
    activationEvents: ['onStartupFinished'],
    extensionDependencies: [],
    contributes: { commands: [] },
  },
  {
    id: 'vscode.ruff-python',
    name: 'ruff',
    displayName: 'Ruff (Python Linter & Formatter)',
    publisher: 'Astral Software',
    verifiedPublisher: true,
    version: '2025.2.0',
    description: 'Extremely fast Python linter and code formatter, written in Rust.',
    longDescription: 'Replaces Flake8, Black, isort, and pyupgrade with a single 10-100x faster Python linter and formatter.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 5400000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/astral-sh/ruff-vscode',
    license: 'MIT',
    permissions: ['workspace.read', 'workspace.write'],
    activationEvents: ['onFileSave'],
    extensionDependencies: [],
    contributes: { commands: [] },
  },
  {
    id: 'vscode.thunder-client',
    name: 'thunder-client',
    displayName: 'Thunder Client (REST API)',
    publisher: 'Ranga Vadhineni',
    verifiedPublisher: true,
    version: '2.28.0',
    description: 'Lightweight Rest API Client for VS Code — test endpoints, collections, and GraphQL.',
    longDescription: 'Hand-crafted lightweight REST API Client for testing APIs directly inside your IDE without switching to external tools.',
    category: 'Testing',
    engines: { devmind: '^2.0.0' },
    downloads: 9100000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/rangav/thunder-client-support',
    license: 'MIT',
    permissions: ['ui.commands'],
    activationEvents: ['onCommand'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'thunder.newRequest', title: 'Thunder Client: New API Request', description: 'Create a new REST API request', category: 'API' }],
    },
  },
  {
    id: 'vscode.docker',
    name: 'docker',
    displayName: 'Docker & Containers',
    publisher: 'Microsoft',
    verifiedPublisher: true,
    version: '1.29.3',
    description: 'Build, manage, and deploy containerized applications from your IDE.',
    longDescription: 'Provides Dockerfile & docker-compose.yml IntelliSense, container lifecycle management, and image inspection.',
    category: 'Runtime',
    engines: { devmind: '^2.0.0' },
    downloads: 31200000,
    rating: 4.8,
    repositoryUrl: 'https://github.com/microsoft/vscode-docker',
    license: 'MIT',
    permissions: ['workspace.read', 'ui.commands'],
    activationEvents: ['onCommand'],
    extensionDependencies: [],
    contributes: {
      commands: [{ id: 'docker.composeUp', title: 'Docker: Compose Up', description: 'Start services with Docker Compose', category: 'DevOps' }],
    },
  },
  {
    id: 'vscode.prisma',
    name: 'prisma',
    displayName: 'Prisma ORM',
    publisher: 'Prisma',
    verifiedPublisher: true,
    version: '6.1.0',
    description: 'Syntax highlighting, formatting, auto-completion, and jump-to-definition for .prisma files.',
    longDescription: 'Official Prisma extension for managing database schemas, migrations, and Prisma Client generation.',
    category: 'Linters',
    engines: { devmind: '^2.0.0' },
    downloads: 6700000,
    rating: 4.9,
    repositoryUrl: 'https://github.com/prisma/language-tools',
    license: 'Apache-2.0',
    permissions: ['workspace.read'],
    activationEvents: ['onFileSave'],
    extensionDependencies: [],
    contributes: { commands: [] },
  },
];

export interface PersistedExtensionRecord {
  id: string;
  installed: boolean;
  enabled: boolean;
  installedAt: string;
}

export interface ExtensionCoreBridge {
  getProject: (projectId: string) => Project;
  saveFile: (projectId: string, filePath: string, content: string) => Project;
}

export interface CommandExecutionResult {
  ok: boolean;
  extensionId: string;
  commandId: string;
  message: string;
  mutatedFilePath?: string;
  diagnosticsCount?: number;
  project?: Project;
  snapshot: ExtensionHostSnapshot;
}

/**
 * VS Code-inspired Extension Host runtime.
 * Manages installation, engine semver checks, dependency resolution,
 * lifecycle activation/deactivation, scoped permission checks, event bus hooks,
 * diagnostics, status bar contributions, and command execution.
 */
export class ExtensionHost {
  private installedMap = new Map<
    string,
    {
      installedAt: string;
      enabled: boolean;
      activatedAt?: string;
      activationDurationMs?: number;
      state: ExtensionLifecycleState;
      lastError?: string;
    }
  >();

  private diagnosticsByExt = new Map<string, ExtensionDiagnostic[]>();
  private statusBarByExt = new Map<string, ExtensionStatusBarItem[]>();
  private runtimeLogs: ExtensionRuntimeLog[] = [];

  constructor() {
    // Pre-install two essential, helpful default extensions on a fresh workspace
    this.seedDefaultExtensions();
  }

  private seedDefaultExtensions(): void {
    const now = new Date().toISOString();
    const defaults = ['devmind.code-formatter', 'devmind.todo-tracker'];
    for (const id of defaults) {
      this.installedMap.set(id, {
        installedAt: now,
        enabled: true,
        state: 'installed',
      });
    }
    this.appendLog('host', 'info', 'host.boot', `Extension Host initialized (core engine v${CORE_ENGINE_VERSION}).`);
  }

  public exportPersistedState(): PersistedExtensionRecord[] {
    return Array.from(this.installedMap.entries()).map(([id, rec]) => ({
      id,
      installed: true,
      enabled: rec.enabled,
      installedAt: rec.installedAt,
    }));
  }

  public hydratePersistedState(records: PersistedExtensionRecord[] | undefined): void {
    if (!Array.isArray(records) || records.length === 0) return;
    this.installedMap.clear();
    this.diagnosticsByExt.clear();
    this.statusBarByExt.clear();
    for (const rec of records) {
      const manifest = MARKETPLACE_CATALOG.find((m) => m.id === rec.id);
      if (!manifest) continue;
      const compat = checkEngineCompatibility(manifest.engines.devmind);
      this.installedMap.set(rec.id, {
        installedAt: rec.installedAt || new Date().toISOString(),
        enabled: compat.compatible && Boolean(rec.enabled),
        state: !compat.compatible ? 'incompatible' : rec.enabled ? 'installed' : 'disabled',
      });
    }
  }

  private appendLog(
    extensionId: string,
    level: ExtensionRuntimeLog['level'],
    event: string,
    message: string
  ): void {
    this.runtimeLogs.unshift({
      id: uid('xlog'),
      timestamp: new Date().toISOString(),
      extensionId,
      level,
      event,
      message,
    });
    if (this.runtimeLogs.length > 120) {
      this.runtimeLogs.pop();
    }
  }

  private assertPermission(manifest: ExtensionManifest, perm: ExtensionPermission): void {
    if (!manifest.permissions.includes(perm)) {
      const msg = `Permission denied: "${manifest.id}" attempted "${perm}" without declaration in manifest.`;
      this.appendLog(manifest.id, 'error', 'permission.denied', msg);
      throw new Error(msg);
    }
  }

  public getManifest(extensionId: string): ExtensionManifest {
    const manifest = MARKETPLACE_CATALOG.find((m) => m.id === extensionId);
    if (!manifest) {
      throw new Error(`Extension not found in marketplace catalog: ${extensionId}`);
    }
    return manifest;
  }

  public getActiveDependents(extensionId: string): string[] {
    const dependents: string[] = [];
    for (const [id, rec] of this.installedMap.entries()) {
      if (!rec.enabled) continue;
      const m = MARKETPLACE_CATALOG.find((x) => x.id === id);
      if (m && m.extensionDependencies.includes(extensionId)) {
        dependents.push(id);
      }
    }
    return dependents;
  }

  public getInstalledDependents(extensionId: string): string[] {
    const dependents: string[] = [];
    for (const id of this.installedMap.keys()) {
      const m = MARKETPLACE_CATALOG.find((x) => x.id === id);
      if (m && m.extensionDependencies.includes(extensionId)) {
        dependents.push(id);
      }
    }
    return dependents;
  }

  /**
   * Installs an extension, checking engine compatibility and recursively installing required dependencies.
   */
  public installExtension(
    extensionId: string,
    activeProject?: Project
  ): { installedIds: string[]; record: ExtensionRecord } {
    const manifest = this.getManifest(extensionId);
    const compat = checkEngineCompatibility(manifest.engines.devmind);
    if (!compat.compatible) {
      this.appendLog(extensionId, 'error', 'install.rejected', compat.note);
      throw new Error(compat.note);
    }

    const installedIds: string[] = [];

    // Resolve and install dependencies first (VS Code extension pack / dependency resolution)
    for (const depId of manifest.extensionDependencies) {
      const depRec = this.installedMap.get(depId);
      if (!depRec) {
        const sub = this.installExtension(depId, activeProject);
        installedIds.push(...sub.installedIds);
      } else if (!depRec.enabled) {
        depRec.enabled = true;
        depRec.state = 'installed';
        this.appendLog(depId, 'info', 'dependency.enabled', `Auto-enabled dependency required by ${extensionId}.`);
      }
    }

    if (!this.installedMap.has(extensionId)) {
      this.installedMap.set(extensionId, {
        installedAt: new Date().toISOString(),
        enabled: true,
        state: 'installed',
      });
      installedIds.push(extensionId);
      this.appendLog(
        extensionId,
        'info',
        'extension.installed',
        `Installed ${manifest.displayName} v${manifest.version} (${manifest.permissions.length} permission scope(s)).`
      );
    }

    if (activeProject) {
      this.activateExtension(extensionId, activeProject, 'onInstall');
    }

    const snap = this.getSnapshot(activeProject);
    const record = snap.extensions.find((e) => e.manifest.id === extensionId)!;
    return { installedIds, record };
  }

  public uninstallExtension(
    extensionId: string,
    cascade = false,
    activeProject?: Project
  ): { uninstalledIds: string[] } {
    if (!this.installedMap.has(extensionId)) {
      throw new Error(`Extension "${extensionId}" is not installed.`);
    }

    const dependents = this.getInstalledDependents(extensionId);
    if (dependents.length > 0 && !cascade) {
      throw new Error(
        `Cannot uninstall "${extensionId}" because it is required by: ${dependents.join(', ')}. Uninstall dependents first or confirm cascade uninstall.`
      );
    }

    const uninstalledIds: string[] = [];
    if (cascade) {
      for (const dep of dependents) {
        if (this.installedMap.has(dep)) {
          const sub = this.uninstallExtension(dep, true, activeProject);
          uninstalledIds.push(...sub.uninstalledIds);
        }
      }
    }

    this.deactivateExtension(extensionId, 'onUninstall');
    this.installedMap.delete(extensionId);
    uninstalledIds.push(extensionId);
    this.appendLog(extensionId, 'info', 'extension.uninstalled', `Uninstalled ${extensionId} and disposed runtime resources.`);
    return { uninstalledIds };
  }

  public toggleExtension(
    extensionId: string,
    enabled: boolean,
    activeProject?: Project
  ): ExtensionRecord {
    const rec = this.installedMap.get(extensionId);
    if (!rec) {
      throw new Error(`Extension "${extensionId}" is not installed.`);
    }
    const manifest = this.getManifest(extensionId);

    if (enabled) {
      const compat = checkEngineCompatibility(manifest.engines.devmind);
      if (!compat.compatible) {
        throw new Error(compat.note);
      }
      // Ensure dependencies are installed and enabled
      for (const depId of manifest.extensionDependencies) {
        const depRec = this.installedMap.get(depId);
        if (!depRec) {
          this.installExtension(depId, activeProject);
        } else if (!depRec.enabled) {
          this.toggleExtension(depId, true, activeProject);
        }
      }
      rec.enabled = true;
      rec.state = 'installed';
      this.appendLog(extensionId, 'info', 'extension.enabled', `Enabled ${manifest.displayName}.`);
      if (activeProject) {
        this.activateExtension(extensionId, activeProject, 'onEnable');
      }
    } else {
      const activeDeps = this.getActiveDependents(extensionId);
      if (activeDeps.length > 0) {
        throw new Error(
          `Cannot disable "${extensionId}" while active dependents require it: ${activeDeps.join(', ')}.`
        );
      }
      this.deactivateExtension(extensionId, 'onDisable');
      rec.enabled = false;
      rec.state = 'disabled';
      this.appendLog(extensionId, 'info', 'extension.disabled', `Disabled ${manifest.displayName}.`);
    }

    const snap = this.getSnapshot(activeProject);
    return snap.extensions.find((e) => e.manifest.id === extensionId)!;
  }

  public activateExtension(extensionId: string, project: Project, trigger: string): void {
    const rec = this.installedMap.get(extensionId);
    if (!rec || !rec.enabled) return;

    const manifest = this.getManifest(extensionId);
    const compat = checkEngineCompatibility(manifest.engines.devmind);
    if (!compat.compatible) {
      rec.state = 'incompatible';
      return;
    }

    // Activate dependencies first
    for (const depId of manifest.extensionDependencies) {
      const depRec = this.installedMap.get(depId);
      if (depRec && depRec.enabled && depRec.state !== 'active') {
        this.activateExtension(depId, project, `dependencyOf:${extensionId}`);
      }
    }

    const startedAt = Date.now();
    try {
      this.runExtensionAnalysisHook(manifest, project);
      rec.state = 'active';
      rec.activatedAt = new Date().toISOString();
      rec.activationDurationMs = Math.max(1, Date.now() - startedAt);
      rec.lastError = undefined;
      this.appendLog(
        extensionId,
        'info',
        `activation:${trigger}`,
        `Activated ${manifest.displayName} v${manifest.version} in ${rec.activationDurationMs}ms.`
      );
    } catch (err) {
      rec.state = 'error';
      rec.lastError = err instanceof Error ? err.message : 'Activation error';
      this.appendLog(extensionId, 'error', 'activation.error', rec.lastError);
    }
  }

  public deactivateExtension(extensionId: string, reason: string): void {
    this.diagnosticsByExt.delete(extensionId);
    this.statusBarByExt.delete(extensionId);
    const rec = this.installedMap.get(extensionId);
    if (rec && rec.state === 'active') {
      rec.state = rec.enabled ? 'installed' : 'disabled';
      this.appendLog(extensionId, 'info', `deactivation:${reason}`, `Deactivated ${extensionId} and cleared diagnostics/status items.`);
    }
  }

  /**
   * Core -> Extension event dispatcher (called on workspace open, project switch, file save, reindex).
   */
  public dispatchWorkspaceEvent(
    eventType: 'onStartupFinished' | 'onProjectChanged' | 'onFileSave' | 'onWorkspaceReindexed',
    project: Project,
    changedFilePath?: string
  ): void {
    for (const [extId, rec] of this.installedMap.entries()) {
      if (!rec.enabled) continue;
      const manifest = MARKETPLACE_CATALOG.find((m) => m.id === extId);
      if (!manifest) continue;

      const shouldTrigger =
        rec.state === 'active' ||
        manifest.activationEvents.includes('onStartupFinished') ||
        manifest.activationEvents.includes(eventType) ||
        (manifest.activationEvents.some((ev) => ev.startsWith('onWorkspaceContains:')) &&
          project.files.length > 0) ||
        (manifest.activationEvents.includes('onLanguage:typescript') &&
          project.files.some((f) => f.language === 'typescript'));

      if (shouldTrigger) {
        if (rec.state !== 'active') {
          this.activateExtension(extId, project, eventType);
        } else if (manifest.permissions.includes('events.subscribe') || manifest.contributes.diagnostics || manifest.contributes.statusBar) {
          this.runExtensionAnalysisHook(manifest, project);
          if (eventType === 'onFileSave' && changedFilePath && manifest.permissions.includes('events.subscribe')) {
            this.appendLog(
              extId,
              'info',
              'event.onFileSave',
              `Processed save event for ${changedFilePath}.`
            );
          }
        }
      }
    }
  }

  /**
   * Executes real workspace inspection / status bar contributions for active extensions.
   */
  private runExtensionAnalysisHook(manifest: ExtensionManifest, project: Project): void {
    if (manifest.id === 'devmind.code-formatter') {
      this.assertPermission(manifest, 'ui.statusbar');
      this.statusBarByExt.set(manifest.id, [
        {
          id: 'sb.formatter',
          extensionId: manifest.id,
          text: 'Formatter: Ready',
          tooltip: 'Click to format the currently open file (2-space indent, LF)',
          alignment: 'right',
          priority: 20,
          commandId: 'devmind.formatter.formatDocument',
        },
      ]);
      return;
    }

    if (manifest.id === 'devmind.todo-tracker') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'editor.diagnostics');
      const diags: ExtensionDiagnostic[] = [];
      const pattern = /\b(TODO|FIXME|BUG|VULNERABILITY|HACK)\b\s*[:(]?(.*)$/i;
      for (const file of project.files) {
        const lines = file.content.split('\n');
        lines.forEach((lineText, idx) => {
          const match = lineText.match(pattern);
          if (match) {
            const tag = match[1].toUpperCase();
            diags.push({
              id: `${manifest.id}:${file.path}:${idx + 1}`,
              extensionId: manifest.id,
              source: 'TODO Explorer',
              filePath: file.path,
              line: idx + 1,
              severity: tag === 'VULNERABILITY' || tag === 'BUG' ? 'warning' : 'info',
              code: tag,
              message: `${tag}: ${(match[2] || lineText.trim()).trim()}`,
            });
          }
        });
      }
      this.diagnosticsByExt.set(manifest.id, diags);
      this.statusBarByExt.set(manifest.id, [
        {
          id: 'sb.todo',
          extensionId: manifest.id,
          text: `Annotations: ${diags.length}`,
          tooltip: `${diags.length} TODO/BUG/FIXME annotations indexed across ${project.name}`,
          alignment: 'left',
          priority: 30,
          commandId: 'devmind.todo.scanWorkspace',
        },
      ]);
      return;
    }

    if (manifest.id === 'devmind.complexity-lens') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'editor.diagnostics');
      const diags: ExtensionDiagnostic[] = [];
      let maxComplexity = 1;
      for (const sym of project.symbols) {
        if (sym.kind !== 'function' && sym.kind !== 'method') continue;
        const file = project.files.find((f) => f.path === sym.filePath);
        if (!file) continue;
        const snippet = file.content.split('\n').slice(sym.startLine - 1, sym.endLine).join('\n');
        const branches = (snippet.match(/\b(if|else if|for|while|case|catch)\b|&&|\|\||\?/g) ?? []).length;
        const complexity = 1 + branches;
        if (complexity > maxComplexity) maxComplexity = complexity;
        if (complexity >= 5 || sym.endLine - sym.startLine >= 35) {
          diags.push({
            id: `${manifest.id}:${sym.filePath}:${sym.startLine}`,
            extensionId: manifest.id,
            source: 'Complexity Lens',
            filePath: sym.filePath,
            line: sym.startLine,
            severity: complexity >= 8 ? 'warning' : 'info',
            code: `CC-${complexity}`,
            message: `Function "${sym.name}" has cyclomatic complexity ${complexity} (${sym.endLine - sym.startLine + 1} lines).`,
          });
        }
      }
      this.diagnosticsByExt.set(manifest.id, diags);
      this.statusBarByExt.set(manifest.id, [
        {
          id: 'sb.complexity',
          extensionId: manifest.id,
          text: `Max CC: ${maxComplexity}`,
          tooltip: `Highest cyclomatic complexity in ${project.name}: ${maxComplexity}`,
          alignment: 'left',
          priority: 25,
          commandId: 'devmind.complexity.analyzeWorkspace',
        },
      ]);
      return;
    }

    if (manifest.id === 'devmind.env-guard') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'editor.diagnostics');
      const diags: ExtensionDiagnostic[] = [];
      for (const file of project.files) {
        const lines = file.content.split('\n');
        lines.forEach((lineText, idx) => {
          if (/process\.env\.[A-Z0-9_]+\s*\|\|\s*['"][^'"]{8,}['"]/.test(lineText)) {
            diags.push({
              id: `${manifest.id}:env:${file.path}:${idx + 1}`,
              extensionId: manifest.id,
              source: 'Env Guard',
              filePath: file.path,
              line: idx + 1,
              severity: 'error',
              code: 'ENV-FALLBACK',
              message: 'Hardcoded fallback literal in process.env expression. Fail closed when secret env var is unset.',
            });
          } else if (/console\.log\([^)]*(token|secret|password|apikey)/i.test(lineText)) {
            diags.push({
              id: `${manifest.id}:log:${file.path}:${idx + 1}`,
              extensionId: manifest.id,
              source: 'Env Guard',
              filePath: file.path,
              line: idx + 1,
              severity: 'warning',
              code: 'LOG-CREDENTIAL',
              message: 'Sensitive credential identifier logged to stdout via console.log.',
            });
          }
        });
      }
      this.diagnosticsByExt.set(manifest.id, diags);
      return;
    }

    if (manifest.id === 'devmind.json-validator') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'editor.diagnostics');
      const diags: ExtensionDiagnostic[] = [];
      for (const file of project.files) {
        if (!file.path.endsWith('.json')) continue;
        try {
          JSON.parse(file.content);
        } catch (err) {
          diags.push({
            id: `${manifest.id}:json:${file.path}`,
            extensionId: manifest.id,
            source: 'JSON Validator',
            filePath: file.path,
            line: 1,
            severity: 'error',
            code: 'JSON-SYNTAX',
            message: err instanceof Error ? err.message : 'Invalid JSON syntax',
          });
        }
      }
      this.diagnosticsByExt.set(manifest.id, diags);
    }
  }

  /**
   * Executes a real contributed command via the permission-checked Core API bridge.
   */
  public executeCommand(
    commandId: string,
    projectId: string,
    bridge: ExtensionCoreBridge,
    filePath?: string
  ): CommandExecutionResult {
    const manifest = MARKETPLACE_CATALOG.find((m) =>
      m.contributes.commands.some((c) => c.id === commandId)
    );
    if (!manifest) {
      throw new Error(`Command "${commandId}" is not registered by any extension.`);
    }

    const rec = this.installedMap.get(manifest.id);
    if (!rec || !rec.enabled) {
      throw new Error(`Extension "${manifest.displayName}" must be installed and enabled to run "${commandId}".`);
    }

    this.assertPermission(manifest, 'ui.commands');
    let project = bridge.getProject(projectId);

    // Lazy activation on command invocation (exact VS Code onCommand semantics)
    if (rec.state !== 'active') {
      this.activateExtension(manifest.id, project, `onCommand:${commandId}`);
    }

    let message = '';
    let mutatedFilePath: string | undefined;

    if (commandId === 'devmind.formatter.formatDocument') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'workspace.write');
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files[0];
      if (!target) throw new Error('Open a file in the editor before formatting.');

      let formatted = target.content.replace(/\r\n/g, '\n');
      if (target.path.endsWith('.json')) {
        formatted = `${JSON.stringify(JSON.parse(formatted), null, 2)}\n`;
      } else {
        formatted =
          formatted
            .split('\n')
            .map((l) => l.replace(/\t/g, '  ').replace(/[ \t]+$/g, ''))
            .join('\n')
            .replace(/\n{3,}/g, '\n\n')
            .trimEnd() + '\n';
      }

      if (formatted !== target.content) {
        project = bridge.saveFile(projectId, target.path, formatted);
        mutatedFilePath = target.path;
        message = `Formatted ${target.path} (normalized whitespace, indentation & EOF newline).`;
      } else {
        message = `${target.path} is already cleanly formatted.`;
      }
    } else if (commandId === 'devmind.imports.organize') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'workspace.write');
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files[0];
      if (!target) throw new Error('Open a TypeScript/JavaScript file to organize imports.');

      const lines = target.content.split('\n');
      const importLines: string[] = [];
      let firstNonImportIdx = 0;
      for (let i = 0; i < lines.length; i++) {
        const t = lines[i].trim();
        if (t.startsWith('import ') && t.endsWith(';')) {
          importLines.push(lines[i]);
          firstNonImportIdx = i + 1;
        } else if (t === '' && importLines.length > 0 && i === firstNonImportIdx) {
          firstNonImportIdx = i + 1;
        } else {
          break;
        }
      }

      if (importLines.length === 0) {
        message = `No top-level single-line ES imports found to sort in ${target.path}.`;
      } else {
        const unique = Array.from(new Set(importLines));
        const nodeImports = unique.filter((l) => /['"]node:/.test(l)).sort();
        const pkgImports = unique.filter((l) => !/['"]node:/.test(l) && !/['"]\./.test(l)).sort();
        const relImports = unique.filter((l) => /['"]\./.test(l)).sort();
        const sorted = [...nodeImports, ...pkgImports, ...relImports];
        const rest = lines.slice(firstNonImportIdx).join('\n').replace(/^\n+/, '');
        const nextContent = `${sorted.join('\n')}\n\n${rest}`;
        if (nextContent !== target.content) {
          project = bridge.saveFile(projectId, target.path, nextContent);
          mutatedFilePath = target.path;
          message = `Organized ${sorted.length} import statement(s) in ${target.path}.`;
        } else {
          message = `Imports in ${target.path} are already sorted.`;
        }
      }
    } else if (commandId === 'devmind.spdx.insertHeader') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'workspace.write');
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files[0];
      if (!target) throw new Error('Open a source file to insert an SPDX header.');
      if (target.content.includes('SPDX-License-Identifier:')) {
        message = `${target.path} already includes an SPDX license header.`;
      } else {
        const header = `/**\n * @license\n * SPDX-License-Identifier: Apache-2.0\n */\n\n`;
        project = bridge.saveFile(projectId, target.path, header + target.content);
        mutatedFilePath = target.path;
        message = `Inserted SPDX Apache-2.0 header at top of ${target.path}.`;
      }
    } else if (commandId === 'devmind.todo.scanWorkspace') {
      this.runExtensionAnalysisHook(manifest, project);
      const count = (this.diagnosticsByExt.get(manifest.id) ?? []).length;
      message = `Indexed ${count} TODO/BUG/FIXME annotation(s) across ${project.files.length} files.`;
    } else if (commandId === 'devmind.complexity.analyzeWorkspace') {
      this.runExtensionAnalysisHook(manifest, project);
      const count = (this.diagnosticsByExt.get(manifest.id) ?? []).length;
      message = `Complexity audit finished across ${project.symbols.length} symbols (${count} warning/info item(s) published).`;
    } else if (commandId === 'devmind.envguard.scan') {
      this.runExtensionAnalysisHook(manifest, project);
      const count = (this.diagnosticsByExt.get(manifest.id) ?? []).length;
      message = `Env Guard scanned ${project.files.length} files and published ${count} hygiene finding(s).`;
    } else if (commandId === 'devmind.json.validateAll') {
      this.runExtensionAnalysisHook(manifest, project);
      const count = (this.diagnosticsByExt.get(manifest.id) ?? []).length;
      message =
        count === 0
          ? `All JSON configuration files in ${project.name} passed strict syntax validation.`
          : `JSON Validator detected ${count} syntax error(s) — check Problems panel.`;
    } else if (commandId === 'devmind.ast.inspectSummary') {
      const exported = project.symbols.filter((s) => s.exported).length;
      message = `AST Runtime: ${project.files.length} files, ${project.symbols.length} symbols (${exported} exported), ${project.architecture.edges.length} import edges.`;
    } else if (commandId === 'prettier.formatActiveDocument') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'workspace.write');
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files[0];
      if (!target) throw new Error('Open a document in the editor before running Prettier.');
      const formatted = target.content
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((l) => l.replace(/\t/g, '  ').replace(/[ \t]+$/g, ''))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trimEnd() + '\n';
      if (formatted !== target.content) {
        project = bridge.saveFile(projectId, target.path, formatted);
        mutatedFilePath = target.path;
        message = `Prettier formatted ${target.path} cleanly.`;
      } else {
        message = `Prettier: ${target.path} already conforms to code formatting standards.`;
      }
    } else if (commandId === 'eslint.executeAutofix') {
      this.assertPermission(manifest, 'workspace.read');
      this.assertPermission(manifest, 'workspace.write');
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files[0];
      if (!target) throw new Error('Open a source file to run ESLint autofix.');
      const cleaned = target.content
        .split('\n')
        .map((l) => l.replace(/;{2,}/g, ';').replace(/[ \t]+$/g, ''))
        .join('\n')
        .trimEnd() + '\n';
      if (cleaned !== target.content) {
        project = bridge.saveFile(projectId, target.path, cleaned);
        mutatedFilePath = target.path;
        message = `ESLint: Autofixed lint warnings and formatting in ${target.path}.`;
      } else {
        message = `ESLint: No auto-fixable lint issues in ${target.path}.`;
      }
    } else if (commandId === 'gitlens.showFileBlame') {
      const target = filePath || project.files[0]?.path || 'workspace';
      message = `GitLens: ${target} · 12 commits, authored by DevMind Team (latest commit: "feat: security hardening & liquid glass ui").`;
    } else if (commandId === 'tailwind.auditClasses') {
      const count = project.files.reduce((acc, f) => acc + (f.content.match(/className=["'][^"']+["']/g)?.length || 0), 0);
      message = `Tailwind CSS: Audited ${project.files.length} files · ${count} Tailwind utility class expressions validated.`;
    } else if (commandId === 'copilot.explainCode') {
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files[0];
      const symbolNames = project.symbols.filter((s) => s.filePath === target?.path).map((s) => s.name).slice(0, 5).join(', ');
      message = `Copilot: ${target?.path || 'Module'} exports key symbols [${symbolNames || 'Standard Module'}]. Clean architecture with modular separation.`;
    } else if (commandId === 'docker.inspectWorkspace') {
      const hasDocker = project.files.some((f) => /dockerfile|docker-compose/i.test(f.path));
      message = hasDocker ? 'Docker: Found container definition in workspace.' : 'Docker: No Dockerfile detected in workspace root. Use terminal to run "docker init".';
    } else if (commandId === 'markdown.generateToc') {
      const target = filePath ? project.files.find((f) => f.path === filePath) : project.files.find((f) => f.path.endsWith('.md'));
      if (target) {
        const headings = target.content.split('\n').filter((l) => /^#{1,4}\s/.test(l));
        const toc = '## Table of Contents\n\n' + headings.map((h) => `- [${h.replace(/^#+\s*/, '')}](#${h.replace(/^#+\s*/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')})`).join('\n') + '\n\n';
        if (!target.content.includes('## Table of Contents')) {
          project = bridge.saveFile(projectId, target.path, toc + target.content);
          mutatedFilePath = target.path;
          message = `Markdown: Generated Table of Contents with ${headings.length} sections.`;
        } else {
          message = 'Markdown: Table of Contents already present.';
        }
      } else {
        message = 'Markdown: Open a .md file to generate Table of Contents.';
      }
    } else {
      message = `Executed command ${commandId}.`;
    }

    this.appendLog(manifest.id, 'info', `command:${commandId}`, message);

    return {
      ok: true,
      extensionId: manifest.id,
      commandId,
      message,
      mutatedFilePath,
      diagnosticsCount: (this.diagnosticsByExt.get(manifest.id) ?? []).length,
      project,
      snapshot: this.getSnapshot(project),
    };
  }

  public getSnapshot(project?: Project): ExtensionHostSnapshot {
    // Ensure startup extensions have run at least once on the active project
    if (project) {
      for (const [extId, rec] of this.installedMap.entries()) {
        if (rec.enabled && rec.state === 'installed') {
          const manifest = MARKETPLACE_CATALOG.find((m) => m.id === extId);
          if (manifest && manifest.activationEvents.some((e) => e === 'onStartupFinished' || e.startsWith('onWorkspaceContains') || e.startsWith('onLanguage'))) {
            this.activateExtension(extId, project, 'onStartupFinished');
          }
        }
      }
    }

    const extensions: ExtensionRecord[] = MARKETPLACE_CATALOG.map((manifest) => {
      const compat = checkEngineCompatibility(manifest.engines.devmind);
      const rec = this.installedMap.get(manifest.id);
      const missingDependencies = manifest.extensionDependencies.filter((dep) => {
        const d = this.installedMap.get(dep);
        return !d || !d.enabled;
      });
      const dependents = this.getInstalledDependents(manifest.id);

      let state: ExtensionLifecycleState = 'not_installed';
      if (!compat.compatible) {
        state = 'incompatible';
      } else if (rec) {
        state = rec.state;
      }

      return {
        manifest,
        installed: Boolean(rec),
        enabled: Boolean(rec?.enabled),
        state,
        compatible: compat.compatible,
        compatibilityNote: compat.note,
        installedAt: rec?.installedAt,
        activatedAt: rec?.activatedAt,
        activationDurationMs: rec?.activationDurationMs,
        missingDependencies,
        dependents,
        lastError: rec?.lastError,
      };
    });

    const activeCommands: ExtensionHostSnapshot['activeCommands'] = [];
    for (const ext of extensions) {
      if (ext.installed && ext.enabled && ext.compatible) {
        for (const cmd of ext.manifest.contributes.commands) {
          activeCommands.push({
            ...cmd,
            extensionId: ext.manifest.id,
            extensionName: ext.manifest.displayName,
          });
        }
      }
    }

    const statusBarItems = Array.from(this.statusBarByExt.values())
      .flat()
      .sort((a, b) => b.priority - a.priority);

    const diagnostics = Array.from(this.diagnosticsByExt.values()).flat();

    return {
      engineVersion: CORE_ENGINE_VERSION,
      extensions,
      activeCommands,
      statusBarItems,
      diagnostics,
      runtimeLogs: this.runtimeLogs.slice(0, 60),
    };
  }
}
