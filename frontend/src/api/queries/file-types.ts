// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/FileTypes.js
// Changes: TypeScript types

export const FILE_TYPES_QUERY = `
MATCH (f:Git:File)
WITH f, split(f.relativePath, ".") as splittedFileName
RETURN splittedFileName[size(splittedFileName)-1] as filetype, count(f) as files
ORDER BY files DESC
`;

export interface FileTypeCount {
    filetype: string;
    files: number;
}
