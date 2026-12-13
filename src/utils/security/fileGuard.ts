/**
 * Centralized File Upload Security Defense Module
 * Madrassa Management Information System (MIS)
 *
 * Multi-layer client-side file inspection:
 * 1. Filename hygiene, path-traversal & double-extension attack prevention
 * 2. Empty (0-byte) and maximum size bounds enforcement
 * 3. Strict MIME type & final extension cross-verification
 * 4. Binary magic-byte (file header signature) inspection via ArrayBuffer slice
 */

export type FileUploadPreset =
  | "IMAGE_STRICT"
  | "PDF_STRICT"
  | "DOCUMENT_STRICT";

export type DetectedFileSignature = "jpeg" | "png" | "pdf";

export interface FileValidationRule {
  allowedMimeTypes: readonly string[];
  allowedExtensions: readonly string[];
  maxBytes: number;
  label?: string;
}

export interface FileValidationResult {
  valid: boolean;
  safeFilename?: string;
  detectedType?: DetectedFileSignature;
  error?: string;
}

export const FILE_UPLOAD_PRESETS: Record<FileUploadPreset, FileValidationRule> =
  {
    IMAGE_STRICT: {
      allowedMimeTypes: ["image/jpeg", "image/png"],
      allowedExtensions: [".jpg", ".jpeg", ".png"],
      maxBytes: 2 * 1024 * 1024, // 2 MB
      label: "JPG or PNG image (max 2 MB)",
    },
    PDF_STRICT: {
      allowedMimeTypes: ["application/pdf"],
      allowedExtensions: [".pdf"],
      maxBytes: 5 * 1024 * 1024, // 5 MB
      label: "PDF document (max 5 MB)",
    },
    DOCUMENT_STRICT: {
      allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
      allowedExtensions: [".pdf", ".jpg", ".jpeg", ".png"],
      maxBytes: 5 * 1024 * 1024, // 5 MB
      label: "PDF, JPG, or PNG document (max 5 MB)",
    },
  };

/**
 * Dangerous executable, script, or active-content extensions blocked both as
 * final extensions and as embedded double-extensions (e.g. shell.php.jpg).
 */
const DANGEROUS_EXTENSIONS = new Set([
  "php",
  "php3",
  "php4",
  "php5",
  "phtml",
  "phar",
  "exe",
  "dll",
  "msi",
  "bat",
  "cmd",
  "com",
  "sh",
  "bash",
  "zsh",
  "ps1",
  "vbs",
  "vbe",
  "js",
  "mjs",
  "cjs",
  "jsx",
  "ts",
  "tsx",
  "html",
  "htm",
  "xhtml",
  "shtml",
  "svg",
  "svgz",
  "xml",
  "asp",
  "aspx",
  "jsp",
  "jspx",
  "cgi",
  "pl",
  "py",
  "rb",
  "jar",
  "war",
  "scr",
  "hta",
  "lnk",
  "reg",
  "swf",
]);

const EXTENSION_TO_SIGNATURE: Record<string, DetectedFileSignature> = {
  ".jpg": "jpeg",
  ".jpeg": "jpeg",
  ".png": "png",
  ".pdf": "pdf",
};

const MIME_TO_SIGNATURE: Record<string, DetectedFileSignature> = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "application/pdf": "pdf",
};

/**
 * Formats a byte count into a clear human-readable size label.
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Generates a clean, filesystem-safe, lowercase filename containing only
 * [a-z0-9_-] and a single validated final extension.
 */
export function generateSafeFilename(originalName: string): string {
  const cleaned = String(originalName || "")
    .replace(/\0/g, "")
    .replace(/^.*[/\\]/, "") // strip any directory segments
    .trim();

  const lastDot = cleaned.lastIndexOf(".");
  const rawBase = lastDot > 0 ? cleaned.slice(0, lastDot) : cleaned;
  const rawExt = lastDot > 0 ? cleaned.slice(lastDot + 1).toLowerCase() : "";

  const safeBase =
    rawBase
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^[_-]+|[_-]+$/g, "")
      .slice(0, 80) || "upload";

  const safeExt = rawExt.replace(/[^a-z0-9]/g, "").slice(0, 10);

  return safeExt ? `${safeBase}.${safeExt}` : safeBase;
}

/**
 * Layer 1: Validates filename hygiene, blocking path traversal, null bytes,
 * dangerous extensions, and double-extension attacks (e.g. payload.php.jpg).
 */
export function inspectFilename(
  filename: string,
  allowedExtensions: readonly string[],
): { valid: boolean; extension?: string; error?: string } {
  if (!filename || typeof filename !== "string" || !filename.trim()) {
    return { valid: false, error: "File must have a valid filename." };
  }

  const hasControlChar = Array.from(filename).some((ch) => {
    const code = ch.charCodeAt(0);
    return code <= 0x1f || code === 0x7f;
  });
  if (filename.includes("\0") || hasControlChar) {
    return {
      valid: false,
      error: "Filename contains forbidden control or null characters.",
    };
  }

  if (
    filename.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\")
  ) {
    return {
      valid: false,
      error: "Filename contains forbidden path traversal characters.",
    };
  }

  const trimmed = filename.trim();
  const segments = trimmed.split(".");
  if (segments.length < 2 || !segments[0] || !segments[segments.length - 1]) {
    return {
      valid: false,
      error: "File must include a valid file extension.",
    };
  }

  // Check every extension segment (after the base name) for disguised dangerous extensions
  const extSegments = segments.slice(1).map((s) => s.toLowerCase());
  for (const seg of extSegments) {
    if (DANGEROUS_EXTENSIONS.has(seg)) {
      return {
        valid: false,
        error: `Dangerous file extension ".${seg}" is strictly blocked.`,
      };
    }
  }

  const finalExt = `.${extSegments[extSegments.length - 1]}`;
  const normalizedAllowed = allowedExtensions.map((e) => e.toLowerCase());

  if (!normalizedAllowed.includes(finalExt)) {
    return {
      valid: false,
      error: `Unsupported file extension "${finalExt}". Allowed: ${normalizedAllowed.join(", ")}.`,
    };
  }

  return { valid: true, extension: finalExt };
}

/**
 * Layer 4 (Pure): Inspects leading binary bytes against genuine file signatures.
 * - JPEG: FF D8 FF
 * - PNG:  89 50 4E 47 0D 0A 1A 0A
 * - PDF:  25 50 44 46 2D (%PDF-)
 */
export function detectMagicBytes(
  bytes: Uint8Array,
): DetectedFileSignature | null {
  if (!bytes || bytes.length < 3) {
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // PDF: 25 50 44 46 2D (%PDF-)
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "pdf";
  }

  return null;
}

/**
 * Reads the leading header bytes of a File/Blob without loading the entire file into memory.
 */
export async function readFileHeaderBytes(
  file: Blob,
  byteCount = 16,
): Promise<Uint8Array> {
  const slice = file.slice(0, byteCount);
  if (typeof slice.arrayBuffer === "function") {
    const buffer = await slice.arrayBuffer();
    return new Uint8Array(buffer);
  }

  // Fallback for older browser/test environments
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result));
      } else {
        reject(new Error("Failed to read file header bytes."));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("File read failed."));
    reader.readAsArrayBuffer(slice);
  });
}

/**
 * Resolves a preset string or custom FileValidationRule object.
 */
export function resolveFileRule(
  presetOrRule: FileUploadPreset | FileValidationRule,
): FileValidationRule {
  return typeof presetOrRule === "string"
    ? FILE_UPLOAD_PRESETS[presetOrRule]
    : presetOrRule;
}

/**
 * Executes all 4 layers of client-side file upload security validation:
 * 1. Filename hygiene & double-extension check
 * 2. Empty file & size limit check
 * 3. MIME type & extension cross-check
 * 4. Binary magic-byte header verification
 */
export async function validateSecureFile(
  file: File,
  presetOrRule: FileUploadPreset | FileValidationRule = "DOCUMENT_STRICT",
): Promise<FileValidationResult> {
  if (!file) {
    return { valid: false, error: "No file provided." };
  }

  const rule = resolveFileRule(presetOrRule);

  // Layer 1: Filename Hygiene & Double-Extension Defense
  const nameCheck = inspectFilename(file.name, rule.allowedExtensions);
  if (!nameCheck.valid || !nameCheck.extension) {
    return { valid: false, error: nameCheck.error };
  }

  // Layer 2: Size Bounds Check
  if (file.size <= 0) {
    return {
      valid: false,
      error: "File is empty (0 bytes) and cannot be uploaded.",
    };
  }

  if (file.size > rule.maxBytes) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the maximum allowed limit of ${formatFileSize(rule.maxBytes)}.`,
    };
  }

  // Layer 3: MIME Type & Extension Cross-Check
  const declaredMime = (file.type || "").toLowerCase().trim();
  const normalizedMimes = rule.allowedMimeTypes.map((m) => m.toLowerCase());

  if (!declaredMime || !normalizedMimes.includes(declaredMime)) {
    return {
      valid: false,
      error: `Unsupported file MIME type "${declaredMime || "unknown"}". Allowed: ${normalizedMimes.join(", ")}.`,
    };
  }

  const expectedByExt = EXTENSION_TO_SIGNATURE[nameCheck.extension];
  const expectedByMime = MIME_TO_SIGNATURE[declaredMime];

  if (expectedByExt && expectedByMime && expectedByExt !== expectedByMime) {
    return {
      valid: false,
      error: `File extension "${nameCheck.extension}" does not match declared MIME type "${declaredMime}".`,
    };
  }

  // Layer 4: Binary Magic-Byte Signature Verification
  let headerBytes: Uint8Array;
  try {
    headerBytes = await readFileHeaderBytes(file, 16);
  } catch {
    return {
      valid: false,
      error: "Unable to inspect file binary signature. Please try another file.",
    };
  }

  const detectedSignature = detectMagicBytes(headerBytes);
  if (!detectedSignature) {
    return {
      valid: false,
      error:
        "File content signature does not match a valid JPG, PNG, or PDF file. Disguised or corrupted files are blocked.",
    };
  }

  if (expectedByExt && detectedSignature !== expectedByExt) {
    return {
      valid: false,
      error: `File content (${detectedSignature.toUpperCase()}) does not match its extension (${nameCheck.extension}).`,
    };
  }

  if (expectedByMime && detectedSignature !== expectedByMime) {
    return {
      valid: false,
      error: `File content (${detectedSignature.toUpperCase()}) does not match its declared MIME type (${declaredMime}).`,
    };
  }

  return {
    valid: true,
    safeFilename: generateSafeFilename(file.name),
    detectedType: detectedSignature,
  };
}
