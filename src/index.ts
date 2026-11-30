import {readdir, readFile, stat} from "node:fs/promises";
import path from "node:path";

interface FileInfo {
    count: number;
    size: number;
    lines: number;
}

interface ScanResult {
    totalFiles: number;
    totalSize: number;
    totalLines: number;
    fileTypes: Map<string, FileInfo>;
}

const colors = {
    reset: "\x1b[0m",

    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    cyan: "\x1b[36m",
    gray: "\x1b[90m",
    magenta: "\x1b[35m",

    bold: "\x1b[1m"
};

const useColor =
    Boolean(process.stdout.isTTY) && !("NO_COLOR" in process.env);

function paint(text: string, color: string): string {
    if (!useColor) {
        return text;
    }

    return `${color}${text}${colors.reset}`;
}

const IGNORED_DIRS = new Set(["node_modules"]);

function countLines(content: Buffer): number {
    if (content.length === 0 || content.includes(0)) {
        return 0;
    }

    let lines = 0;

    let index = content.indexOf(0x0A);

    while (index !== -1) {
        lines++;
        index = content.indexOf(0x0A, index + 1);
    }

    if (content[content.length - 1] !== 0x0A) {
        lines++;
    }

    return lines;
}

async function scanDir(
    dir: string,
    result: ScanResult
): Promise<void> {
    const entries = await readdir(dir, {
        withFileTypes: true
    });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            if (IGNORED_DIRS.has(entry.name)) {
                continue;
            }

            await scanDir(fullPath, result);
        } else if (entry.isFile()) {
            const [fileInfo, content] = await Promise.all([
                stat(fullPath),
                readFile(fullPath)
            ]);

            const extension = path.extname(entry.name).toLowerCase() || "(No extension name)"

            const current = result.fileTypes.get(extension) ?? {
                count: 0,
                size: 0,
                lines: 0
            }

            const lines = countLines(content);

            current.count++;
            current.size += fileInfo.size;
            current.lines += lines;

            result.fileTypes.set(extension, current);

            result.totalSize += fileInfo.size;
            result.totalFiles++;
            result.totalLines += lines;
        }
    }
}

function formatSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    const units = ["KB", "MB", "GB", "TB"];

    let size = bytes / 1024;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`;
}

const BAR_WIDTH = 30;

const EIGHTHS = ["", "▏", "▎", "▍", "▌", "▋", "▊", "▉"];

const BAR_COLORS = [
    colors.cyan,
    colors.yellow,
    colors.green,
    colors.blue,
    colors.magenta,
    colors.red
];

function renderBar(share: number): string {
    const scaled = Math.max(0, Math.min(share, 100)) / 100 * BAR_WIDTH;

    let full = Math.floor(scaled);
    let fraction = Math.round((scaled - full) * 8);

    if (fraction === 8) {
        full++;
        fraction = 0;
    }

    if (full >= BAR_WIDTH) {
        full = BAR_WIDTH;
        fraction = 0;
    }

    return "█".repeat(full) + EIGHTHS[fraction];
}

function printShareChart(
    title: string,
    shares: Map<string, number>,
    extColor: Map<string, string>
): void {
    console.log(paint(`\n${title}`, colors.bold + colors.yellow));

    const rows = [...shares.entries()].sort((a, b) => b[1] - a[1]);

    for (const [label, share] of rows) {
        const color = extColor.get(label) ?? colors.cyan;

        console.log(
            paint(label.padEnd(16), color) +
            paint(renderBar(share), color) +
            ` ${share.toFixed(1)}%`
        );
    }
}

async function main(): Promise<void> {
    const inputPath = process.argv[2] ?? ".";

    const targetDir = path.resolve(inputPath);

    const targetStat = await stat(targetDir);

    if (!targetStat.isDirectory()) {
        throw new Error(`The path is not directory: ${targetDir}`);
    }

    console.log(paint(`\nStart scan: ${targetDir}\n`, colors.cyan));

    const result: ScanResult = {
        totalFiles: 0,
        totalSize: 0,
        totalLines: 0,
        fileTypes: new Map<string, FileInfo>()
    }

    await scanDir(targetDir, result);

    console.log(paint("Scan finish!\n", colors.green));

    console.log(
        paint(
            "FileType".padEnd(16) +
            "FileCount".padEnd(16) +
            "TotalSize".padEnd(16) +
            "LineCount",
            colors.bold + colors.yellow
        )
    );
    console.log(paint("----------------------------------------------------------", colors.gray));

    for (const [extension, info] of result.fileTypes) {
        console.log(
            paint(extension.padEnd(16), colors.cyan) +
            paint(String(info.count).padEnd(16), colors.yellow) +
            paint(formatSize(info.size).padEnd(16), colors.green) +
            paint(String(info.lines), colors.blue)
        );
    }

    console.log(paint("----------------------------------------------------------", colors.gray));

    console.log(paint(`TotalCount: ${result.totalFiles}`, colors.green));
    console.log(paint(`TotalSize: ${formatSize(result.totalSize)}`, colors.green));
    console.log(paint(`TotalLines: ${result.totalLines}`, colors.green));

    const extColor = new Map<string, string>(
        Array.from(result.fileTypes.keys(), (extension, index): [string, string] => [
            extension,
            BAR_COLORS[index % BAR_COLORS.length]
        ])
    );

    const countShares = new Map<string, number>();
    const sizeShares = new Map<string, number>();

    for (const [extension, info] of result.fileTypes) {
        countShares.set(
            extension,
            result.totalFiles > 0 ? (info.count / result.totalFiles) * 100 : 0
        );

        sizeShares.set(
            extension,
            result.totalSize > 0 ? (info.size / result.totalSize) * 100 : 0
        );
    }

    printShareChart("Share by count", countShares, extColor);
    printShareChart("Share by size", sizeShares, extColor);
}

main().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);

    console.error(paint(`\n✖ Scan fail: ${message}`, colors.red));

    process.exitCode = 1;
})