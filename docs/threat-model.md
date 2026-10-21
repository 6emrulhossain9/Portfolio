# THREAT MODEL — CONTROL PLANE APPLICATION

## 1. Scope and System Context
The "Control Plane" portfolio represents the digital identity and public security research of Md. Emrul Hossain. As a security practitioner, the site must withstand adversarial reconnaissance, credential harvesting, client-side injection, and denial of service.

## 2. STRIDE Threat Analysis

| STRIDE Threat | Potential Vector | Implemented Defensive Control |
| :--- | :--- | :--- |
| **Spoofing** | Attacker impersonates the portfolio owner or attempts fraudulent form transmissions. | Cryptographic PGP public key fingerprint published. Contact form implements client-side rate limiting and honeypot validation. |
| **Tampering** | Modification of client-side scripts, dependencies, or published dossier findings. | Subresource Integrity (SRI), pinned package versions with immutable locks, Content-Security-Policy (CSP) with `default-src 'self'`. |
| **Repudiation** | Denying communication submissions or modification of security posture. | RFC 9116 security.txt with immutable PGP key and verifiable public TryHackMe / LinkedIn links. |
| **Information Disclosure** | Leakage of private lab credentials, AWS account IDs, internal IPs, or owner phone/email to web scrapers. | Mandatory sanitization of all dossiers (`[PLACEHOLDER]` account IDs, RFC 5737 documentation IPs `198.51.100.0/24`). Email protected via click-to-reveal obfuscation. No secrets in client bundle. |
| **Denial of Service** | Resource exhaustion via script scraping or contact spamming. | ClientRateLimiter window enforcement. Render loops halt immediately on `document.hidden`. |
| **Elevation of Privilege** | Cross-Site Scripting (XSS) via form inputs or terminal command injection. | Zero `dangerouslySetInnerHTML`. React automatic context-aware HTML escaping. Terminal simulator executes on a closed set of pure string handlers without `eval()` or shell access. |

## 3. Data Flow Diagram (DFD)
```
[Visitor Browser]
   |
   +--- (1. Navigation / 3D Canvas) ---> [Procedural Three.js WebGL Engine (In-Memory)]
   |
   +--- (2. Interactive Shell) --------> [Client-Side Terminal Parser (No Network Call)]
   |
   +--- (3. IAM Policy Analyzer) ------> [In-Browser JSON AST Auditor (Zero External Send)]
   |
   +--- (4. Contact Transmission) -----> [Validation + Honeypot + Rate Limiter] ---> [Secure Mailout]
```
