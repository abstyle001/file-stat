import {MAX_READ_SIZE} from "./scan.ts";
import {colors, paint} from "./style.ts";
import type {ScanResult} from "./types.ts";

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

export function printSummaryTable(result: ScanResult): void {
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

    if (result.unreadFiles > 0) {
        console.log(
            paint(
                `Not read: ${result.unreadFiles} file(s) over ${formatSize(MAX_READ_SIZE)}, counted as 0 lines`,
                colors.gray
            )
        );
    }
}

export function printShareCharts(result: ScanResult): void {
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
