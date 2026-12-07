#!/usr/bin/env node
import {stat} from "node:fs/promises";
import path from "node:path";
import {parseArgs} from "node:util";
import {loadIgnoredDirs, toDirName, USER_IGNORE_FILE, writeUserIgnoreFile} from "./ignore.ts";
import {printShareCharts, printSummaryTable} from "./report.ts";
import {scanDirectory} from "./scan.ts";
import {colors, paint} from "./style.ts";

type CliOptions =
    | {init: true}
    | {init: false; targetDir: string; cliIgnores: string[]};

function parseCli(): CliOptions {
    const {values, positionals} = parseArgs({
        allowPositionals: true,
        options: {
            init: {type: "boolean"},
            "ignore-dir": {type: "string", multiple: true},
            "ignore-dirs": {type: "string", multiple: true}
        }
    });

    if (values.init) {
        return {init: true};
    }

    if (positionals.length > 1) {
        throw new Error(`Expected one directory to scan, got ${positionals.length}: ${positionals.join(", ")}`);
    }

    const rawNames = [
        ...(values["ignore-dir"] ?? []),
        ...(values["ignore-dirs"] ?? []).flatMap((list) => list.split(","))
    ];

    const cliIgnores = rawNames.map(toDirName).filter((name) => name !== "");

    return {
        init: false,
        targetDir: path.resolve(positionals[0] ?? "."),
        cliIgnores
    };
}

async function main(): Promise<void> {
    const cli = parseCli();

    if (cli.init) {
        const outcome = await writeUserIgnoreFile();

        console.log(outcome === "created" ? `Created ${USER_IGNORE_FILE}` : `${USER_IGNORE_FILE} already exists`);

        return;
    }

    const targetStat = await stat(cli.targetDir);

    if (!targetStat.isDirectory()) {
        throw new Error(`The path is not directory: ${cli.targetDir}`);
    }

    const ignoredDirs = await loadIgnoredDirs(cli.targetDir, cli.cliIgnores);

    const ignoredList = ignoredDirs.size > 0 ? [...ignoredDirs].join(", ") : "(none)";

    console.log(paint(`\nStart scan: ${cli.targetDir}`, colors.cyan));
    console.log(paint(`Ignored dirs: ${ignoredList}\n`, colors.cyan));

    const result = await scanDirectory(cli.targetDir, ignoredDirs);

    console.log(paint("Scan finish!\n", colors.green));

    printSummaryTable(result);

    printShareCharts(result);
}

main().catch((err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);

    console.error(paint(`\n✖ Scan fail: ${message}`, colors.red));

    process.exitCode = 1;
});
