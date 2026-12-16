/**
 * Centralized Input & Payload Security Defense Engine
 * Madrassa Management Information System (MIS)
 *
 * Zero-dependency, strictly typed client-side defense against:
 * - XSS & HTML/script tag injection
 * - SQL injection & command-injection signatures
 * - Null-byte, control-character & Unicode BiDi spoofing
 * - Oversized input / payload DoS
 * - Prototype pollution (__proto__, constructor, prototype)
 */

import { formatPakistaniPhone } from "./inputMasks";

export type InputPreset =
  | "plainText"
  | "multilineText"
  | "personName"
  | "alphabeticText"
  | "cnic"
  | "phone"
  | "pkPhone"
  | "email"
  | "numeric"
  | "integer"
  | "decimal"
  | "username"
  | "password";

export interface SanitizeStringOptions {
  maxLength?: number;
  allowNewlines?: boolean;
  trim?: boolean;
}

export interface InjectionCheckResult {
  safe: boolean;
  reason?: string;
}

export interface FieldRule {
  preset?: InputPreset;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  patternMessage?: string;
  label?: string;
  skipInjectionCheck?: boolean;
  trim?: boolean;
}

export interface FieldValidationResult {
  valid: boolean;
  sanitized: string | number;
  error?: string;
}

export interface SanitizePayloadOptions {
  skipKeys?: string[];
  maxStringLength?: number;
  allowNewlineKeys?: string[];
}

interface PresetConfig {
  maxLength: number;
  minLength?: number;
  allowNewlines: boolean;
  pattern?: RegExp;
  patternMessage?: string;
}

export const INPUT_PRESET_DEFAULTS: Record<InputPreset, PresetConfig> = {
  plainText: {
    maxLength: 255,
    allowNewlines: false,
  },
  multilineText: {
    maxLength: 2000,
    allowNewlines: true,
  },
  personName: {
    maxLength: 150,
    minLength: 2,
    allowNewlines: false,
    pattern: /^[\p{L}\s.'-]+$/u,
    patternMessage:
      "must contain only letters, spaces, dots, hyphens, or apostrophes",
  },
  alphabeticText: {
    maxLength: 200,
    allowNewlines: false,
    pattern: /^[\p{L}\s.,()\-/']+$/u,
    patternMessage:
      "must contain only letters, spaces, and standard punctuation (no numbers)",
  },
  cnic: {
    maxLength: 15,
    minLength: 15,
    allowNewlines: false,
    pattern: /^[0-9]{5}-[0-9]{7}-[0-9]$/,
    patternMessage: "must match format XXXXX-XXXXXXX-X",
  },
  phone: {
    maxLength: 15,
    minLength: 10,
    allowNewlines: false,
    pattern: /^(?:03[0-9]{2}-[0-9]{7}|\+92-3[0-9]{2}-[0-9]{7}|0[2-9][0-9]{1,2}-[0-9]{6,7}|(?:\+92|0092|0)?(?:3[0-9]{2}|[2-9][0-9]{1,3})[\s-]?[0-9]{7})$/,
    patternMessage:
      "must be a valid Pakistani phone number (e.g. 0302-9558584 or +92-302-9558584)",
  },
  pkPhone: {
    maxLength: 15,
    minLength: 11,
    allowNewlines: false,
    pattern: /^(?:03[0-9]{2}-[0-9]{7}|\+92-3[0-9]{2}-[0-9]{7}|0[2-9][0-9]{1,2}-[0-9]{6,7})$/,
    patternMessage:
      "must be a valid Pakistani phone number (e.g. 0302-9558584 or +92-302-9558584)",
  },
  email: {
    maxLength: 254,
    allowNewlines: false,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    patternMessage: "must be a valid email address",
  },
  numeric: {
    maxLength: 20,
    allowNewlines: false,
    pattern: /^-?[0-9]+$/,
    patternMessage: "must be a whole number",
  },
  integer: {
    maxLength: 20,
    allowNewlines: false,
    pattern: /^[0-9]+$/,
    patternMessage: "must be a whole number",
  },
  decimal: {
    maxLength: 24,
    allowNewlines: false,
    pattern: /^-?[0-9]+(?:\.[0-9]+)?$/,
    patternMessage: "must be a valid number",
  },
  username: {
    maxLength: 50,
    minLength: 3,
    allowNewlines: false,
    pattern: /^[a-zA-Z0-9._-]+$/,
    patternMessage:
      "may contain only letters, numbers, dots, underscores, or hyphens",
  },
  password: {
    maxLength: 128,
    minLength: 8,
    allowNewlines: false,
  },
};

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const DEFAULT_SKIP_PAYLOAD_KEYS = new Set([
  "password",
  "currentpassword",
  "newpassword",
  "confirmpassword",
  "password_hash",
  "profilepicture",
  "filedataurl",
]);

// Unicode bidirectional overrides and zero-width spoofing codepoints
const BIDI_AND_INVISIBLE_REGEX =
  /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\u061C\uFEFF]/g;

function stripControlChars(input: string, allowNewlines: boolean): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    const isC0 = code <= 0x1f;
    const isDelOrC1 = code >= 0x7f && code <= 0x9f;
    if (allowNewlines && (code === 0x09 || code === 0x0a)) {
      out += input[i];
    } else if (isC0 || isDelOrC1) {
      if (!allowNewlines) {
        out += " ";
      }
    } else {
      out += input[i];
    }
  }
  return out;
}

const INJECTION_SIGNATURES: ReadonlyArray<{ regex: RegExp; reason: string }> = [
  {
    regex: /<\s*\/?\s*script\b/i,
    reason: "Script tags are not permitted.",
  },
  {
    regex: /<\s*(?:iframe|object|embed|applet|svg|math|base|meta|link|style)\b/i,
    reason: "Embedded HTML elements are not permitted.",
  },
  {
    regex: /\b(?:javascript|vbscript)\s*:/i,
    reason: "Executable URI schemes are not permitted.",
  },
  {
    regex: /\bdata\s*:\s*text\/html/i,
    reason: "HTML data URIs are not permitted.",
  },
  {
    regex: /\bon(?:error|load|click|mouseover|mouseenter|focus|blur|input|change|submit|keydown|keyup|toggle|animationstart)\s*=/i,
    reason: "Inline event handler attributes are not permitted.",
  },
  {
    regex: /\bUNION\s+(?:ALL\s+)?SELECT\b/i,
    reason: "Suspicious SQL UNION query pattern detected.",
  },
  {
    regex: /\b(?:DROP|TRUNCATE|ALTER)\s+(?:TABLE|DATABASE|SCHEMA|VIEW|INDEX)\b/i,
    reason: "Suspicious SQL DDL command detected.",
  },
  {
    regex: /\b(?:DELETE\s+FROM|INSERT\s+INTO)\b/i,
    reason: "Suspicious SQL DML statement detected.",
  },
  {
    regex: /(?:^|[\s'";)\]])--(?:\s|$)/,
    reason: "SQL comment sequence (--) is not permitted.",
  },
  {
    regex: /\/\*[\s\S]*?\*\//,
    reason: "Block comment sequence (/* ... */) is not permitted.",
  },
  {
    regex: /['"]\s*(?:OR|AND)\s+['"]?\w+['"]?\s*=\s*['"]?\w+/i,
    reason: "Suspicious SQL boolean injection pattern detected.",
  },
  {
    regex: /;\s*(?:SELECT|DROP|DELETE|UPDATE|INSERT|ALTER|EXEC|EXECUTE)\b/i,
    reason: "Chained SQL statement pattern detected.",
  },
  {
    regex: /\$\([^)]+\)|`[^`]+`/,
    reason: "Command substitution syntax is not permitted.",
  },
];

/**
 * Sanitizes a user-supplied string by removing null bytes, control characters,
 * BiDi overrides, and neutralizing HTML/script markup and executable schemes.
 */
export function sanitizeString(
  value: string,
  options: SanitizeStringOptions = {},
): string {
  if (typeof value !== "string") {
    return "";
  }

  const { maxLength, allowNewlines = false, trim = true } = options;

  let cleaned = value
    // Normalize line endings first
    .replace(/\r\n?/g, "\n")
    // Strip null bytes and BiDi/zero-width spoofing characters
    .replace(/\0/g, "")
    .replace(BIDI_AND_INVISIBLE_REGEX, "");

  // Strip non-printable control characters
  cleaned = stripControlChars(cleaned, allowNewlines);

  // Strip script/style blocks completely, then remove remaining HTML tags & angle brackets
  cleaned = cleaned
    .replace(/<\s*script\b[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
    .replace(/<\s*style\b[^>]*>[\s\S]*?<\s*\/\s*style\s*>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    // Neutralize dangerous URI schemes and inline event handlers
    .replace(/\b(?:javascript|vbscript)\s*:/gi, "")
    .replace(/\bdata\s*:\s*text\/html/gi, "")
    .replace(
      /\bon(?:error|load|click|mouseover|mouseenter|focus|blur|input|change|submit|keydown|keyup|toggle|animationstart)\s*=/gi,
      "",
    );

  if (!allowNewlines) {
    cleaned = cleaned.replace(/\n+/g, " ");
  }

  if (trim) {
    cleaned = cleaned.trim();
  }

  if (typeof maxLength === "number" && maxLength > 0 && cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength);
  }

  return cleaned;
}

/**
 * Detects suspicious XSS, SQL injection, or command-injection patterns.
 * Should be skipped for password fields so legitimate strong passwords are never blocked.
 */
export function detectInjectionPattern(value: string): InjectionCheckResult {
  if (typeof value !== "string" || value.length === 0) {
    return { safe: true };
  }

  if (value.includes("\0")) {
    return { safe: false, reason: "Null bytes are not permitted." };
  }

  for (const signature of INJECTION_SIGNATURES) {
    if (signature.regex.test(value)) {
      return { safe: false, reason: signature.reason };
    }
  }

  return { safe: true };
}

/**
 * Unified validation + sanitization helper for a single form field.
 * Handles required checks, min/max lengths, preset formats, numeric bounds,
 * injection detection, and output sanitization in one call.
 */
export function validateAndSanitizeField(
  value: unknown,
  rule: FieldRule = {},
): FieldValidationResult {
  const preset: InputPreset = rule.preset ?? "plainText";
  const presetCfg = INPUT_PRESET_DEFAULTS[preset];
  const label = rule.label ?? "This field";
  const maxLength = rule.maxLength ?? presetCfg.maxLength;
  const minLength = rule.minLength ?? presetCfg.minLength;
  const shouldTrim = rule.trim ?? preset !== "password";

  const rawString =
    value === null || value === undefined ? "" : String(value);

  // Special handling for password preset: NEVER mutate/strip valid characters
  if (preset === "password") {
    if (rawString.includes("\0")) {
      return {
        valid: false,
        sanitized: "",
        error: `${label} contains invalid null characters.`,
      };
    }

    if (rule.required && rawString.length === 0) {
      return {
        valid: false,
        sanitized: "",
        error: `${label} is required.`,
      };
    }

    if (rawString.length === 0) {
      return { valid: true, sanitized: "" };
    }

    if (minLength !== undefined && rawString.length < minLength) {
      return {
        valid: false,
        sanitized: rawString,
        error: `${label} must be at least ${minLength} characters.`,
      };
    }

    if (rawString.length > maxLength) {
      return {
        valid: false,
        sanitized: rawString.slice(0, maxLength),
        error: `${label} must not exceed ${maxLength} characters.`,
      };
    }

    if (rule.pattern && !rule.pattern.test(rawString)) {
      return {
        valid: false,
        sanitized: rawString,
        error: rule.patternMessage ?? `${label} format is invalid.`,
      };
    }

    return { valid: true, sanitized: rawString };
  }

  // Detect raw injection patterns BEFORE stripping markup so attacks fail explicitly
  const skipInjection = rule.skipInjectionCheck ?? false;
  if (!skipInjection) {
    const injectionCheck = detectInjectionPattern(rawString);
    if (!injectionCheck.safe) {
      const sanitizedFallback = sanitizeString(rawString, {
        maxLength,
        allowNewlines: presetCfg.allowNewlines,
        trim: shouldTrim,
      });
      return {
        valid: false,
        sanitized: sanitizedFallback,
        error: injectionCheck.reason ?? `${label} contains unsafe characters.`,
      };
    }
  }

  const rawSanitized = sanitizeString(rawString, {
    maxLength: undefined, // check length before truncating so user gets clear feedback
    allowNewlines: presetCfg.allowNewlines,
    trim: shouldTrim,
  });

  const sanitized =
    preset === "pkPhone" &&
    rawSanitized.length > 0 &&
    /^[0-9+\-\s]+$/.test(rawSanitized)
      ? formatPakistaniPhone(rawSanitized)
      : rawSanitized;

  if (rule.required && sanitized.length === 0) {
    return {
      valid: false,
      sanitized: "",
      error: `${label} is required.`,
    };
  }

  if (sanitized.length === 0) {
    return { valid: true, sanitized: "" };
  }

  if (minLength !== undefined && sanitized.length < minLength) {
    return {
      valid: false,
      sanitized,
      error: `${label} must be at least ${minLength} characters.`,
    };
  }

  if (sanitized.length > maxLength) {
    return {
      valid: false,
      sanitized: sanitized.slice(0, maxLength),
      error: `${label} must not exceed ${maxLength} characters.`,
    };
  }

  // Preset pattern validation
  if (presetCfg.pattern && !presetCfg.pattern.test(sanitized)) {
    return {
      valid: false,
      sanitized,
      error: `${label} ${presetCfg.patternMessage ?? "is invalid"}.`,
    };
  }

  // Custom rule pattern validation
  if (rule.pattern && !rule.pattern.test(sanitized)) {
    return {
      valid: false,
      sanitized,
      error: rule.patternMessage ?? `${label} format is invalid.`,
    };
  }

  // Numeric & decimal conversion + bounds validation
  if (preset === "numeric" || preset === "integer" || preset === "decimal") {
    const numValue = Number(sanitized);
    if (!Number.isFinite(numValue)) {
      return {
        valid: false,
        sanitized,
        error: `${label} must be a valid number.`,
      };
    }
    if ((preset === "numeric" || preset === "integer") && !Number.isInteger(numValue)) {
      return {
        valid: false,
        sanitized,
        error: `${label} must be a whole number.`,
      };
    }
    if (rule.min !== undefined && numValue < rule.min) {
      return {
        valid: false,
        sanitized: numValue,
        error: `${label} must be at least ${rule.min}.`,
      };
    }
    if (rule.max !== undefined && numValue > rule.max) {
      return {
        valid: false,
        sanitized: numValue,
        error: `${label} must not exceed ${rule.max}.`,
      };
    }
    return { valid: true, sanitized: numValue };
  }

  return { valid: true, sanitized };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;
  if (Array.isArray(value) || value instanceof Date) return false;
  if (typeof File !== "undefined" && value instanceof File) return false;
  if (typeof Blob !== "undefined" && value instanceof Blob) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Recursively sanitizes outgoing JSON payloads while:
 * 1. Dropping prototype-pollution keys (__proto__, constructor, prototype).
 * 2. Preserving password keys untouched so authentication payloads are never corrupted.
 * 3. Bounding string lengths to defend against oversized payload DoS.
 */
export function sanitizeObjectPayload<T extends Record<string, unknown>>(
  payload: T,
  options: SanitizePayloadOptions = {},
): T {
  const skipSet = new Set<string>(DEFAULT_SKIP_PAYLOAD_KEYS);
  for (const key of options.skipKeys ?? []) {
    skipSet.add(key.toLowerCase());
  }

  const newlineSet = new Set<string>(
    (options.allowNewlineKeys ?? [
      "address",
      "current_address",
      "permanent_address",
      "currentAddress",
      "permanentAddress",
      "description",
      "details",
      "remarks",
      "content",
      "body",
      "reason",
      "reason_for_leaving",
      "comments",
      "notes",
      "message",
    ]).map((k) => k.toLowerCase()),
  );

  const maxStringLength = options.maxStringLength ?? 5000;

  const sanitizeValue = (val: unknown, keyName?: string): unknown => {
    if (val === null || val === undefined) {
      return val;
    }

    if (typeof val === "string") {
      if (keyName && skipSet.has(keyName.toLowerCase())) {
        // Never corrupt passwords; only strip null bytes
        return val.replace(/\0/g, "");
      }
      return sanitizeString(val, {
        maxLength: maxStringLength,
        allowNewlines: keyName ? newlineSet.has(keyName.toLowerCase()) : false,
        trim: true,
      });
    }

    if (Array.isArray(val)) {
      return val.map((item) => sanitizeValue(item));
    }

    if (isPlainObject(val)) {
      const cleanObj: Record<string, unknown> = {};
      for (const key of Object.keys(val)) {
        if (DANGEROUS_KEYS.has(key)) {
          continue;
        }
        cleanObj[key] = sanitizeValue(val[key], key);
      }
      return cleanObj;
    }

    return val;
  };

  return sanitizeValue(payload) as T;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "`": "&#96;",
  "/": "&#x2F;",
};

/**
 * Context-aware output encoding helper for safely displaying untrusted strings
 * in non-React sinks (e.g. printable HTML templates, CSV/HTML exports, tooltips).
 */
export function escapeForSafeDisplay(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).replace(/[&<>"'`/]/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}
