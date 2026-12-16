import type { InputPreset } from "./inputGuard";

/**
 * Allows only Latin and Urdu/Arabic letters, spaces, dots, apostrophes, and hyphens.
 * Blocks all digits (0-9) and special symbols on keystroke and paste.
 */
export function filterAlphabeticName(raw: string): string {
  return raw.replace(/[^A-Za-z\u0600-\u06FF\s.'-]/g, "");
}

/**
 * Allows Latin and Urdu/Arabic letters, spaces, and standard title punctuation
 * (.,()'-/), while blocking all digits (0-9) and invalid symbols.
 */
export function filterAlphabeticText(raw: string): string {
  return raw.replace(/[^A-Za-z\u0600-\u06FF\s.,()\-/' ]/g, "");
}

/**
 * Formats digits into Pakistani CNIC format: XXXXX-XXXXXXX-X (max 13 digits).
 */
export function formatPakistaniCnic(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

/**
 * Formats Pakistani phone numbers automatically:
 * - Local mobile: 03XXXXXXXXX -> 03XX-XXXXXXX (max 11 digits)
 * - International: +923XXXXXXXXX / 923XXXXXXXXX -> +92-3XX-XXXXXXX (max 12 digits)
 */
export function formatPakistaniPhone(raw: string): string {
  const trimmed = raw.trimStart();
  const hasPlus = trimmed.startsWith("+");
  let digits = raw.replace(/\D/g, "");

  if (digits.startsWith("0092")) {
    digits = `92${digits.slice(4)}`;
  }

  const isInternational =
    hasPlus || (digits.startsWith("92") && digits.length >= 3);

  if (isInternational) {
    const capped = digits.slice(0, 12);
    if (capped.length === 0) return hasPlus ? "+" : "";
    if (capped.length <= 2) return `+${capped}`;
    if (capped.length <= 5) return `+${capped.slice(0, 2)}-${capped.slice(2)}`;
    return `+${capped.slice(0, 2)}-${capped.slice(2, 5)}-${capped.slice(5)}`;
  }

  const capped = digits.slice(0, 11);
  if (capped.length <= 4) return capped;
  return `${capped.slice(0, 4)}-${capped.slice(4)}`;
}

/**
 * Allows whole-number digits only (optionally a single leading minus sign).
 */
export function filterIntegerInput(raw: string, allowNegative = false): string {
  const negative = allowNegative && raw.trimStart().startsWith("-");
  const digits = raw.replace(/\D/g, "");
  return negative ? `-${digits}` : digits;
}

/**
 * Allows digits and at most one decimal point (optionally a single leading minus sign).
 */
export function filterDecimalInput(raw: string, allowNegative = false): string {
  const negative = allowNegative && raw.trimStart().startsWith("-");
  let seenDot = false;
  let cleaned = "";

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch >= "0" && ch <= "9") {
      cleaned += ch;
    } else if (ch === "." && !seenDot) {
      seenDot = true;
      cleaned += ".";
    }
  }

  return negative ? `-${cleaned}` : cleaned;
}

export interface InputMaskOptions {
  alphabeticOnly?: boolean;
  allowNegative?: boolean;
}

/**
 * Applies strict character filtering and auto-formatting based on InputPreset.
 */
export function applyInputMask(
  raw: string,
  preset: InputPreset,
  options: InputMaskOptions = {},
): string {
  if (options.alphabeticOnly || preset === "personName") {
    return filterAlphabeticName(raw);
  }
  if (preset === "alphabeticText") {
    return filterAlphabeticText(raw);
  }
  if (preset === "cnic") {
    return formatPakistaniCnic(raw);
  }
  if (preset === "pkPhone" || preset === "phone") {
    return formatPakistaniPhone(raw);
  }
  if (preset === "integer" || preset === "numeric") {
    return filterIntegerInput(raw, options.allowNegative);
  }
  if (preset === "decimal") {
    return filterDecimalInput(raw, options.allowNegative);
  }
  return raw;
}
