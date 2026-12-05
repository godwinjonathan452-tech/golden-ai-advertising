# Customer Support and Incident Response

**Status:** proposed procedures only. **Nothing in this document is implemented.**
**Scope:** the future Phase 1 video pilot for GOLDEN AI ADVERTISING STUDIO.
**Owner:** Godwin Jonathan, founder and final authority.

This document defines how customer support and security incidents should be handled before real customers upload videos. It is not evidence that a support desk, monitoring system, incident-response team, backup system or customer-notification process exists.

**Rule:** no public pilot may accept real customer media until the release gates in `SECURITY.md` §24 and `PHASE_1_TECHNICAL_CONTRACT.md` §14 pass, and the founder approves the support and incident plan.

---

## 1. Current capability

| Capability | Current state |
|---|---|
| Support inbox or ticketing | **Not built** |
| In-app help centre | **Not built** |
| Status page | **Not built** |
| Monitoring and alerting | **Not built** |
| On-call rotation | **None** |
| Incident commander | **Founder, by default; not formally assigned** |
| Customer notification system | **Not built** |
| Backup and restore | **Designed only; not implemented** |
| Deletion receipts | **Designed only; not implemented** |
| Security logging | **Not built** |
| Refunds or service credits | **Not active; payment is not active** |

The existing application is local-first. It has no account system, server upload, payment, support workflow or incident tooling.

---

## 2. Support principles

1. **Tell the truth.** Do not claim a fix, refund, deletion or restoration that has not happened.
2. **Protect the customer first.** Contain exposure before writing a long explanation.
3. **One owner per incident.** The founder is the default incident commander until a named person is appointed.
4. **Do not ask for passwords, API keys or full identity documents by email.**
5. **Keep customer media out of support tickets.** Use workspace, project, asset, render and job IDs.
6. **Record what happened.** Every complaint and incident gets an ID, timeline and outcome.
7. **Do not promise a service level that is not approved.** Targets below are proposed, not commitments.
8. **No public disclosure of personal data, exploit details or another customer's media.**

---

## 3. Support channels and triage

### 3.1 Proposed channels

- A monitored support email address owned by the founder.
- An in-app help link with status and contact information.
- A status page or status message for outages, once a host exists.
- A private security-reporting route that is not a public issue tracker.

### 3.2 Proposed severity levels

| Level | Example | Proposed first response | Proposed update cadence |
|---|---|---|---|
| **S0 — Critical** | Confirmed data exposure, account takeover, destructive data loss, full outage | Immediate founder escalation; target within 1 hour | Every 2 hours until contained |
| **S1 — High** | Many customers cannot upload, render or download; suspected unauthorised access | Target within 4 business hours | Daily until resolved |
| **S2 — Normal** | One customer's render fails repeatedly; a single download link expires | Target within 1 business day | At meaningful progress |
| **S3 — Low** | Copy question, feature request, documentation issue | Target within 3 business days | When resolved |

These are proposed targets. They are not an SLA and must not be published until the founder approves staffing, hours and escalation.

### 3.3 Minimum ticket record

- Ticket ID and timestamps.
- Workspace ID, project ID and job/render/asset ID where relevant.
- Symptom and customer impact.
- Severity and owner.
- Actions taken.
- Customer-visible updates.
- Resolution and prevention action.
- Whether personal data was involved.

Do not store the customer's video, password, token or full payment data in the ticket.

---

## 4. Customer complaints

### Proposed procedure

1. Acknowledge the complaint and record it under a ticket ID.
2. Classify it as product quality, billing, privacy, access, content, or conduct.
3. Reproduce only with synthetic or customer-authorised sample data.
4. Explain the known facts and the next step; do not speculate.
5. If the complaint is about a misleading advertisement, pause the asset or project until reviewed.
6. If it is about rights, likeness, voice or a testimonial, preserve the consent record and follow the takedown path.
7. Escalate threats, extortion, legal notices or public-disclosure threats to the founder immediately.
8. Record the remedy, including "no remedy approved yet" where payment or credits are inactive.
9. Close only when the customer has the outcome or a clear explanation.

### Constraints

- No refund, credit or compensation process is active.
- No legal admission should be made by a support agent.
- A complaint that alleges a data breach becomes a security incident, not a normal ticket.

---

## 5. Failed video processing

### Proposed procedure

1. Read the job state and error code; do not guess.
2. Confirm whether the source is valid and the approved EDL checksum matches.
3. Distinguish a permanent media error from a transient worker or queue error.
4. Retry within the three-attempt policy only when the error is retryable.
5. Delete or quarantine partial outputs; never offer a partial file as a final download.
6. Tell the customer what failed, whether the source is safe, and what happens next.
7. If the failure is reproducible, attach the job ID and technical evidence to a quality ticket.
8. If the same failure affects multiple workspaces, open an incident.

### Customer message rules

- Do not blame the customer's device without evidence.
- Do not say "your video is corrupted" unless `ffprobe` confirms it.
- Do not expose worker paths, stack traces or internal hostnames.
- Do not promise a completion time that has not been measured.

---

## 6. Failed uploads and downloads

### Failed upload

Proposed checks:

- Presigned URL has not expired.
- Declared size is within the approved limit.
- Network interruption versus server rejection.
- MIME type and magic bytes are allowed.
- SHA-256 matches the declared checksum.
- Workspace quota is not exhausted.

Response:

- Give the stable error code and a safe next action: retry, re-export the file, reduce size, or contact support.
- Do not ask the customer to disable security software or share credentials.
- Delete rejected staging objects after the approved cleanup window; abandoned incomplete uploads use the A-033 7-day rule.

### Failed download

Proposed checks:

- The signed URL has expired.
- The export is not ready, deleted or superseded.
- The customer is not the owner/editor.
- The object is missing or storage is unavailable.

Response:

- Issue a fresh short-lived URL only after authorisation.
- Do not send a signed URL in a support ticket or public message.
- If the object is missing, treat it as a possible data-loss incident.

---

## 7. Data exposure incidents

### Definition

Any actual or suspected access, disclosure, loss, alteration or destruction of customer data without authorisation.

### Immediate actions

1. Stop the exposure if it can be stopped safely: revoke sessions, rotate keys, disable a signed URL path, take a bucket or endpoint private.
2. Preserve evidence: logs, request IDs, relevant configuration, audit records and timestamps.
3. Do not delete logs or objects needed for investigation.
4. Notify the founder immediately.
5. Determine the data classes: account data, video, face, voice, transcript, payment, or derived media.
6. Determine the affected workspaces and time window.
7. Engage legal/privacy advice before customer notification if the scope or legal duty is unclear.
8. Follow the approved notification plan; do not publish exploit details.

### Prohibited

- Hiding a confirmed exposure.
- Blaming a customer without evidence.
- Sending another customer's data as an example.
- Posting personal data in a public issue.

---

## 8. Account compromise

### Proposed procedure

1. Revoke all sessions and refresh tokens.
2. Force a password reset.
3. Require email re-verification when the email may be compromised.
4. Review recent uploads, downloads, exports, deletions and profile changes.
5. Check for new API keys, workspace members or email changes.
6. Lock the account if the attacker may still have access.
7. Notify the customer through a verified channel, not a reply to a suspicious message.
8. Preserve evidence and open a security incident if data was accessed.
9. Do not restore access until the recovery path is verified.

### Support rule

Never ask for the customer's password. Never accept a password sent by email.

---

## 9. Accidental deletion

### Proposed procedure

1. Confirm what was deleted: account, workspace, project, source, render or export.
2. Determine whether the deletion is still in the grace period.
3. Cancel the deletion if the system supports it and the customer is authorised.
4. If hard deletion has started, do not claim recovery until the backup restore is verified.
5. Restore from the approved backup into an isolated environment.
6. Re-apply all later deletion requests before the restored environment serves traffic.
7. Verify the restored object, checksum and access permissions.
8. Record the recovery and notify the customer.
9. If recovery is impossible, say so plainly and record the reason.

### Constraints

- Backups may lag by up to the **24-hour RPO target**; backup retention is **30 days** (A-034/A-038).
- A restore must not resurrect data that was intentionally deleted after the backup.
- No undelete promise should appear in the UI until the restore path is tested.

---

## 10. Service outages

### Proposed procedure

1. Detect through monitoring, customer report or manual check.
2. Assign an incident ID and severity.
3. Stop new jobs if the queue or storage is unsafe.
4. Protect the original sources and approved EDLs.
5. Post a short status message: what is affected, what is not, and the next update time.
6. Recover the smallest safe service first: auth, then upload, then processing, then downloads.
7. Do not restore stale data over newer data without reconciliation.
8. Confirm recovery with a real check, not only a process restart.
9. Publish a post-incident summary after containment.

### Proposed communication rule

Do not say "resolved" until a customer-visible upload, render and download have been verified on the affected path.

---

## 11. Backup restoration

### Proposed runbook

1. Identify the backup, timestamp and scope.
2. Restore into a separate environment, never directly over production.
3. Verify database integrity and object checksums.
4. Re-apply deletion records and legal holds.
5. Verify tenant isolation and permissions.
6. Run the acceptance smoke tests.
7. Obtain founder approval before switching traffic.
8. Record restore duration, data loss window and failed checks.
9. Notify affected customers if their data was restored, lost or exposed.

### Approved policy

- **Backup storage (A-035):** local, self-hosted backups during development, stored separately from primary application data. No paid cloud storage initially; secure off-site backups may be considered later; any paid service requires separate founder authorization.
- **Frequency (A-036):** daily automated backups, plus extra backups before major database migrations and risky system changes.
- **Encryption (A-037):** encrypt before storage with strong modern encryption; keys stored separately from backups and restricted to authorized administrators; never expose keys in frontend code.
- **RPO (A-038):** target no more than **24 hours** of data loss. This is a target, not a verified achievement.
- **RTO (A-039):** aim to restore operational service within **12 hours**; **4 hours** is a future target, not a current guarantee.
- **Restore testing (A-040):** monthly and after major backup-system changes; verify databases and files; reapply deletion records and legal holds before serving users; record tests, failures and corrective actions.
- **Alerts (A-041):** immediately alert authorized administrators on backup failure, integrity failure or insufficient storage; record failures and recovery actions.
- **Retention (A-034):** **30 days**. Deleted data may remain in existing backups until they expire.

The restore owner and key-rotation schedule are not specified. O-020 is resolved by A-035 through A-041; O-021 is resolved by A-034. No backup or restore system is implemented.

---

## 12. Security incident investigation

### Proposed phases

1. **Identify:** what happened, when, and how it was detected.
2. **Contain:** stop the exposure without destroying evidence.
3. **Preserve:** logs, object metadata, audit records and configuration snapshots.
4. **Scope:** affected accounts, workspaces, data classes and time window.
5. **Eradicate:** remove the cause, rotate credentials and patch the path.
6. **Recover:** restore service and verify integrity.
7. **Notify:** follow legal/privacy advice and the approved customer-notification plan.
8. **Review:** record root cause, contributing factors and prevention actions.

### Evidence handling

- Keep a timeline with UTC timestamps.
- Record who accessed evidence and when.
- Do not edit original logs.
- Keep investigation notes separate from customer-facing messages.
- Do not publish exploit details before remediation.

---

## 13. Customer notification

### Proposed notification content

- What happened, in plain language.
- When it happened.
- What data or service was affected.
- What has been done.
- What the customer should do.
- How to contact support.
- What happens next and when.

### Rules

- Notify through a verified channel.
- Do not include another customer's data.
- Do not include passwords, signed URLs or secret tokens.
- Do not overstate certainty; say "investigating" when the scope is not confirmed.
- Do not delay a legally required notification to protect reputation.
- Record the notification, recipient, time and channel.
- Legal/privacy review is required where the law imposes a deadline or specific wording.

No notification templates or legal deadlines are approved yet.

---

## 14. Incident records and resolution

### Minimum incident record

- Incident ID and severity.
- Detection source and time.
- Incident commander.
- Affected services, workspaces and data classes.
- Customer impact.
- Timeline of actions.
- Containment and recovery evidence.
- Notification record.
- Root cause and contributing factors.
- Corrective actions with owner and due date.
- Closure approval.

### Resolution rule

An incident is not closed because the service restarted. It is closed when:

- The cause is contained.
- Data integrity is checked.
- Affected customers are notified as required.
- Corrective actions are recorded.
- The founder approves closure for S0/S1 incidents.

### Retention

Deletion receipts and deletion/legal-hold audit logs are retained for **2 years** under A-034, with restricted access. The retention period for incident records and security logs remains open. Do not delete investigation evidence while a legal hold or dispute is active.

---

## 15. Roles and escalation

| Role | Proposed responsibility | Current state |
|---|---|---|
| Founder / incident commander | Final decisions, external communication, legal escalation | Default, not formally delegated |
| Support owner | Triage, customer updates, ticket records | Not assigned |
| Technical owner | Logs, reproduction, fix, recovery | Not assigned |
| Privacy/legal adviser | Notification duties, consent, law enforcement requests | Not engaged |
| Customer | Provide authorised sample, IDs and facts; never passwords | — |

Until roles are assigned, the founder is the single escalation point.

---

## 16. Implementation gaps

| Gap | Needed before real customer data |
|---|---|
| Support inbox and ticket ID | Yes |
| Monitored security-reporting route | Yes |
| Status page or status message | Yes |
| Monitoring and alerting | Yes |
| Incident severity and commander | Yes |
| Backup and tested restore | Yes |
| Deletion receipt and recovery path | Yes |
| Customer notification templates | Yes |
| Refund/credit policy | Before any payment is active |
| Legal/privacy review | Before public launch |
| Staffing and response hours | Before promising an SLA |

---

## 17. Proposed versus implemented

| Area | Proposed | Implemented |
|---|---|---|
| Customer complaints | Yes | No |
| Failed processing support | Yes | No |
| Upload/download support | Yes | No |
| Data-exposure response | Yes | No |
| Account-compromise response | Yes | No |
| Accidental-deletion recovery | Yes | No |
| Outage communication | Yes | No |
| Backup restoration | Yes | No |
| Security investigation | Yes | No |
| Customer notification | Yes | No |
| Incident records | Yes | No |

No part of this document authorises a public pilot, a paid service or a customer-data collection.
