# file-stat

Recursively scans a directory, counts files by extension, and prints a summary table with file counts, total sizes, and line counts per type, followed by bar charts of each type's share by count and by size. Node.js + TypeScript, no runtime dependencies.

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
[36m
Start scan: D:\project\file-stat
[0m
[32mScan finish!
[0m
[1m[33mFileType        FileCount       TotalSize       LineCount[0m
[90m----------------------------------------------------------[0m
[36m(No extension name)[0m[33m40              [0m[32m14.96 KB        [0m[34m71[0m
[36m.sample         [0m[33m14              [0m[32m25.22 KB        [0m[34m868[0m
[36m.idx            [0m[33m1               [0m[32m1.24 KB         [0m[34m0[0m
[36m.pack           [0m[33m1               [0m[32m5.20 KB         [0m[34m0[0m
[36m.rev            [0m[33m1               [0m[32m80 B            [0m[34m0[0m
[36m.iml            [0m[33m1               [0m[32m469 B           [0m[34m12[0m
[36m.xml            [0m[33m3               [0m[32m5.63 KB         [0m[34m147[0m
[36m.json           [0m[33m3               [0m[32m14.42 KB        [0m[34m461[0m
[36m.md             [0m[33m1               [0m[32m2.10 KB         [0m[34m50[0m
[36m.ts             [0m[33m1               [0m[32m6.63 KB         [0m[34m263[0m
[90m----------------------------------------------------------[0m
[32mTotalCount: 66[0m
[32mTotalSize: 75.93 KB[0m
[32mTotalLines: 1872[0m
[1m[33m
Share by count[0m
[36m(No extension name)[0m[36m██████████████████▏[0m 60.6%
[33m.sample         [0m[33m██████▍[0m 21.2%
[36m.xml            [0m[36m█▍[0m 4.5%
[33m.json           [0m[33m█▍[0m 4.5%
[32m.idx            [0m[32m▌[0m 1.5%
[34m.pack           [0m[34m▌[0m 1.5%
[35m.rev            [0m[35m▌[0m 1.5%
[31m.iml            [0m[31m▌[0m 1.5%
[32m.md             [0m[32m▌[0m 1.5%
[34m.ts             [0m[34m▌[0m 1.5%
[1m[33m
Share by size[0m
[33m.sample         [0m[33m██████████[0m 33.2%
[36m(No extension name)[0m[36m█████▉[0m 19.7%
[33m.json           [0m[33m█████▊[0m 19.0%
[34m.ts             [0m[34m██▋[0m 8.7%
[36m.xml            [0m[36m██▎[0m 7.4%
[34m.pack           [0m[34m██[0m 6.8%
[32m.md             [0m[32m▉[0m 2.8%
[32m.idx            [0m[32m▌[0m 1.6%
[31m.iml            [0m[31m▏[0m 0.6%
[35m.rev            [0m[35m[0m 0.1%
```

## Counting rules

- Recursive: all subdirectories are included.
- node_modules is skipped at every depth. To ignore other directories, edit IGNORED_DIRS in src/index.ts.
- Extensions are lowercased; files without an extension are grouped as (No extension name).
- Sizes are formatted as B/KB/MB/GB/TB with two decimals.
- LineCount is the number of physical lines, newline-delimited, blank lines included; each file is read in full to count them.
- Files containing a NUL byte are treated as binary and count as 0 lines.
- Rows appear in discovery order and are not sorted.
- After the table, two share charts list each type's percentage of total count and total size, sorted descending, drawn as Unicode block bars scaled so the full bar width equals 100%; each type keeps a stable color across both charts.
- Colors are used only when stdout is a TTY and NO_COLOR is not set.
- If the path is not a directory, the tool prints an error and exits with code 1.

## Commands

- `npm run dev`: run src/index.ts directly
- `npm run build`: compile to dist/ with tsc
- `npm run check`: type check without emitting (tsc --noEmit)
