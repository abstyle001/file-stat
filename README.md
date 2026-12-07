# file-stat

Recursively scans a directory, counts files by extension, and prints a summary table with file counts, total sizes, and line counts per type, followed by bar charts of each type's share by count and by size. Node.js + TypeScript, no runtime dependencies.

## Usage

Run the TypeScript source directly (needs Node 23.6 or newer for type stripping):

```
npm install
npm run dev -- --init                                           # create ~/.filestatignore listing node_modules and .git
npm run dev                                                     # scan the current directory
npm run dev -- D:\some\dir                                      # scan a specific directory
npm run dev -- D:\some\dir --ignore-dir dist --ignore-dir build # skip directories by name, repeatable
npm run dev -- D:\some\dir --ignore-dirs "dist, build"          # same, as a comma-separated list
```

Options may come before or after the target directory, and `--ignore-dir=dist` works as well.

Or build a single self-contained JS file and run it:

```
npm run build
node dist/index.cjs D:\some\dir
node dist/index.cjs D:\some\dir --ignore-dir dist
```

dist/index.cjs is a standalone CommonJS bundle: one file, no sibling modules, and no package.json needed next to it. Copy it anywhere and run it with plain node; renaming it to .js also works outside a "type": "module" package. The bin entry in package.json points to it, so after `npm link` the tool is available globally as `file-stat <dir>`.

## Example

Output of scanning this repository, captured from a real run with colors enabled. The ansi fenced block below carries the original ANSI escape codes and renders in color on GitHub; plain-text renderers show the codes as text.

```ansi
[36m
Start scan: D:\project\file-stat
Ignored dirs: node_modules, .git
[0m
[32mScan finish!
[0m
[1m[33mFileType        FileCount       TotalSize       LineCount[0m
[90m----------------------------------------------------------[0m
[36m.iml            [0m[33m1               [0m[32m469 B           [0m[34m12[0m
[36m.xml            [0m[33m3               [0m[32m7.28 KB         [0m[34m172[0m
[36m.json           [0m[33m3               [0m[32m28.95 KB        [0m[34m944[0m
[36m.md             [0m[33m1               [0m[32m2.83 KB         [0m[34m60[0m
[36m.ts             [0m[33m5               [0m[32m7.15 KB         [0m[34m285[0m
[90m----------------------------------------------------------[0m
[32mTotalCount: 13[0m
[32mTotalSize: 46.66 KB[0m
[32mTotalLines: 1473[0m
[1m[33m
Share by count[0m
[35m.ts             [0m[35m███████████▌[0m 38.5%
[33m.xml            [0m[33m██████▉[0m 23.1%
[32m.json           [0m[32m██████▉[0m 23.1%
[36m.iml            [0m[36m██▎[0m 7.7%
[34m.md             [0m[34m██▎[0m 7.7%
[1m[33m
Share by size[0m
[32m.json           [0m[32m██████████████████▋[0m 62.0%
[33m.xml            [0m[33m████▋[0m 15.6%
[35m.ts             [0m[35m████▋[0m 15.3%
[34m.md             [0m[34m█▉[0m 6.1%
[36m.iml            [0m[36m▎[0m 1.0%
```

## Ignored directories

Nothing is skipped by default. The directories to skip come from three places, merged:

- `~/.filestatignore`: your global list, one directory name per line, `#` starts a comment. `npm run dev -- --init` creates it with node_modules and .git.
- `<dir>/.filestatignore` in the scanned directory: same format, applies to that directory only.
- `--ignore-dir NAME` (repeatable) and `--ignore-dirs "a, b"` on the command line.

Names are matched at every depth, so `dist` skips every directory named dist wherever it is. A value containing a path separator is reduced to its last segment: `src/dist` and `dist/` both mean `dist`. The scan prints the effective list under `Ignored dirs`.

## Counting rules

- Recursive: all subdirectories are included.
- Directories on the ignore list are skipped at every depth; see Ignored directories.
- Files larger than 16 MB are counted with their size but not read, so they add 0 lines; the summary reports how many were not read.
- Extensions are lowercased; files without an extension are skipped entirely.
- Sizes are formatted as B/KB/MB/GB/TB with two decimals.
- LineCount is the number of physical lines, newline-delimited, blank lines included; each file is read in full to count them.
- Files containing a NUL byte are treated as binary and count as 0 lines.
- Rows appear in discovery order and are not sorted.
- After the table, two share charts list each type's percentage of total count and total size, sorted descending, drawn as Unicode block bars scaled so the full bar width equals 100%; each type keeps a stable color across both charts.
- Colors are used only when stdout is a TTY and NO_COLOR is not set.
- If the path is not a directory, the tool prints an error and exits with code 1.

## Project layout

- src/index.ts: CLI entry, argument parsing, top-level error handling
- src/ignore.ts: ignore list from ~/.filestatignore, <dir>/.filestatignore and the command line
- src/scan.ts: directory walking and stats aggregation; MAX_READ_SIZE lives here
- src/report.ts: summary table and share charts
- src/style.ts: ANSI palette and the paint helper
- src/types.ts: FileInfo and ScanResult types

Relative imports use .ts specifiers so Node runs the source directly. npm run build bundles the source into a single dist/index.cjs with esbuild; tsc (npm run check) does type-checking only.

## Commands

- `npm run dev`: run src/index.ts directly
- `npm run build`: bundle to a single dist/index.cjs with esbuild
- `npm run check`: type check without emitting (tsc --noEmit)
