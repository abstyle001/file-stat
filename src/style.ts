export const colors = {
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

export function paint(text: string, color: string): string {
    if (!useColor) {
        return text;
    }

    return `${color}${text}${colors.reset}`;
}
