import {readFile, writeFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";

export const IGNORE_FILE_NAME = ".filestatignore";

export const USER_IGNORE_FILE = path.join(os.homedir(), IGNORE_FILE_NAME);

const USER_IGNORE_TEMPLATE = [
    "# Directories ignored by file-stat: one name per line, # starts a comment.",
    "# Names are matched at every depth. Also merged: <dir>/.filestatignore and --ignore-dir.",
    "node_modules",
    ".git",
    ""
].join("\n");

function hasCode(err: unknown, code: string): boolean {
    return err instanceof Error && (err as NodeJS.ErrnoException).code === code;
}

// Directories are matched by name at any depth, so "dist", "dist/" and "src/dist"
// all mean a directory named dist. Backslashes are normalized for cross-platform input.
export function toDirName(raw: string): string {
    return path.posix.basename(raw.trim().replace(/\\/g, "/"));
}

export function parseIgnoreText(content: string): string[] {
    const names: string[] = [];

    for (const line of content.split(/\r?\n/)) {
        const name = toDirName(line.split("#")[0]);

        if (name !== "") {
            names.push(name);
        }
    }

    return names;
}

async function readIgnoreFile(filePath: string): Promise<string[]> {
    let content: string;

    try {
        content = await readFile(filePath, "utf8");
    } catch (err) {
        if (hasCode(err, "ENOENT")) {
            return [];
        }

        throw err;
    }

    return parseIgnoreText(content);
}

// Three sources are merged: ~/.filestatignore, <target>/.filestatignore and the command line.
export async function loadIgnoredDirs(targetDir: string, cliNames: string[]): Promise<Set<string>> {
    const [userFile, projectFile] = await Promise.all([
        readIgnoreFile(USER_IGNORE_FILE),
        readIgnoreFile(path.join(targetDir, IGNORE_FILE_NAME))
    ]);

    return new Set([...userFile, ...projectFile, ...cliNames]);
}

export async function writeUserIgnoreFile(): Promise<"created" | "exists"> {
    try {
        await writeFile(USER_IGNORE_FILE, USER_IGNORE_TEMPLATE, {flag: "wx"});

        return "created";
    } catch (err) {
        if (hasCode(err, "EEXIST")) {
            return "exists";
        }

        throw err;
    }
}
