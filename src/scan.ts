import {readdir, readFile, stat} from "node:fs/promises";
import path from "node:path";
import type {FileInfo, ScanResult} from "./types.ts";

// Files above this size are counted with their size but not read, so they add 0 lines.
export const MAX_READ_SIZE = 16 * 1024 * 1024;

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

async function scanDir(dir: string, ignoredDirs: ReadonlySet<string>, result: ScanResult): Promise<void> {
    const entries = await readdir(dir, {
        withFileTypes: true
    });

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            if (ignoredDirs.has(entry.name)) {
                continue;
            }

            await scanDir(fullPath, ignoredDirs, result);
        } else if (entry.isFile()) {
            const extension = path.extname(entry.name).toLowerCase();

            if (extension === "") {
                continue;
            }

            const fileInfo = await stat(fullPath);

            let lines = 0;

            if (fileInfo.size <= MAX_READ_SIZE) {
                lines = countLines(await readFile(fullPath));
            } else {
                result.unreadFiles++;
            }

            const current = result.fileTypes.get(extension) ?? {
                count: 0,
                size: 0,
                lines: 0
            };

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

export async function scanDirectory(dir: string, ignoredDirs: ReadonlySet<string> = new Set()): Promise<ScanResult> {
    const result: ScanResult = {
        totalFiles: 0,
        totalSize: 0,
        totalLines: 0,
        unreadFiles: 0,
        fileTypes: new Map<string, FileInfo>()
    };

    await scanDir(dir, ignoredDirs, result);

    return result;
}
