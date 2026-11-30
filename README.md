# file-stat

Recursively scans a directory, counts files by extension, and prints a summary table with file counts and total sizes per type. Node.js + TypeScript, no runtime dependencies.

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

```shell
Start scan: D:\project\file-stat

Scan finish!

FileType        FileCount       TotalSize
----------------------------------------------
(No extension name)28              6.20 KB
.sample         14              25.22 KB
.idx            1               1.24 KB
.pack           1               5.20 KB
.rev            1               80 B
.iml            1               469 B
.xml            3               4.66 KB
.json           3               14.42 KB
.md             1               1.58 KB
.ts             1               3.71 KB
----------------------------------------------
TotalCount: 54
TotalSize: 62.76 KB
```

## Counting rules

- Recursive: all subdirectories are included.
- node_modules is skipped at every depth. To ignore other directories, edit IGNORED_DIRS in src/index.ts.
- Extensions are lowercased; files without an extension are grouped as (No extension name).
- Sizes are formatted as B/KB/MB/GB/TB with two decimals.
- Rows appear in discovery order and are not sorted.
- Colors are used only when stdout is a TTY and NO_COLOR is not set.
- If the path is not a directory, the tool prints an error and exits with code 1.

## Commands

- `npm run dev`: run src/index.ts directly
- `npm run build`: compile to dist/ with tsc
- `npm run check`: type check without emitting (tsc --noEmit)
