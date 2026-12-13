# AGENT.md — Madrassa MIS Frontend Security & Validation Standards

> **Mandatory Engineering Policy** for all future pages, forms, API payloads, and file uploads in `Frontend/`.
> See also [AGENTS.md](./AGENTS.md) for general TailAdmin UI, routing, i18n, and styling rules.

---

## 1. Mandatory Security & Validation Architecture

Every new form, modal, API request payload, and file upload across Admin, Teacher, Student, and Public portals **MUST** use the centralized security modules below rather than writing ad-hoc regexes, manual file checks, or raw `<input type="file">` controls.

### Standardized Import Paths

| Layer | Import Path | Purpose |
| :--- | :--- | :--- |
| **Input & Payload Defense** | `@/utils/security` (`src/utils/security/inputGuard.ts`) | String sanitization, XSS/SQLi detection, field validation, payload prototype-pollution scrubbing, safe output escaping |
| **File Upload Defense** | `@/utils/security` (`src/utils/security/fileGuard.ts`) | Multi-layer filename hygiene, double-extension blocking, size bounds, MIME/extension cross-check, binary magic-byte inspection |
| **Drop-In Secure UI** | `@/components/security` (`src/components/security/`) | `SecureInput`, `SecureTextArea`, `SecureFileUpload` (TailAdmin-themed, dark-mode, RTL-ready, accessible) |

---

## 2. Mandatory Input & Payload Rules

1. **Always use `SecureInput` / `SecureTextArea`** for new text, CNIC, phone, email, numeric, decimal, username, password, and remark/address fields:

```tsx
import { SecureInput, SecureTextArea } from "@/components/security";

<SecureInput
  label="Guardian CNIC"
  preset="cnic"
  required
  placeholder="12345-1234567-1"
  value={guardianCnic}
  onValueChange={(val, check) => {
    setGuardianCnic(val);
    setCnicError(check.valid ? undefined : check.error);
  }}
  error={cnicError}
/>

<SecureTextArea
  label="Current Address"
  required
  maxLength={500}
  value={address}
  onValueChange={(val) => setAddress(val)}
/>
```

2. **Available `InputPreset` values:**
   - `'plainText'` (max 255, single-line)
   - `'multilineText'` (max 2000, preserves `\n`)
   - `'personName'` (max 150, Unicode letters/spaces/dots/hyphens/apostrophes)
   - `'cnic'` (exact Pakistani `XXXXX-XXXXXXX-X` format)
   - `'phone'` (Pakistani mobile/landline format)
   - `'email'` (max 254, RFC-safe format)
   - `'numeric'` (whole integers, supports `min`/`max` bounds)
   - `'decimal'` (decimal numbers, supports `min`/`max` bounds)
   - `'username'` (3–50 chars `[a-zA-Z0-9._-]`)
   - `'password'` (8–128 chars; **never** mutated or blocked by XSS/SQLi rules so legitimate strong passwords remain intact)

3. **Always sanitize JSON payloads before sending to Backend APIs** using `sanitizeObjectPayload()`:

```ts
import { sanitizeObjectPayload, validateAndSanitizeField } from "@/utils/security";

const nameCheck = validateAndSanitizeField(form.fullName, {
  preset: "personName",
  required: true,
  label: "Full Name",
});
if (!nameCheck.valid) {
  setError(nameCheck.error);
  return;
}

// Recursively strips HTML/BiDi/control chars & drops __proto__/constructor/prototype keys
// while preserving password keys untouched.
const safePayload = sanitizeObjectPayload({
  full_name: form.fullName,
  guardian_cnic: form.guardianCnic,
  monthly_fee: Number(form.monthlyFee),
  password: form.password, // preserved verbatim
});

await apiClient.post("/api/students", safePayload);
```

4. **Always use `escapeForSafeDisplay(value)`** whenever interpolating untrusted user data into non-React HTML sinks (e.g., print windows, receipt templates, HTML exports).

---

## 3. Mandatory File Upload Rules

1. **Never use raw `<input type="file">` or unvalidated `react-dropzone`** for profile pictures, Form-B scans, or student documents.
2. **Always drop in `<SecureFileUpload />`** (or invoke `validateSecureFile()` directly when building custom upload flows):

```tsx
import { SecureFileUpload, type VerifiedFileMeta } from "@/components/security";

<SecureFileUpload
  label="Student Profile Photo"
  preset="IMAGE_STRICT" // JPG/PNG only, max 2 MB, magic-byte verified
  required
  onFileValidated={(file, meta?: VerifiedFileMeta) => {
    setSelectedPhoto(file);
    setSafeName(meta?.safeFilename ?? "");
  }}
  onValidationError={(msg) => setUploadError(msg)}
/>
```

3. **Available `FileUploadPreset` values:**
   - `'IMAGE_STRICT'`: `image/jpeg`, `image/png` (`.jpg`, `.jpeg`, `.png`), max **2 MB**.
   - `'PDF_STRICT'`: `application/pdf` (`.pdf`), max **5 MB**.
   - `'DOCUMENT_STRICT'`: `application/pdf`, `image/jpeg`, `image/png` (`.pdf`, `.jpg`, `.jpeg`, `.png`), max **5 MB**.

4. **Enforced 4-Layer Client Verification (automatic in `validateSecureFile`):**
   1. Filename hygiene: blocks `..`, `/`, `\`, null bytes, and dangerous double extensions (e.g., `.php.jpg`, `.exe.pdf`, `.svg`, `.html.png`).
   2. Size bounds: blocks 0-byte empty files and oversized files.
   3. MIME + extension cross-check: rejects mismatched extensions and MIME types.
   4. Binary magic-byte header verification: inspects leading bytes (`FF D8 FF` JPEG, `89 50 4E 47 0D 0A 1A 0A` PNG, `25 50 44 46 2D` PDF) to block disguised executables/scripts.

> **Defense-in-Depth Reminder:** Client-side security improves UX and stops casual/automated attacks early, but **never** replaces backend validation, parameterized SQL queries, and server-side RBAC/authorization.

---

## 4. Verification Before Completing Any Security/Form Task

- Run the security unit/smoke suite: `node test-security-guards.mjs`
- Run ESLint on modified/created files: `npx eslint <files>`
- Run TypeScript & production build: `npm run build`

---

## 5. Git & Multi-Repository Hygiene Rules (PERMANENT)

1. **Strict Independent Repositories:**
   - `Frontend/` is an independent Git repository synced **ONLY** with `https://github.com/Aurang-zaib-Rehman/MIS_Frontend`.
   - `Backend/` is an independent Git repository synced **ONLY** with `https://github.com/Aurang-zaib-Rehman/MIS_Backend`.
   - Always run `git` commands independently inside `Frontend/` for frontend changes and inside `Backend/` for backend changes. **Never** mix commits, branches, or remotes between the two repositories.
2. **Pre-Commit Security Verification:**
   - Always inspect `git status` and `git diff --cached` before committing.
   - **NEVER** stage, commit, or push `.env`, `.env.*` (except `.env.example`), `node_modules/`, `dist/`, build logs (`*.log`), or temporary scratch scripts.
   - Confirm `.gitignore` remains intact and excludes all secrets and build artifacts.
3. **Module Checkpoint Commits:**
   - After each completed portal phase passes ESLint and `npm run build`, commit and push `Frontend/` to `MIS_Frontend` (`origin/main`) as a clean rollback checkpoint.

---

## 6. Code Architecture, Reusability & UI Copy Standards (MANDATORY)

Every upcoming portal module and page in `Frontend/src/` **MUST** follow these engineering and UI standards:

1. **Reuse Existing Primitives First:**
   - Always reuse TailAdmin UI primitives (`ComponentCard`, `Modal`, `Badge`, `Button`, `Alert`, `Dropdown`, `Label`, `Checkbox`) and the shared Admin primitives in `@/components/admin/common`:
     - `AdminDataTable` (declarative table with loading, empty state, and pagination)
     - `FormSelect` & `FormDateInput` (controlled inputs reusing `Label.tsx` - never write raw `<select>` or `<input type="date">` with duplicated CSS constants)
     - `EmptyState`, `PaginationBar`, `ConfirmDialog`, `TabSwitch`, `ModalFooter`, `OneTimeCredentialsModal`, and `statusBadges`
   - Always reuse `useDebouncedValue` (`@/hooks/useDebouncedValue`) for debounced search inputs.
2. **Strict File Modularity (Target <= 180 Lines):**
   - Keep every page, component, hook, and service file focused on a single responsibility and concise (**target <= 180 lines**).
   - Whenever a file grows past ~180 lines, extract inline modals, table action menus, form sections, or validation helpers into dedicated subcomponents/utilities.
   - Keep API services organized cleanly per domain entity under `src/services/admin/` and re-export from `src/services/admin/index.ts`.
3. **Crisp, Human-Friendly UI Copy:**
   - Keep `ComponentCard` descriptions concise (5-8 words max) or omit them when the heading is self-explanatory.
   - Remove redundant modal subtitles where field labels and placeholders already explain the input.
   - **NEVER** use em-dashes (`—`), en-dashes (`–`), developer/database jargon (e.g., "row", "without code changes"), or multi-sentence instructional paragraphs in visible UI strings. Use `-` for empty cells/numeric ranges (e.g., `1-99`) and `to` for date ranges.
4. **Security & Design System Integrity:**
   - All text/email/phone/CNIC/numeric inputs and uploads must continue using `SecureInput`, `SecureTextArea`, `SecureFileUpload`, and `apiClient`.
   - Use ONLY TailAdmin design tokens (`brand-*`, `gray-*`, `success-*`, `error-*`, `warning-*`, `blue-light-*`) with full dark-mode support.
5. **Printable Reports & Slips:**
   - All attendance summaries, fee vouchers/receipts, payroll slips, exam result cards, and financial reports must include a clean, print-ready A4 layout (`@media print` / `window.print()`) alongside CSV export where supported by the backend.
