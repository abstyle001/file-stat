export interface FileInfo {
    count: number;
    size: number;
    lines: number;
}

export interface ScanResult {
    totalFiles: number;
    totalSize: number;
    totalLines: number;
    // Files above MAX_READ_SIZE: counted, not read, 0 lines.
    unreadFiles: number;
    fileTypes: Map<string, FileInfo>;
}
