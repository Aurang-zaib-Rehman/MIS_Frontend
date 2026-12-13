/**
 * Security & Validation Architecture — Unit & Smoke Verification Suite
 * Tests: src/utils/security/inputGuard.ts & src/utils/security/fileGuard.ts
 * Run:   node test-security-guards.mjs (from Frontend/)
 */

import { createServer } from "vite";

function makeFakeFile(name, type, bytes, overrideSize) {
  const uint8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const blob = new Blob([uint8], { type });
  const file = new File([blob], name, { type });
  if (typeof overrideSize === "number") {
    Object.defineProperty(file, "size", { value: overrideSize });
  }
  return file;
}

async function runSecurityTests() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "error",
  });

  let passed = 0;
  let failed = 0;

  function assert(condition, label) {
    if (condition) {
      passed++;
      console.log(`[PASS] ${label}`);
    } else {
      failed++;
      console.error(`[FAIL] ${label}`);
    }
  }

  try {
    const security = await vite.ssrLoadModule("/src/utils/security/index.ts");
    const {
      sanitizeString,
      detectInjectionPattern,
      validateAndSanitizeField,
      sanitizeObjectPayload,
      escapeForSafeDisplay,
      generateSafeFilename,
      detectMagicBytes,
      validateSecureFile,
    } = security;

    console.log("=========================================================");
    console.log("  MADRASSA MIS — FRONTEND SECURITY GUARDS TEST SUITE");
    console.log("=========================================================\n");

    // --- 1. sanitizeString ---
    assert(
      sanitizeString("<script>alert(1)</script>Hello <b>World</b>") ===
        "Hello World",
      "1.1 sanitizeString strips <script> blocks and HTML tags",
    );
    assert(
      sanitizeString("javascript:alert(1) onerror=evil()") === "alert(1) evil()",
      "1.2 sanitizeString neutralizes javascript: scheme and inline event handlers",
    );
    assert(
      sanitizeString("abc\0def\u202Eghi\x07jkl") === "abcdefghi jkl",
      "1.3 sanitizeString strips null bytes, BiDi override, and control characters",
    );
    assert(
      sanitizeString("Line 1\r\nLine 2", { allowNewlines: true }) ===
        "Line 1\nLine 2",
      "1.4 sanitizeString preserves normalized newlines when allowNewlines=true",
    );
    assert(
      sanitizeString("abcdefghij", { maxLength: 5 }) === "abcde",
      "1.5 sanitizeString enforces maxLength truncation",
    );

    // --- 2. detectInjectionPattern ---
    assert(
      !detectInjectionPattern("<script>alert('xss')</script>").safe,
      "2.1 detectInjectionPattern flags <script> XSS",
    );
    assert(
      !detectInjectionPattern("1 UNION SELECT password_hash FROM user_account")
        .safe,
      "2.2 detectInjectionPattern flags SQL UNION SELECT",
    );
    assert(
      !detectInjectionPattern("admin'; DROP TABLE student; --").safe,
      "2.3 detectInjectionPattern flags SQL DROP TABLE / comment",
    );
    assert(
      !detectInjectionPattern("<img src=x onerror=alert(1)>").safe,
      "2.4 detectInjectionPattern flags inline onerror= XSS",
    );
    assert(
      !detectInjectionPattern("hello $(rm -rf /)").safe,
      "2.5 detectInjectionPattern flags shell command substitution",
    );
    assert(
      detectInjectionPattern("Madrasa Uloom-e-Islamia, Mardan (Session 2026-2027)")
        .safe,
      "2.6 detectInjectionPattern allows normal institutional text",
    );

    // --- 3. validateAndSanitizeField presets ---
    const validCnic = validateAndSanitizeField("16101-1234567-1", {
      preset: "cnic",
      required: true,
      label: "CNIC",
    });
    assert(
      validCnic.valid && validCnic.sanitized === "16101-1234567-1",
      "3.1 CNIC preset accepts valid XXXXX-XXXXXXX-X format",
    );
    assert(
      !validateAndSanitizeField("1610112345671", { preset: "cnic" }).valid,
      "3.2 CNIC preset rejects missing hyphens",
    );

    assert(
      validateAndSanitizeField("0300-1234567", { preset: "phone" }).valid &&
        validateAndSanitizeField("+923001234567", { preset: "phone" }).valid,
      "3.3 Phone preset accepts Pakistani mobile numbers",
    );
    assert(
      !validateAndSanitizeField("123", { preset: "phone" }).valid,
      "3.4 Phone preset rejects short invalid numbers",
    );

    assert(
      validateAndSanitizeField("Muhammad Ahmad-Khan", { preset: "personName" })
        .valid &&
        validateAndSanitizeField("محمد احمد", { preset: "personName" }).valid,
      "3.5 personName preset accepts Latin and Urdu/Arabic Unicode names",
    );

    const numCheck = validateAndSanitizeField("2500", {
      preset: "numeric",
      min: 0,
      max: 50000,
    });
    assert(
      numCheck.valid && numCheck.sanitized === 2500,
      "3.6 numeric preset parses integer and checks bounds",
    );
    assert(
      !validateAndSanitizeField("50001", { preset: "numeric", max: 50000 })
        .valid,
      "3.7 numeric preset rejects out-of-range values",
    );

    const decCheck = validateAndSanitizeField("94.5", {
      preset: "decimal",
      min: 0,
      max: 100,
    });
    assert(
      decCheck.valid && decCheck.sanitized === 94.5,
      "3.8 decimal preset parses floats accurately",
    );

    assert(
      validateAndSanitizeField("student.01_pk", { preset: "username" }).valid &&
        !validateAndSanitizeField("ab", { preset: "username" }).valid,
      "3.9 username preset enforces min 3 chars and safe characters",
    );

    // Password preset MUST NOT corrupt special characters or trigger SQLi/XSS false positives
    const trickyPassword = "P@ss<1>--'Word!#99";
    const pwCheck = validateAndSanitizeField(trickyPassword, {
      preset: "password",
      required: true,
    });
    assert(
      pwCheck.valid && pwCheck.sanitized === trickyPassword,
      "3.10 password preset preserves complex passwords untouched without false positives",
    );

    // --- 4. sanitizeObjectPayload (prototype pollution & password preservation) ---
    const maliciousPayload = JSON.parse(
      '{"fullName":"<b>Ali</b>","password":"P@ss<1>--!","nested":{"__proto__":{"isAdmin":true},"constructor":{"bad":1},"note":"<script>x</script>Safe"},"__proto__":{"polluted":true}}',
    );
    const cleanedPayload = sanitizeObjectPayload(maliciousPayload);
    assert(
      cleanedPayload.fullName === "Ali" &&
        cleanedPayload.password === "P@ss<1>--!" &&
        cleanedPayload.nested.note === "Safe" &&
        !Object.prototype.hasOwnProperty.call(cleanedPayload, "__proto__") &&
        !Object.prototype.hasOwnProperty.call(
          cleanedPayload.nested,
          "__proto__",
        ) &&
        !Object.prototype.hasOwnProperty.call(
          cleanedPayload.nested,
          "constructor",
        ) &&
        ({}).polluted === undefined &&
        ({}).isAdmin === undefined,
      "4.1 sanitizeObjectPayload recursively sanitizes, blocks prototype pollution, and preserves passwords",
    );

    // --- 5. escapeForSafeDisplay ---
    assert(
      escapeForSafeDisplay(`<a href="x">'&/</a>`) ===
        "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#x2F;&lt;&#x2F;a&gt;",
      "5.1 escapeForSafeDisplay encodes HTML special characters safely",
    );

    // --- 6. fileGuard (4-layer validation & magic-byte verification) ---
    const jpegBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const htmlBytes = new TextEncoder().encode("<html><script>alert(1)</script></html>");

    assert(
      detectMagicBytes(jpegBytes) === "jpeg" &&
        detectMagicBytes(pngBytes) === "png" &&
        detectMagicBytes(pdfBytes) === "pdf" &&
        detectMagicBytes(htmlBytes) === null,
      "6.1 detectMagicBytes accurately identifies JPEG, PNG, PDF and rejects HTML",
    );

    const validJpgRes = await validateSecureFile(
      makeFakeFile("Student Photo (2026).JPG", "image/jpeg", jpegBytes),
      "IMAGE_STRICT",
    );
    assert(
      validJpgRes.valid &&
        validJpgRes.detectedType === "jpeg" &&
        validJpgRes.safeFilename === "student_photo_2026.jpg",
      "6.2 validateSecureFile accepts genuine JPEG and generates safe filename",
    );

    const validPngRes = await validateSecureFile(
      makeFakeFile("avatar.png", "image/png", pngBytes),
      "IMAGE_STRICT",
    );
    assert(
      validPngRes.valid && validPngRes.detectedType === "png",
      "6.3 validateSecureFile accepts genuine PNG",
    );

    const validPdfRes = await validateSecureFile(
      makeFakeFile("form-b.pdf", "application/pdf", pdfBytes),
      "PDF_STRICT",
    );
    assert(
      validPdfRes.valid && validPdfRes.detectedType === "pdf",
      "6.4 validateSecureFile accepts genuine PDF",
    );

    // Disguised HTML script renamed to .jpg
    const disguisedScriptRes = await validateSecureFile(
      makeFakeFile("innocent.jpg", "image/jpeg", htmlBytes),
      "IMAGE_STRICT",
    );
    assert(
      !disguisedScriptRes.valid,
      "6.5 validateSecureFile blocks disguised HTML/script renamed to .jpg via magic bytes",
    );

    // Real PNG disguised as .jpg
    const mismatchSigRes = await validateSecureFile(
      makeFakeFile("fake.jpg", "image/jpeg", pngBytes),
      "IMAGE_STRICT",
    );
    assert(
      !mismatchSigRes.valid,
      "6.6 validateSecureFile blocks PNG bytes disguised with .jpg extension",
    );

    // Double-extension attack
    const doubleExtRes = await validateSecureFile(
      makeFakeFile("shell.php.jpg", "image/jpeg", jpegBytes),
      "IMAGE_STRICT",
    );
    assert(
      !doubleExtRes.valid,
      "6.7 validateSecureFile blocks double-extension attack (.php.jpg)",
    );

    // SVG blocked
    const svgRes = await validateSecureFile(
      makeFakeFile("icon.svg", "image/svg+xml", htmlBytes),
      "IMAGE_STRICT",
    );
    assert(!svgRes.valid, "6.8 validateSecureFile blocks .svg files");

    // Path traversal blocked
    const traversalRes = await validateSecureFile(
      makeFakeFile("../../evil.pdf", "application/pdf", pdfBytes),
      "PDF_STRICT",
    );
    assert(
      !traversalRes.valid,
      "6.9 validateSecureFile blocks path traversal filenames (../)",
    );

    // Empty 0-byte file blocked
    const emptyRes = await validateSecureFile(
      makeFakeFile("empty.pdf", "application/pdf", new Uint8Array([])),
      "PDF_STRICT",
    );
    assert(!emptyRes.valid, "6.10 validateSecureFile blocks 0-byte empty files");

    // Oversized image (> 2 MB) blocked
    const oversizeRes = await validateSecureFile(
      makeFakeFile("huge.jpg", "image/jpeg", jpegBytes, 3 * 1024 * 1024),
      "IMAGE_STRICT",
    );
    assert(
      !oversizeRes.valid,
      "6.11 validateSecureFile blocks files exceeding preset size limit (3 MB > 2 MB)",
    );

    assert(
      generateSafeFilename("My Document (Final)!!#.PDF") ===
        "my_document_final.pdf",
      "6.12 generateSafeFilename normalizes messy filenames cleanly",
    );

    console.log("\n=========================================================");
    console.log(`  SECURITY TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("=========================================================");

    if (failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    await vite.close();
  }
}

runSecurityTests().catch((err) => {
  console.error("Security test execution failed:", err);
  process.exit(1);
});
