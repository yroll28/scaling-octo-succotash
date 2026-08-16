# BarangayInfra Privacy Notice — Prototype

**Version:** 2026-08-16

BarangayInfra is designed around the Philippine Data Privacy Act principles of **transparency, legitimate purpose, proportionality, fairness, data minimization, accuracy, accountability, and appropriate safeguards**. This prototype is not a legal determination of compliance; a real deployment should be reviewed by the responsible organization and privacy professional.

## Information collected
- Name and email for citizen account access.
- Registered barangay to route community services and updates.
- Infrastructure report details and up to five report photos.
- Notification preferences.
- Administrator/project information needed to operate the platform.

## Access boundaries
- Citizens can access their own account, reports, and messages.
- Barangay administrators can access records belonging to their assigned barangay.
- Platform administrators can access cross-platform records only for administration, security, and support.
- Citizen report details and photos are private by default and are not automatically published publicly.

## Citizen controls
Citizens can:
- Review the privacy notice.
- Control optional report-reply and barangay-update notifications.
- Download an electronic copy of their account/report data.
- Delete their citizen account. Submitted infrastructure reports are anonymized rather than erased when necessary to preserve the community infrastructure record.

## Retention
The prototype uses browser storage. A production system must establish a documented retention schedule and deletion process for accounts, reports, photos, audit logs, backups, and other personal data.

## Production security requirements
The demo must not be treated as a production security architecture. A real deployment should use:
- HTTPS/TLS
- Server-side authentication and authorization
- Modern password hashing (e.g. Argon2id or an equivalent approved approach)
- MFA for privileged administrators
- Least-privilege access controls
- Encrypted backups and appropriate key management
- Server-side audit logging
- Secure file/object storage for uploaded photos
- Privacy impact/risk assessment
- Incident and breach-response procedures
- Clear controller/processor roles and privacy contact details

### Reference
Philippine privacy principles are based on Republic Act No. 10173 and its implementing rules and regulations. See the National Privacy Commission: https://privacy.gov.ph/data-privacy-act/

## Notification and report deletion controls
Citizens can delete/hide notification items from their personal feed without deleting the original barangay announcement or another user's information. Citizens can delete their own submitted reports in this prototype. Barangay administrators can delete reports belonging to their own barangay and can delete administrator replies from report conversations. Deletion actions are recorded in the local prototype audit log where applicable.

## Partner service directory
The Partner Services directory is scoped to the citizen's registered barangay. It may contain business contact details supplied by the barangay administrator. Those details should be verified and kept current. BarangayInfra should not imply professional accreditation or endorsement unless the relevant credentials have actually been verified in a production deployment.
