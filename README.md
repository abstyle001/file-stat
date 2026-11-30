# file-stat

Recursively scans a directory, counts files by extension, and prints a summary table with file counts, total sizes, and line counts per type. Node.js + TypeScript, no runtime dependencies.

## Usage

Run the TypeScript source directly (needs Node 23.6 or newer for type stripping):

```
npm install
npm run dev                  # scan the current directory
npm run dev -- D:\some\dir   # scan a specific directory
npm run dev -- /path/to/dir
```

Or build first and run the compiled output:

```
npm run build
node dist/index.js D:\some\dir
```

The bin entry in package.json points to dist/index.js, so after `npm link` the tool is available globally as `file-stat <dir>`.

## Example

Output of scanning this repository, captured from a real run with colors enabled. The ansi fenced block below carries the original ANSI escape codes and renders in color on GitHub; plain-text renderers show the codes as text.

```ansi
Start scan: D:\project\file-stat

Scan finish!

FileType        FileCount       TotalSize       LineCount
----------------------------------------------------------
(No extension name)32              8.53 KB         63
.sample         14              25.22 KB        868
.idx            1               1.24 KB         0
.pack           1               5.20 KB         0
.rev            1               80 B            0
.iml            1               469 B           12
.xml            3               5.14 KB         133
.json           3               14.42 KB        461
.md             1               2.99 KB         69
.ts             1               4.62 KB         185
----------------------------------------------------------
TotalCount: 58
TotalSize: 67.89 KB
TotalLines: 1791
```

## Counting rules

- Recursive: all subdirectories are included.
- node_modules is skipped at every depth. To ignore other directories, edit IGNORED_DIRS in src/index.ts.
- Extensions are lowercased; files without an extension are grouped as (No extension name).
- Sizes are formatted as B/KB/MB/GB/TB with two decimals.
- LineCount is the number of physical lines, newline-delimited, blank lines included; each file is read in full to count them.
- Files containing a NUL byte are treated as binary and count as 0 lines.
- Rows appear in discovery order and are not sorted.
- Colors are used only when stdout is a TTY and NO_COLOR is not set.
- If the path is not a directory, the tool prints an error and exits with code 1.

## Commands

- `npm run dev`: run src/index.ts directly
- `npm run build`: compile to dist/ with tsc
- `npm run check`: type check without emitting (tsc --noEmit)
