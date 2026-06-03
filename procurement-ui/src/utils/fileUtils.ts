export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB in bytes

export function validateFile(file: File): string | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return 'Apenas ficheiros PDF ou imagem são aceites';
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'O ficheiro não pode exceder 10 MB';
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isImageMimeType(mime: string): boolean {
  return mime.startsWith('image/');
}

export function isPdfMimeType(mime: string): boolean {
  return mime === 'application/pdf';
}
