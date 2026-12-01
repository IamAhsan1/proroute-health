# CuraLink — Phase 6 Technical Specification & Verification Report

**Document Version:** 1.0.0  
**Phase:** Phase 6 — Private Medical Document Management with Amazon S3 (plus Super-Admin Governance & Security Hardening)  
**Target Audience:** Software Architects, Engineering Leads, Security Reviewers  
**Status:** Completed & 100% Verified (Implemented Ahead of Phase 5 Payments)

---

## 1. Executive Summary

Phase 6 delivers a zero-trust, private medical document management subsystem for CuraLink, along with Super-Admin governance workflows and adversarial security verification. Clinical records, lab reports, prescriptions, doctor PMDC licensure PDFs, and profile avatars are isolated from public internet access using an S3-compatible object storage abstraction and time-limited presigned URLs.

Phase 6 delivers:
1. **Direct-to-Cloud Upload Pipeline (`DOC-01`):** Client requests short-lived (900s) presigned `PUT` upload URLs from `/api/v1/documents/presign-upload`. File bytes stream directly from the browser to encrypted storage (`AES256`), keeping large binary payloads off the Express API server.
2. **Pluggable Storage Abstraction (`IStorageService`):** Clean vendor-neutral interface with `S3StorageService` (AWS SDK v3) and `MockStorageService` (deterministic in-memory mock for local development and automated testing), resolved via `StorageServiceFactory`.
3. **Strict IDOR / BOLA Authorization Gates (`DOC-02`, `DOC-04`):** Pre-upload and pre-download authorization checks verify appointment participation (patient, assigned doctor, or admin) and S3 key prefix ownership (`appointments/`, `credentials/`, `avatars/`, `documents/`). Unauthorized requests receive `403 Forbidden`.
4. **PostgreSQL Metadata Persistence (`DOC-03`):** Confirmed uploads persist file metadata (`title`, `fileName`, `fileSize`, `mimeType`, `s3Key`, `category`, `appointmentId`, `patientId`, `uploadedById`) in `MedicalDocument`. Soft-deletion (`isArchived: true`) simultaneously purges the underlying storage object.
5. **Zero Public Bucket Access (`DOC-05`):** Buckets remain strictly private; downloads require server-authorized 15-minute presigned `GET` URLs.
6. **Frontend Clinical Vault & Portals:** `AppointmentDocumentVault` embedded in `AppointmentDetailModal`, official PMDC PDF dropzone in `DoctorCredentialsForm`, secure Admin PDF viewer in `VerificationQueueTable`, and `AvatarUpload` integrated into Patient & Doctor profiles (plus automatic Google OAuth avatar capture).
7. **Post-Phase 6 Governance & Platform Extensions:** `SUPER_ADMIN` role, `AdminInvitation` workflow (`/api/v1/admin/invitations`), admin staff management (`/api/v1/admin/staff`), admin doctor suspension/reactivation (`/api/v1/admin/doctors`), adversarial red-team penetration test suite (`adversarial-penetration.test.ts`), and full CuraLink rebranding with public trust pages.

---

## 2. Architecture & Domain Slices

```text
server/src/modules/documents/
├── __tests__/
│   ├── document.idor.test.ts          # IDOR/BOLA download & archive authorization tests (12 tests)
│   ├── document.upload.test.ts        # Presign, confirm, avatar delete & role tests (12 tests)
│   └── storage.service.test.ts        # Storage factory & Zod category schema tests (9 tests)
├── services/
│   ├── mock-storage.service.ts        # Deterministic in-memory storage mock
│   └── s3-storage.service.ts          # AWS SDK v3 S3 presigner & AES256 encryption
├── document.controller.ts             # Express controllers
├── document.repository.ts             # Prisma metadata & avatar data access
├── document.routes.ts                 # Mounted at /api/v1/documents
├── document.service.ts                # IDOR gates, S3 key isolation, presigned URL generation
├── document.types.ts                  # Zod schemas & per-category MIME/size policies
├── storage.service.ts                 # StorageServiceFactory & singleton export
└── storage.types.ts                   # IStorageService interface

server/src/modules/admin/
├── invitations/                       # SUPER_ADMIN invitations CRUD + token verify/accept
│   └── __tests__/admin-invitation.test.ts
└── staff/                             # SUPER_ADMIN staff listing, suspension, removal
```

### Category Policy Matrix

| Category | Max Size | Allowed MIME Types | S3 Key Prefix | Access Scope |
|---|---|---|---|---|
| `LAB_REPORT`, `PRESCRIPTION`, `IMAGING_XRAY`, `OTHER` | 10 MB | `application/pdf`, `image/jpeg`, `image/png`, `image/webp` | `appointments/{appointmentId}/` or `documents/{userId}/` | Appointment patient, assigned doctor, or Admin |
| `DOCTOR_CREDENTIAL` | 5 MB | `application/pdf` | `credentials/{userId}/` | Submitting doctor or Admin / Super Admin |
| `AVATAR` | 2 MB | `image/jpeg`, `image/png`, `image/webp` | `avatars/{userId}/` | Owner upload/delete; public signed/direct read |

---

## 3. Database Schema & Migration Record

1. **`20261124150000_add_medical_documents_model`**:
   - Added `DocumentCategory` enum (`LAB_REPORT`, `PRESCRIPTION`, `IMAGING_XRAY`, `DOCTOR_CREDENTIAL`, `AVATAR`, `OTHER`).
   - Added `MedicalDocument` model with UUID PK, unique `s3Key`, relations to `Appointment` and `User`, and indexes on `appointmentId`, `uploadedById`, and `category`.
   - Added `User.avatarUrl`.
2. **`20261125130000_add_admin_invitations`**:
   - Added `SUPER_ADMIN` to `Role` enum.
   - Added `InvitationStatus` enum (`PENDING`, `ACCEPTED`, `REVOKED`, `EXPIRED`) and `AdminInvitation` table with unique `token` and `invitedById` relation.
3. **`20261125140000_tighten_schema_and_patient_documents`**:
   - Tightened relational referential integrity (`onDelete: Restrict` on clinical records, `SetNull` on appointment link) and added `MedicalDocument.patientId` relation & index for patient-scoped records.

---

## 4. REST API Endpoints

### Document Management (`/api/v1/documents`)

| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `POST` | `/api/v1/documents/presign-upload` | Authenticated | Validate category/MIME/size & ownership; return 900s presigned `PUT` URL |
| `POST` | `/api/v1/documents/confirm` | Authenticated | Verify `s3Key` namespace prefix and persist `MedicalDocument` metadata |
| `GET` | `/api/v1/documents/:id/download-url` | Participant / Admin | Issue 900s presigned `GET` URL after strict IDOR authorization |
| `GET` | `/api/v1/documents/appointment/:appointmentId` | Participant / Admin | List active documents attached to an appointment |
| `GET` | `/api/v1/documents/credential/:professionalId` | Owner Doctor / Admin | Issue presigned `GET` URL for a doctor's PMDC credential PDF |
| `GET` | `/api/v1/documents/avatar/:userId` | Public | Resolve profile avatar URL (direct external OAuth URL or signed storage URL) |
| `DELETE` | `/api/v1/documents/avatar` | Authenticated | Delete caller's avatar from storage and clear `User.avatarUrl` |
| `DELETE` | `/api/v1/documents/:id` | Owner / Admin | Soft-archive metadata and delete underlying S3 object |

### Admin Governance (`/api/v1/admin/*`)

| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/admin/login` | Public (Admin accounts only) | Dedicated administrative login gateway rejecting `PATIENT`/`DOCTOR` with `403` |
| `POST` | `/api/v1/admin/invitations` | `SUPER_ADMIN` | Invite a new admin staff member via emailed token |
| `GET` | `/api/v1/admin/invitations` | `SUPER_ADMIN` | List administrative invitations |
| `DELETE` | `/api/v1/admin/invitations/:id` | `SUPER_ADMIN` | Revoke a pending invitation |
| `GET` | `/api/v1/admin/invitations/verify/:token` | Public | Verify invitation token validity |
| `POST` | `/api/v1/admin/invitations/accept` | Public (Rate Limited) | Activate invited admin account and set session cookies |
| `GET` | `/api/v1/admin/staff` | `SUPER_ADMIN` | List administrative staff accounts |
| `PATCH` | `/api/v1/admin/staff/:id/status` | `SUPER_ADMIN` | Suspend or reactivate an admin account |
| `DELETE` | `/api/v1/admin/staff/:id` | `SUPER_ADMIN` | Remove an admin staff account |
| `GET` | `/api/v1/admin/doctors` | `ADMIN`, `SUPER_ADMIN` | List all doctors with verification and account status |
| `PATCH` | `/api/v1/admin/doctors/:id/suspend` | `ADMIN`, `SUPER_ADMIN` | Suspend a doctor's account |
| `PATCH` | `/api/v1/admin/doctors/:id/reactivate` | `ADMIN`, `SUPER_ADMIN` | Reactivate a suspended doctor's account |

---

## 5. Quality Gates & Test Verification

| Gate | Command / Suite | Result | Status |
|---|---|---|---|
| **Backend TypeScript Build** | `npm run --workspace=server build` | 0 errors | **PASS** |
| **Frontend Production Build** | `npm run build:client` (`tsc && vite build`) | 0 errors | **PASS** |
| **Storage Service & Schemas** | `storage.service.test.ts` | 9/9 passed | **PASS** |
| **Document Upload Pipeline** | `document.upload.test.ts` | 12/12 passed | **PASS** |
| **Document IDOR Defenses** | `document.idor.test.ts` | 12/12 passed | **PASS** |
| **Admin Invitations Governance** | `admin-invitation.test.ts` | 9/9 passed | **PASS** |
| **Adversarial Red-Team Suite** | `adversarial-penetration.test.ts` | All vectors blocked | **PASS** |
| **Full Server Test Suite** | `npm run test:server` | **32 suites / 232 tests passed** | **PASS** |
| **Full Client Test Suite** | `npm run test:client` | **12 suites / 49 tests passed** | **PASS** |
| **Total Monorepo Suite** | Server + Client combined | **44 suites / 281 tests passed (100% green)** | **PASS** |

---

## 6. Conclusion

Phase 6 establishes zero-trust clinical document storage for CuraLink with direct browser-to-S3 streaming, strict IDOR isolation, PMDC PDF credential verification, avatar management, and Super-Admin operational governance. Next milestone: **Phase 5 — Payment Strategy, Webhooks & Idempotency**.
