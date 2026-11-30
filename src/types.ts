export interface FileInfo {
    count: number;
    size: number;
    lines: number;
}

export interface ScanResult {
    totalFiles: number;
    totalSize: number;
    totalLines: number;
    fileTypes: Map<string, FileInfo>;
}
