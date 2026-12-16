import { validateAndSanitizeField } from "@/utils/security";
import type { CreateStaffPayload } from "@/services/admin";

export interface StaffFormValues {
  fullName: string;
  cnic: string;
  contactNumber: string;
  designation: string;
  basicSalary: string;
  hireDate: string;
  qualification: string;
  address: string;
  createAccount: boolean;
  email: string;
  password: string;
}

export function validateStaffForm(
  values: StaffFormValues,
  isEdit: boolean,
): { payload?: CreateStaffPayload; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  const name = validateAndSanitizeField(values.fullName, {
    preset: "personName",
    required: true,
    minLength: 2,
    maxLength: 150,
    label: "Full Name",
  });
  if (!name.valid) errors.fullName = name.error ?? "Invalid name.";

  const cnic = validateAndSanitizeField(values.cnic, {
    preset: "cnic",
    required: true,
    label: "CNIC",
  });
  if (!cnic.valid) errors.cnic = cnic.error ?? "Invalid CNIC.";

  const phone = validateAndSanitizeField(values.contactNumber, {
    preset: "pkPhone",
    required: true,
    label: "Contact Number",
  });
  if (!phone.valid) errors.contactNumber = phone.error ?? "Invalid phone.";

  const desig = validateAndSanitizeField(values.designation, {
    preset: "alphabeticText",
    required: true,
    minLength: 1,
    maxLength: 100,
    label: "Designation",
  });
  if (!desig.valid) errors.designation = desig.error ?? "Invalid designation.";

  let basicSalary = 0;
  if (values.basicSalary.trim() !== "") {
    const sal = validateAndSanitizeField(values.basicSalary, {
      preset: "decimal",
      min: 0,
      max: 99999999.99,
      label: "Basic Salary",
    });
    if (!sal.valid) errors.basicSalary = sal.error ?? "Invalid salary.";
    else basicSalary = Number(sal.sanitized);
  }

  if (!values.hireDate) errors.hireDate = "Hire date is required.";

  let qualification: string | null = null;
  if (values.qualification.trim() !== "") {
    const q = validateAndSanitizeField(values.qualification, {
      preset: "alphabeticText",
      maxLength: 200,
      label: "Qualification",
    });
    if (!q.valid) errors.qualification = q.error ?? "Invalid qualification.";
    else qualification = String(q.sanitized);
  }

  let address: string | null = null;
  if (values.address.trim() !== "") {
    const a = validateAndSanitizeField(values.address, {
      preset: "multilineText",
      maxLength: 500,
      label: "Address",
    });
    if (!a.valid) errors.address = a.error ?? "Invalid address.";
    else address = String(a.sanitized);
  }

  let email: string | undefined;
  let password: string | undefined;
  if (!isEdit && values.createAccount) {
    const em = validateAndSanitizeField(values.email, {
      preset: "email",
      required: true,
      label: "Login Email",
    });
    if (!em.valid) errors.email = em.error ?? "Invalid email.";
    else email = String(em.sanitized).toLowerCase();

    const pw = validateAndSanitizeField(values.password, {
      preset: "password",
      required: true,
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/,
      patternMessage:
        "Login Password must be at least 8 characters with uppercase, lowercase, and a number.",
      label: "Login Password",
    });
    if (!pw.valid) errors.password = pw.error ?? "Invalid password.";
    else password = String(pw.sanitized);
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    errors,
    payload: {
      fullName: String(name.sanitized),
      cnic: String(cnic.sanitized),
      contactNumber: String(phone.sanitized),
      designation: String(desig.sanitized),
      basicSalary,
      hireDate: values.hireDate,
      qualification,
      address,
      createAccount: isEdit ? undefined : values.createAccount,
      email,
      password,
    },
  };
}
