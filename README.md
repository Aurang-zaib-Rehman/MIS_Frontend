# Madrassa Management Information System (MIS) - Frontend

Web application client for **Madrasa Uloom-e-Islamia**, providing a public institutional website and role-based internal portals for **Administrators**, **Teachers**, and **Students**. Built to replace paper registers with a centralized, audit-ready system covering academics, admissions, attendance, examinations, fee collection, payroll, donations, expenses, and competitions.

---

## Tech Stack

- **Framework:** React 19 + TypeScript 5.8 + Vite 8
- **Routing:** React Router 8 (role-based route guards + route-level `React.lazy` code splitting)
- **Styling:** Tailwind CSS v4 (light/dark themes and print-ready A4 layouts)
- **Calendar:** FullCalendar 7 (`@fullcalendar/react` + `temporal-polyfill`)
- **Animations & i18n:** Framer Motion, i18next / react-i18next
- **Security & HTTP Layer:** Centralized `apiClient`, Content Security Policy (CSP), and reusable input/file sanitization primitives

---

## Role-Based Portals & Modules

### Public Website
- Home, About, Courses, Faculty/Teachers, Admission Process Timeline & Eligibility, Fundraising Information, and Contact page.

### Admin Portal (`/dashboard`, `/admin/*`)
- **Live Admin Dashboard (`/dashboard`):** Monthly selector with live student/staff counts, today's attendance percentages, fund balance, monthly fee billing vs. collection, overdue alerts, payroll status, active fundraising progress, competitions summary, announcements, and upcoming calendar events.
- **Academic Setup:** Academic Sessions (`/admin/sessions`), Departments, Darjas & Subjects (`/admin/academics`), Rooms (`/admin/rooms`), Announcements (`/admin/announcements`), and Live Academic Calendar (`/calendar`).
- **People & Admissions:** Staff & Teachers management (`/admin/staff`) and Student Admissions, Guardians, Enrollments, Transfers, Exit (`Kharij`) Records, and Portal Account Access (`/admin/students`).
- **Timetable & Attendance:** Teacher-Subject Assignments, Clash-Free Weekly Timetable, and Dated Class Sessions (`/admin/timetable`), plus Staff Daily Attendance, Monthly Summaries, and Student Class Attendance (`/admin/attendance`).
- **Examinations & Promotions:** Exam scheduling, paper setup, Marks Verification, Send-Back, Publishing, and Audited Post-Publication Mark Corrections (`/admin/exams`), Annual Promotions / Retain / Graduation (`/admin/promotions`), and Printable Attendance & Exam Result Cards (`/admin/reports`).
- **Finance, Fees, Payroll & Competitions:**
  - **Fees & Vouchers (`/admin/fees`):** Darja/Department fee structures, monthly voucher generation, discounts, cancellations, partial/full payments, isolated printable A4 vouchers/receipts, and printable Dues/Defaulters/Collection reports.
  - **Staff Payroll (`/admin/payroll`):** Monthly payroll generation (with optional absence deductions), bonus/deduction adjustments, salary disbursements, printable A4 individual salary slips, and printable + CSV monthly payroll reports.
  - **Finance & Donations (`/admin/finance`):** Donors, fundraising campaigns, donation recording with printable receipts, expense categories, funding-source-validated expenses, 12-month cashflow, and printable + CSV Donations and Expenses reports.
  - **Competitions (`/admin/competitions`):** Criteria setup, judging panel assignment, student registration/withdrawal, lifecycle transitions, and result publishing.

### Teacher Portal (`/teacher/*`)
- Teacher Dashboard, Assigned Subjects & Class Rosters, Weekly Timetable, Class Attendance Marking, Exam Marks Entry & Submission, Competition Judging, Personal Attendance & Salary Slips, Profile, and Notices.

### Student Portal (`/student/*`)
- Student Dashboard, Profile, Enrolled Subjects, Timetable, Attendance History, Published Exam Results, Fee Vouchers & Payment Receipts, Competitions, and Announcements.

---

## Architecture & Security Highlights

- **Centralized API Client (`src/services/apiClient.ts`):**
  - Attaches JWT Bearer tokens from `localStorage` ("Keep me logged in") or `sessionStorage`.
  - Automatically sanitizes outgoing JSON payloads (while preserving password fields untouched).
  - Applies `AbortController` request timeouts, normalizes network/offline/HTTP errors into `ApiError`, preserves valid sessions on `403` mandatory password changes, and dispatches `madrassa:auth-expired` on `401` to sign users out cleanly.
- **Crash Resilience & Reusable Hooks:**
  - Global `AppErrorBoundary` wraps the app root so unexpected runtime errors render a clean recovery card instead of a blank screen.
  - `ApiErrorAlert` and `useAsyncQuery` standardize error display, validation detail lists, retry actions, and abort-safe async data loading.
- **Route-Level Code Splitting:**
  - All portal pages and calendar views load on demand via `React.lazy` and `<Suspense fallback={<PageLoader />}>`, keeping the initial JavaScript bundle fast.
- **Input & File Upload Defense (`src/components/security/`, `src/utils/security/`):**
  - Drop-in `<SecureInput />`, `<SecureTextArea />`, and `<SecureFileUpload />` components guard against XSS, injection patterns, prototype pollution, double-extension filenames, and spoofed file magic bytes.
  - Strict Content Security Policy (CSP) configured in `index.html`.
- **A4 Printing & CSV Exports:**
  - `PrintableReportLayout` and `@media print` rules in `src/index.css` produce clean A4 reports and isolated modal slips (Result Cards, Fee Vouchers, Salary Slips, Donation Receipts) alongside authenticated CSV exports.

---

## Project Structure

```text
Frontend/
├── index.html                  # App shell and Content Security Policy (CSP)
├── .env.example                # Environment variable template
└── src/
    ├── App.tsx                 # Route definitions with RBAC guards and lazy loading
    ├── main.tsx                # App bootstrap with Theme, Language, Auth, and ErrorBoundary
    ├── config/                 # RBAC role-permission and route-access maps
    ├── context/                # AuthContext, SidebarContext, ThemeContext, LanguageContext
    ├── hooks/                  # useAsyncQuery, useDebouncedValue, useModal
    ├── layout/                 # AppLayout, AppSidebar, AppHeader, PublicLayout
    ├── components/
    │   ├── admin/              # Reusable admin primitives (common/) and domain tabs/modals
    │   ├── auth/               # ProtectedRoute, SignInForm
    │   ├── calendar/           # FullCalendar wrapper and toolbar/modals
    │   ├── common/             # AppErrorBoundary, PageLoader, ComponentCard, PageBreadCrumb, PageMeta
    │   ├── public/             # Public website sections and cards
    │   ├── security/           # SecureInput, SecureTextArea, SecureFileUpload
    │   ├── student/            # Student portal components
    │   ├── teacher/            # Teacher portal components
    │   └── ui/                 # Base UI primitives (Alert, Badge, Button, Dropdown, Modal, Table)
    ├── pages/                  # Route-level page components (Admin, Teacher, Student, Auth, Public)
    ├── services/               # apiClient, authService, and modular services/admin/* clients
    ├── types/                  # Shared TypeScript domain and auth interfaces
    └── utils/                  # Security guards (inputGuard, fileGuard) and class helpers
```

---

## Environment Setup & Local Development

### Prerequisites
- **Node.js 18+** and **npm**
- Running **MIS_Backend** API server (default: `http://localhost:5000`)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in `Frontend/`:

```env
VITE_API_BASE_URL=http://localhost:5000
```

> Never commit `.env` to Git. Only `.env.example` is tracked.

### 2. Install Dependencies & Run

```bash
npm install
npm run dev
```

The Vite development server starts at `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite local development server with HMR |
| `npm run build` | Run TypeScript type check (`tsc -b`) and build production bundle (`vite build`) |
| `npm run lint` | Run ESLint across the project |
| `npm run preview` | Preview the built production bundle locally |
