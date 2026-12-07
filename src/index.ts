#!/usr/bin/env node
import {stat} from "node:fs/promises";
import path from "node:path";
import {parseArgs} from "node:util";
import {IGNORED_DIRS, scanDirectory} from "./scan.ts";
import {printShareCharts, printSummaryTable} from "./report.ts";
import {colors, paint} from "./style.ts";

interface CliOptions {
    targetDir: string;
    ignoredDirs: ReadonlySet<string>;
}

// Directories are matched by name at any depth, so "dist", "dist/" and "src/dist"
// all mean a directory named dist. Backslashes are normalized for cross-platform input.
function toDirName(raw: string): string {
    return path.posix.basename(raw.trim().replace(/\\/g, "/"));
}

function parseCli(): CliOptions {
    const {values, positionals} = parseArgs({
        allowPositionals: true,
        options: {
            "ignore-dir": {type: "string", multiple: true},
            "ignore-dirs": {type: "string", multiple: true}
        }
    });

    if (positionals.length > 1) {
        throw new Error(`Expected one directory to scan, got ${positionals.length}: ${positionals.join(", ")}`);
    }

    const rawNames = [
        ...(values["ignore-dir"] ?? []),
        ...(values["ignore-dirs"] ?? []).flatMap((list) => list.split(","))
    ];

    const ignoredDirs = new Set(IGNORED_DIRS);

    for (const rawName of rawNames) {
        const name = toDirName(rawName);

        if (name !== "") {
            ignoredDirs.add(name);
        }
    }

    return {
        targetDir: path.resolve(positionals[0] ?? "."),
        ignoredDirs
    };
}

async function main(): Promise<void> {
    const {targetDir, ignoredDirs} = parseCli();

    const targetStat = await stat(targetDir);

    if (!targetStat.isDirectory()) {
        throw new Error(`The path is not directory: ${targetDir}`);
    }

    console.log(paint(`\nStart scan: ${targetDir}\n`, colors.cyan));

    const result = await scanDirectory(targetDir, ignoredDirs);

    console.log(paint("Scan finish!\n", colors.green));

    printSummaryTable(result);

    printShareCharts(result);
}

main().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);

    console.error(paint(`\n✖ Scan fail: ${message}`, colors.red));

    process.exitCode = 1;
});
