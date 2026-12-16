/**
 * Centralized Security & Validation Utilities Barrel Export
 * Madrassa Management Information System (MIS)
 */

export {
  INPUT_PRESET_DEFAULTS,
  sanitizeString,
  detectInjectionPattern,
  validateAndSanitizeField,
  sanitizeObjectPayload,
  escapeForSafeDisplay,
  type InputPreset,
  type SanitizeStringOptions,
  type InjectionCheckResult,
  type FieldRule,
  type FieldValidationResult,
  type SanitizePayloadOptions,
} from "./inputGuard";

export {
  filterAlphabeticName,
  filterAlphabeticText,
  formatPakistaniCnic,
  formatPakistaniPhone,
  filterIntegerInput,
  filterDecimalInput,
  applyInputMask,
  type InputMaskOptions,
} from "./inputMasks";

export {
  FILE_UPLOAD_PRESETS,
  formatFileSize,
  generateSafeFilename,
  inspectFilename,
  detectMagicBytes,
  readFileHeaderBytes,
  resolveFileRule,
  validateSecureFile,
  type FileUploadPreset,
  type DetectedFileSignature,
  type FileValidationRule,
  type FileValidationResult,
} from "./fileGuard";
