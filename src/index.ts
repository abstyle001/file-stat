#!/usr/bin/env node
import {stat} from "node:fs/promises";
import path from "node:path";
import {scanDirectory} from "./scan.ts";
import {printShareCharts, printSummaryTable} from "./report.ts";
import {colors, paint} from "./style.ts";

async function main(): Promise<void> {
    const inputPath = process.argv[2] ?? ".";

    const targetDir = path.resolve(inputPath);

    const targetStat = await stat(targetDir);

    if (!targetStat.isDirectory()) {
        throw new Error(`The path is not directory: ${targetDir}`);
    }

    console.log(paint(`\nStart scan: ${targetDir}\n`, colors.cyan));

    const result = await scanDirectory(targetDir);

    console.log(paint("Scan finish!\n", colors.green));

    printSummaryTable(result);

    printShareCharts(result);
}

main().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);

    console.error(paint(`\n✖ Scan fail: ${message}`, colors.red));

    process.exitCode = 1;
});
