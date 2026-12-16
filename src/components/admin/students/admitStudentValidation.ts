import { validateAndSanitizeField } from "@/utils/security";
import {
  getLocalIsoDate,
  type CreateStudentPayload,
  type Darja,
} from "@/services/admin";

export interface AdmitFormValues {
  admissionNo: string;
  fullName: string;
  dateOfBirth: string;
  admissionDate: string;
  departmentId: string;
  darjaId: string;
  monthlyFee: string;
  cnicFormB: string;
  contactNumber: string;
  emergencyContact: string;
  currentAddress: string;
  permanentAddress: string;
  guardianCnic: string;
  guardianName: string;
  relationship: string;
  guardianContact: string;
  guardianOccupation: string;
  guardianAddress: string;
  createAccount: boolean;
  email: string;
  password: string;
}

export function createInitialAdmitValues(defaultDepartmentId: string): AdmitFormValues {
  return {
    admissionNo: "",
    fullName: "",
    dateOfBirth: "",
    admissionDate: getLocalIsoDate(),
    departmentId: defaultDepartmentId,
    darjaId: "",
    monthlyFee: "0",
    cnicFormB: "",
    contactNumber: "",
    emergencyContact: "",
    currentAddress: "",
    permanentAddress: "",
    guardianCnic: "",
    guardianName: "",
    relationship: "Father",
    guardianContact: "",
    guardianOccupation: "",
    guardianAddress: "",
    createAccount: true,
    email: "",
    password: "",
  };
}

export function validateAdmitForm(
  values: AdmitFormValues,
  darjas: Darja[],
): {
  payload?: CreateStudentPayload;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const adm = validateAndSanitizeField(values.admissionNo, {
    preset: "username", required: true, minLength: 3, maxLength: 30, label: "Admission No",
  });
  if (!adm.valid) errors.admissionNo = adm.error ?? "Invalid admission number.";

  const name = validateAndSanitizeField(values.fullName, {
    preset: "personName", required: true, minLength: 2, maxLength: 150, label: "Full Name",
  });
  if (!name.valid) errors.fullName = name.error ?? "Invalid name.";

  if (!values.dateOfBirth) errors.dateOfBirth = "Date of birth is required.";
  if (!values.admissionDate) errors.admissionDate = "Admission date is required.";
  if (values.dateOfBirth && values.admissionDate && values.admissionDate < values.dateOfBirth) {
    errors.admissionDate = "Admission date cannot be before date of birth.";
  }
  const deptId = Number(values.departmentId);
  if (!values.departmentId || !Number.isInteger(deptId) || deptId < 1) {
    errors.departmentId = "Department is required.";
  }

  const darjaId = Number(values.darjaId);
  if (!values.darjaId || !Number.isInteger(darjaId) || darjaId < 1) {
    errors.darjaId = "Darja is required.";
  } else if (Number.isInteger(deptId) && deptId > 0) {
    const matched = darjas.find((d) => d.id === darjaId);
    if (!matched || matched.departmentId !== deptId) {
      errors.darjaId = "Selected Darja does not belong to the chosen Department.";
    }
  }

  let monthlyFee = 0;
  if (values.monthlyFee.trim() !== "") {
    const f = validateAndSanitizeField(values.monthlyFee, {
      preset: "decimal", min: 0, max: 99999999.99, label: "Monthly Fee",
    });
    if (!f.valid) errors.monthlyFee = f.error ?? "Invalid fee.";
    else monthlyFee = Number(f.sanitized);
  }

  const optionalField = (
    key: keyof AdmitFormValues,
    preset: "cnic" | "pkPhone" | "plainText" | "multilineText",
    label: string,
    maxLength?: number,
  ): string | null => {
    const raw = String(values[key]).trim();
    if (!raw) return null;
    const res = validateAndSanitizeField(raw, { preset, maxLength, label });
    if (!res.valid) {
      errors[key] = res.error ?? `Invalid ${label.toLowerCase()}.`;
      return null;
    }
    return String(res.sanitized);
  };

  const cnicFormB = optionalField("cnicFormB", "cnic", "CNIC / Form-B");
  const contactNumber = optionalField("contactNumber", "pkPhone", "Student Contact");
  const emergencyContact = optionalField("emergencyContact", "pkPhone", "Emergency Contact");
  const permanentAddress = optionalField("permanentAddress", "multilineText", "Permanent Address", 500);

  const curAddr = validateAndSanitizeField(values.currentAddress, {
    preset: "multilineText", required: true, minLength: 1, maxLength: 500, label: "Current Address",
  });
  if (!curAddr.valid) errors.currentAddress = curAddr.error ?? "Current address is required.";

  const gCnic = validateAndSanitizeField(values.guardianCnic, {
    preset: "cnic", required: true, label: "Guardian CNIC",
  });
  if (!gCnic.valid) errors.guardianCnic = gCnic.error ?? "Invalid guardian CNIC.";

  const gName = validateAndSanitizeField(values.guardianName, {
    preset: "personName", required: true, minLength: 2, maxLength: 150, label: "Guardian Name",
  });
  if (!gName.valid) errors.guardianName = gName.error ?? "Invalid guardian name.";

  const gRel = validateAndSanitizeField(values.relationship, {
    preset: "plainText", required: true, minLength: 1, maxLength: 50, label: "Relationship",
  });
  if (!gRel.valid) errors.relationship = gRel.error ?? "Relationship is required.";

  const gPhone = validateAndSanitizeField(values.guardianContact, {
    preset: "pkPhone", required: true, label: "Guardian Contact",
  });
  if (!gPhone.valid) errors.guardianContact = gPhone.error ?? "Invalid guardian contact.";

  const gOcc = optionalField("guardianOccupation", "plainText", "Occupation", 100);
  const gAddr = optionalField("guardianAddress", "multilineText", "Guardian Address", 500);

  let email: string | undefined;
  let password: string | undefined;
  if (values.createAccount) {
    const em = validateAndSanitizeField(values.email, {
      preset: "email", required: true, label: "Login Email",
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
      student: {
        admissionNo: String(adm.sanitized),
        fullName: String(name.sanitized),
        dateOfBirth: values.dateOfBirth,
        admissionDate: values.admissionDate,
        departmentId: deptId,
        monthlyFee,
        cnicFormB,
        contactNumber,
        emergencyContact,
        currentAddress: String(curAddr.sanitized),
        permanentAddress,
      },
      guardian: {
        guardianCnic: String(gCnic.sanitized),
        fullName: String(gName.sanitized),
        relationship: String(gRel.sanitized),
        contactNumber: String(gPhone.sanitized),
        occupation: gOcc,
        address: gAddr,
      },
      darjaId,
      createAccount: values.createAccount,
      email,
      password,
    },
  };
}
