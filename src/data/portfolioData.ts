import type {
  FindingPOI,
  KillChainZone,
  NotePost,
  ProjectDossier,
  Achievement,
  OwnerProfile,
  ResumeConfig,
  SkillItem,
  ZooniverseProject,
  PortfolioCMSData,
  CustomThemeConfig
} from '../types/index.ts';

const DEFAULT_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" fill="none">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="55%" stop-color="#1E293B"/>
        <stop offset="100%" stop-color="#064E3B"/>
      </linearGradient>
      <linearGradient id="accent" x1="40" y1="30" x2="200" y2="210" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#10B981"/>
        <stop offset="100%" stop-color="#38BDF8"/>
      </linearGradient>
    </defs>
    <rect width="240" height="240" rx="48" fill="url(#bg)"/>
    <circle cx="120" cy="94" r="42" fill="url(#accent)" fill-opacity="0.22" stroke="url(#accent)" stroke-width="3"/>
    <path d="M54 206C58 164 84 146 120 146C156 146 182 164 186 206" stroke="url(#accent)" stroke-width="3.5" stroke-linecap="round" fill="url(#accent)" fill-opacity="0.14"/>
    <text x="120" y="106" text-anchor="middle" fill="#F8FAFC" font-family="system-ui, sans-serif" font-weight="800" font-size="32" letter-spacing="1">EH</text>
  </svg>`
)}`;

export const OWNER_INFO: OwnerProfile = {
  name: 'Md. Emrul Hossain',
  handle: '6emrulhossain9',
  avatarUrl: DEFAULT_AVATAR_SVG,
  headline: 'Cybersecurity Practitioner · Cloud Security & DevSecOps',
  positioning: 'Cloud Security, DevSecOps & Offensive Security.',
  heroHeadline: 'Md. Emrul Hossain',
  heroSubheadline:
    'Cybersecurity practitioner & Computer Science student in Dhaka. Exploring cloud security, automated DevSecOps, and offensive labs.',
  bioParagraphs: [
    'I am a Computer Science & Engineering student at Northern University Bangladesh (2023–2027) in Dhaka, focused on cloud security and network architecture.',
    'I build least-privilege AWS baselines with Terraform, design automated DevSecOps pipelines, and share practical SQLi and networking walkthroughs on YouTube and Medium.'
  ],
  location: 'Dhaka, Bangladesh',
  timezone: 'Asia/Dhaka (UTC+06:00)',
  emailScrambled: '6emrulhossain9@gmail.com',
  githubUrl: 'https://github.com/6emrulhossain9',
  linkedinUrl: 'https://www.linkedin.com/in/6emrulhossain9',
  tryhackmeUrl: 'https://tryhackme.com/p/6emrulhossain9',
  youtubeUrl: 'https://www.youtube.com/@6emrulhossain9',
  mediumUrl: 'https://medium.com/@6emrulhossain9',
  blueskyUrl: 'https://bsky.app/profile/6emrulhossain9.bsky.social',
  zooniverseUrl: 'https://www.zooniverse.org/users/6emrulhossain9',
  instagramUrl: 'https://www.instagram.com/6emrulhossain9',
  pgpKeyId: '0x9E7F4C82A13D05B7',
  pgpFingerprint: '4F92 B17A 83C9 D452 E880  10F3 9E7F 4C82 A13D 05B7',
  education: [
    {
      institution: 'Northern University Bangladesh',
      degree: 'B.Sc. in Computer Science & Engineering',
      period: 'Sept 2023 – Aug 2027 (Expected)',
      details: 'Focusing on computer networking, systems security, operating systems, data structures, and distributed cloud infrastructure.'
    },
    {
      institution: 'Bera Govt College',
      degree: 'Higher Secondary Certificate (HSC) in Science',
      period: '2020 – 2022',
      details: 'Foundation in Physics, Higher Mathematics, Chemistry, and Information & Communication Technology.'
    }
  ],
  experience: [
    {
      role: 'Hands-on Cybersecurity Practitioner',
      organization: 'TryHackMe (@6emrulhossain9)',
      period: 'Nov 2024 – Present',
      badge: 'Top 6% Global Rank',
      description: 'Completing offensive and defensive labs covering Linux privilege escalation, SQL injection, web application security (OWASP Top 10), network reconnaissance, and SIEM log triage.'
    },
    {
      role: 'Citizen Science Research Volunteer',
      organization: 'Zooniverse (@6emrulhossain9)',
      period: 'Jul 2025 – Present',
      badge: '7+ Research Projects',
      description: 'Classifying astrophysical transients, exoplanet light curves, bioacoustic mosquito telemetry, and historical manuscripts across international research teams.'
    },
    {
      role: 'Technical Content Creator & Lab Educator',
      organization: 'YouTube & Medium (@6emrulhossain9)',
      period: '2024 – Present',
      badge: 'Open Knowledge',
      description: 'Publishing step-by-step networking tutorials (Cisco Packet Tracer multi-router configuration) and TryHackMe SQL Injection lab walkthroughs for fellow students.'
    }
  ],
  certifications: [
    { title: 'Mastercard Cybersecurity Job Simulation', issuer: 'Mastercard / Forage', year: '2024' },
    { title: 'Ethical Hacking Certification Live Course', issuer: 'Cybersecurity Training Academy', year: '2024' },
    { title: 'Introduction to Dark Web, Anonymity, and Cryptocurrency', issuer: 'EC-Council / Specialized Course', year: '2024' },
    { title: 'Introduction to Cybersecurity Awareness', issuer: 'Foundations Program', year: '2023' },
    { title: 'Mobile Photography and Videography', issuer: 'Creative Media Institute', year: '2023' }
  ],
  principles: [
    {
      title: 'Security belongs in every stage',
      desc: 'Security is not a final gate before release. It starts with threat modeling during design and continues through automated checks on every commit.'
    },
    {
      title: 'Make the secure path the easy path',
      desc: 'When compliant Terraform modules and CI templates are easier to use than starting from scratch, teams adopt secure defaults naturally.'
    },
    {
      title: 'Least privilege as an architectural habit',
      desc: 'Every IAM role, container user, and network route should grant only the minimum permissions required to perform its task.'
    },
    {
      title: 'Automate repetitive verification',
      desc: 'Secrets scanning, dependency audits, and IaC drift checks belong in automated pipelines so humans can focus on deeper logic flaws.'
    },
    {
      title: 'Learn in public and share ethically',
      desc: 'Documenting sanitized lab walkthroughs, network topologies, and defensive checklists strengthens both personal mastery and the student community.'
    }
  ]
};

export const DEFAULT_RESUME_CONFIG: ResumeConfig = {
  title: 'Curriculum Vitae — Md. Emrul Hossain',
  targetRole: 'Cloud Security · DevSecOps · Security Engineering',
  availability: 'Open to Internships, Junior Security Roles & Research Collaborations',
  summary:
    'Computer Science & Engineering undergraduate at Northern University Bangladesh (2023–2027) specializing in AWS Cloud Security, Terraform Infrastructure-as-Code, automated CI/CD security gates, and web application vulnerability assessment.',
  customPdfDataUrl: '',
  customPdfFileName: 'Md_Emrul_Hossain_Resume.pdf',
  lastUpdated: 'May 2025',
  showEducation: true,
  showExperience: true,
  showProjects: true,
  showSkills: true,
  showCertifications: true,
  showResearch: true,
  highlights: [
    'Codified 24 CIS AWS Foundations Level-1 controls in modular Terraform with zero high/critical Checkov findings.',
    'Engineered sub-90-second GitHub Actions DevSecOps gates integrating Gitleaks, Semgrep SAST, and Trivy container scanning.',
    'Authored public walkthroughs on SQL Injection remediation and multi-router Cisco Packet Tracer network segmentation.',
    'Active Citizen Science contributor across 7+ international research projects on Zooniverse.'
  ]
};

export const INITIAL_SKILLS: SkillItem[] = [
  {
    id: 'sk-1',
    area: 'AWS Cloud Security & IAM Baselines',
    category: 'Cloud & Infrastructure',
    level: 'Practicing',
    note: 'Designing least-privilege IAM policies, permission boundaries, S3 encryption guardrails, CloudTrail logging, and GuardDuty alerting.'
  },
  {
    id: 'sk-2',
    area: 'Web Application VAPT & SQL Injection Analysis',
    category: 'Application & Offensive Security',
    level: 'Practicing',
    note: 'Auditing OWASP Top 10 flaws (SQLi, BOLA/IDOR, XSS, SSRF) in isolated labs (TryHackMe, OWASP Juice Shop, DVWA) and authoring remediation guides.'
  },
  {
    id: 'sk-3',
    area: 'DevSecOps CI/CD Pipelines (GitHub Actions)',
    category: 'DevSecOps & Automation',
    level: 'Practicing',
    note: 'Embedding Gitleaks secret detection, Semgrep SAST, Trivy image scanning, and Checkov IaC checks into pull request workflows.'
  },
  {
    id: 'sk-4',
    area: 'Network Routing & Cisco Packet Tracer Topologies',
    category: 'Networking & Foundations',
    level: 'Practicing',
    note: 'Configuring multi-router topologies, static/dynamic routing, VLAN segmentation, ACL rules, and packet-level troubleshooting.'
  },
  {
    id: 'sk-5',
    area: 'Docker & Container Hardening',
    category: 'Cloud & Infrastructure',
    level: 'Learning',
    note: 'Building multi-stage distroless containers, enforcing non-root runtime UIDs, dropping Linux capabilities, and read-only root filesystems.'
  },
  {
    id: 'sk-6',
    area: 'Infrastructure as Code (Terraform)',
    category: 'Cloud & Infrastructure',
    level: 'Learning',
    note: 'Authoring modular HCL definitions for reproducible VPC architectures and CIS AWS Foundations Benchmark alignment.'
  },
  {
    id: 'sk-7',
    area: 'Python & Bash Security Automation',
    category: 'DevSecOps & Automation',
    level: 'Practicing',
    note: 'Writing Boto3 policy auditors, log parsers, and automated reconnaissance scripts for local home-lab environments.'
  },
  {
    id: 'sk-8',
    area: 'Kubernetes Security & Runtime Detection',
    category: 'Cloud & Infrastructure',
    level: 'Next up',
    note: 'Exploring Pod Security Standards, NetworkPolicies, and Falco runtime threat detection rules.'
  }
];

export const INITIAL_ZOONIVERSE_PROJECTS: ZooniverseProject[] = [
  {
    id: 'zv-1',
    name: 'Planet Hunters TESS',
    discipline: 'Astrophysics & Exoplanets',
    contribution: 'Analyzing stellar light curves from NASA TESS telemetry to identify exoplanet transit dips missed by automated pipelines.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  },
  {
    id: 'zv-2',
    name: 'Bursts from Space',
    discipline: 'Radio Astronomy',
    contribution: 'Classifying Fast Radio Burst (FRB) spectrograms and distinguishing deep-space transient signals from terrestrial radio frequency interference.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  },
  {
    id: 'zv-3',
    name: 'Baby Star Search',
    discipline: 'Stellar Evolution',
    contribution: 'Inspecting multi-wavelength infrared survey imagery to catalog protostellar disks and young stellar objects.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  },
  {
    id: 'zv-4',
    name: 'HumBug — Acoustic Mosquito Surveillance',
    discipline: 'Bioacoustics & Global Health',
    contribution: 'Tagging wingbeat acoustic spectrograms to train machine-learning detectors that identify malaria-carrying Anopheles mosquitoes.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  },
  {
    id: 'zv-5',
    name: 'Notes from Nature — Big Bee Bonanza!',
    discipline: 'Biodiversity & Entomology',
    contribution: 'Transcribing museum specimen metadata and geolocation labels to track long-term pollinator population shifts.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  },
  {
    id: 'zv-6',
    name: 'Grouse Grooves',
    discipline: 'Ecological Bioacoustics',
    contribution: 'Reviewing remote field audio recordings to detect prairie grouse vocalizations for habitat conservation.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  },
  {
    id: 'zv-7',
    name: 'Anti-Slavery Manuscripts',
    discipline: 'Historical Archival Digitization',
    contribution: 'Transcribing 19th-century handwritten correspondence from the Boston Public Library collection into searchable digital text.',
    url: 'https://www.zooniverse.org/users/6emrulhossain9'
  }
];

export const KILL_CHAIN_ZONES: KillChainZone[] = [
  {
    id: 'zone-discover',
    stepNumber: '01',
    title: '01. Discover — Attack-Surface Mapping',
    shortTitle: '01. Discover',
    summary: 'Inventorying cloud resources, network routes, and exposed endpoints to uncover misconfigured S3 buckets, public ALBs, and stale IAM keys.',
    practiceNotes: 'Practiced in home-lab environments using AWS Config queries, Nmap service enumeration, and custom Python Boto3 inspection scripts.',
    relatedSlug: 'aws-secure-baseline-terraform',
    color: '#38BDF8'
  },
  {
    id: 'zone-model',
    stepNumber: '02',
    title: '02. Model — Threat Modeling & Network Segmentation',
    shortTitle: '02. Model',
    summary: 'Deconstructing architectures with STRIDE, designing multi-router subnet isolation, and mapping IAM trust boundaries before writing code.',
    practiceNotes: 'Practiced through Cisco Packet Tracer multi-router topologies and AWS VPC subnet tiering labs.',
    relatedSlug: 'cisco-packet-tracer-multi-router',
    color: '#818CF8'
  },
  {
    id: 'zone-break',
    stepNumber: '03',
    title: '03. Break — Ethical Penetration Testing',
    shortTitle: '03. Break',
    summary: 'Validating application defenses against SQL Injection, Broken Object Level Authorization (BOLA), XSS, and SSRF in isolated lab targets.',
    practiceNotes: 'Practiced across isolated TryHackMe rooms, OWASP Juice Shop, and DVWA with documented remediation walkthroughs.',
    relatedSlug: 'web-app-vapt-lab',
    color: '#F43F5E'
  },
  {
    id: 'zone-fix',
    stepNumber: '04',
    title: '04. Fix — Cloud & Container Hardening',
    shortTitle: '04. Fix',
    summary: 'Replacing permissive defaults with immutable Terraform baselines, KMS encryption, IAM permission boundaries, and non-root distroless containers.',
    practiceNotes: 'Practiced by converting audit findings into reusable Terraform modules and hardened multi-stage Dockerfiles.',
    relatedSlug: 'aws-secure-baseline-terraform',
    color: '#10B981'
  },
  {
    id: 'zone-automate',
    stepNumber: '05',
    title: '05. Automate — DevSecOps CI/CD Guardrails',
    shortTitle: '05. Automate',
    summary: 'Running Gitleaks secrets detection, Semgrep SAST, Trivy container scanning, and Checkov IaC checks automatically on every pull request.',
    practiceNotes: 'Practiced on GitHub Actions pipelines designed to complete security gates in under 90 seconds.',
    relatedSlug: 'secure-cicd-github-actions',
    color: '#F59E0B'
  }
];

export const PROJECT_DOSSIERS: ProjectDossier[] = [
  {
    id: 'p1',
    slug: 'aws-secure-baseline-terraform',
    title: 'AWS Secure Baseline Lab with Terraform',
    subtitle: 'Automated CIS AWS Foundations Benchmark alignment via modular Infrastructure as Code',
    status: 'Completed',
    statusNote: 'Built in personal home lab using Terraform and AWS test environment',
    domain: 'cloud',
    year: '2025',
    tools: ['Terraform', 'AWS IAM', 'CloudTrail', 'GuardDuty', 'KMS', 'S3', 'Checkov'],
    standards: ['CIS AWS Foundations 1.5', 'AWS Well-Architected Security Pillar'],
    outcomeMetric: '24 CIS Level-1 controls codified with 0 high/critical Checkov violations',
    context: 'Fresh cloud accounts often suffer from permissive default VPCs, missing audit trails, and overprivileged IAM credentials.',
    role: 'Cloud Security Practitioner (Home Lab)',
    problem: 'Manual console setup leads to configuration drift, unencrypted S3 buckets, single-region logging gaps, and overly broad IAM policies.',
    threatModelNotes: 'Attackers continuously scan for public S3 buckets and leaked IAM keys. Without immutable multi-region CloudTrail logs, incident responders lack forensic visibility.',
    approach: 'Built a modular Terraform repository that provisions encrypted CloudTrail logging, S3 public-access blocks, strict IAM password policies, and GuardDuty threat detection in one reproducible workflow.',
    findings: [
      {
        id: 'f-1',
        title: 'Default VPCs permitted unrestricted outbound traffic and lacked tier segmentation',
        severity: 'high',
        description: 'Default VPC subnets automatically assign public IPv4 addresses and route directly through an internet gateway.',
        remediation: 'Replaced default VPC usage with isolated public, private-app, and private-data subnets governed by strict security groups.'
      },
      {
        id: 'f-2',
        title: 'S3 buckets lacked explicit deny policies for unencrypted HTTP requests',
        severity: 'medium',
        description: 'Even with server-side encryption enabled, clients could attempt cleartext HTTP requests without a transport condition.',
        remediation: 'Attached a bucket policy denying all S3 actions whenever aws:SecureTransport is false.'
      }
    ],
    controls: [
      'Multi-region CloudTrail with KMS customer-managed key and log file integrity validation',
      'Account-wide S3 Public Access Block enabled across all storage buckets',
      'GuardDuty detector enabled with automated event alerting rules',
      'IAM permission boundaries preventing privilege escalation via role creation'
    ],
    automation: 'Checkov static analysis runs in pre-commit and GitHub Actions to block non-compliant Terraform changes before merge.',
    lessons: 'Codifying security baselines in Terraform removes human guesswork and makes the secure configuration the easiest one to deploy.',
    codeSnippet: {
      language: 'hcl',
      filename: 'modules/s3-baseline/main.tf',
      code: `resource "aws_s3_bucket" "audit_logs" {
  bucket        = "audit-logs-immutable-\${var.account_id}"
  force_destroy = false
}

resource "aws_s3_bucket_server_side_encryption_configuration" "kms" {
  bucket = aws_s3_bucket.audit_logs.id
  rule {
    apply_server_side_encryption_by_default {
      kms_master_key_id = var.kms_key_arn
      sse_algorithm     = "aws:kms"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "block_all" {
  bucket                  = aws_s3_bucket.audit_logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`
    }
  },
  {
    id: 'p2',
    slug: 'web-app-vapt-lab',
    title: 'Web Application VAPT & SQL Injection Lab Walkthroughs',
    subtitle: 'Structured vulnerability assessment against TryHackMe SQLi rooms, OWASP Juice Shop & DVWA',
    status: 'Completed',
    statusNote: 'Conducted in isolated TryHackMe & local Docker labs; published walkthrough on Medium (@6emrulhossain9)',
    domain: 'pentest',
    year: '2025',
    tools: ['Burp Suite', 'OWASP ZAP', 'Nmap', 'ffuf', 'SQLMap (lab)', 'Browser DevTools'],
    standards: ['OWASP WSTG v4.2', 'OWASP Top 10 (2021)', 'CVSS v3.1'],
    outcomeMetric: '14 lab vulnerabilities documented with CVSS v3.1 scores and parameterized code fixes',
    context: 'Understanding how attackers exploit injection and broken access control flaws is essential for writing resilient backend code and WAF rules.',
    role: 'Security Practitioner & Technical Writer',
    problem: 'Concatenated SQL queries and missing object-level authorization checks allow attackers to bypass authentication and extract sensitive records.',
    threatModelNotes: 'Adversaries probe input parameters with boolean/time-based payloads and manipulate sequential resource IDs in REST APIs to access unauthorized accounts.',
    approach: 'Performed systematic testing following the OWASP Web Security Testing Guide—mapping endpoints, intercepting requests in Burp Suite, demonstrating UNION-based SQL injection and BOLA in lab targets, and writing clear developer remediation code.',
    findings: [
      {
        id: 'f-3',
        title: 'Authentication Bypass & Data Extraction via UNION SQL Injection',
        severity: 'critical',
        description: 'Unsanitized string concatenation in login and search endpoints allowed injecting UNION SELECT statements to enumerate database schemas.',
        remediation: 'Refactored raw string queries into parameterized prepared statements and enforced strict input schema validation.'
      },
      {
        id: 'f-4',
        title: 'Broken Object Level Authorization (BOLA) on Order History API',
        severity: 'high',
        description: 'Incrementing the numeric order ID in GET /api/orders/:id returned receipts belonging to other users without verifying ownership.',
        remediation: 'Added server-side ownership checks binding every query to the authenticated session user ID.'
      }
    ],
    controls: [
      'Parameterized SQL queries / prepared statements across all database calls',
      'Server-side resource ownership verification on every object lookup',
      'Context-aware output encoding and strict Content-Security-Policy headers',
      'Rate limiting and structured error responses that hide stack traces'
    ],
    automation: 'Automated baseline header and endpoint checks using OWASP ZAP headless scans against local test containers.',
    lessons: 'Explaining the root cause and providing a drop-in code fix is far more valuable to engineers than simply proving an exploit works.',
    externalUrl: 'https://medium.com/@6emrulhossain9',
    codeSnippet: {
      language: 'typescript',
      filename: 'remediation/parameterized-query.ts',
      code: `// Vulnerable pattern (DO NOT USE):
// const query = \`SELECT * FROM users WHERE username = '\${req.body.username}'\`;

// Remediated pattern using parameterized queries & ownership check:
export async function getOrderForUser(db: Database, orderId: number, currentUserId: string) {
  const sql = \`
    SELECT id, user_id, total_amount, created_at
    FROM orders
    WHERE id = $1 AND user_id = $2
    LIMIT 1
  \`;
  const result = await db.query(sql, [orderId, currentUserId]);
  if (result.rows.length === 0) {
    throw new Error('Order not found or access denied');
  }
  return result.rows[0];
}`
    }
  },
  {
    id: 'p3',
    slug: 'secure-cicd-github-actions',
    title: 'Automated DevSecOps Pipeline with GitHub Actions',
    subtitle: 'Fast pull-request security gates integrating Gitleaks, Semgrep SAST, and Trivy scanning',
    status: 'Completed',
    statusNote: 'Demonstration pipeline built on GitHub Actions for a containerized Node.js service',
    domain: 'devsecops',
    year: '2025',
    tools: ['GitHub Actions', 'Gitleaks', 'Semgrep', 'Trivy', 'Checkov', 'Docker'],
    standards: ['NIST SSDF', 'OWASP DevSecOps Guideline'],
    outcomeMetric: 'Full PR security scan completes in ~82 seconds; blocks leaked secrets and critical CVEs',
    context: 'Security reviews that happen weeks after code is written slow down releases and frustrate engineering teams.',
    role: 'DevSecOps Lab Engineer',
    problem: 'Hardcoded API tokens, vulnerable npm dependencies, and insecure Docker base images frequently slip into repositories during fast development cycles.',
    threatModelNotes: 'Public commits containing cloud credentials are scraped by automated bots within minutes. Vulnerable base images expand the blast radius of any application bug.',
    approach: 'Designed a multi-stage GitHub Actions workflow that runs fast static checks on every pull request and surfaces actionable line-by-line feedback directly in the PR interface.',
    findings: [
      {
        id: 'f-5',
        title: 'Default Node base image introduced 12 high-severity OS package CVEs',
        severity: 'high',
        description: 'Using a full Debian-based image included unnecessary system utilities and outdated libraries.',
        remediation: 'Switched to a multi-stage build with a minimal non-root runtime image, eliminating all high/critical OS CVEs.'
      }
    ],
    controls: [
      'Gitleaks commit history scanning to block accidental credential commits',
      'Semgrep OWASP Top 10 ruleset scanning TypeScript/JavaScript ASTs',
      'Trivy filesystem and container image vulnerability scanning',
      'Required status checks enforced via branch protection rules'
    ],
    automation: 'Automated SARIF report generation on every push and pull request.',
    lessons: 'Developers embrace security automation when scans finish in under two minutes and clearly explain how to fix the issue.',
    codeSnippet: {
      language: 'yaml',
      filename: '.github/workflows/security-gates.yml',
      code: `name: DevSecOps PR Gates
on: [push, pull_request]

jobs:
  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Scan for Secrets (Gitleaks)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}

      - name: Static Code Analysis (Semgrep)
        uses: returntocorp/semgrep-action@v1
        with:
          config: p/owasp-top-ten

      - name: Container & Dependency Audit (Trivy)
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          severity: 'CRITICAL,HIGH'
          exit-code: '1'`
    }
  },
  {
    id: 'p4',
    slug: 'cisco-packet-tracer-multi-router',
    title: 'Multi-Router Network Topology & Segmentation in Cisco Packet Tracer',
    subtitle: 'Hands-on enterprise routing lab and video tutorial published on YouTube (@6emrulhossain9)',
    status: 'Completed',
    statusNote: 'Published video tutorial by Md. Emrul Hossain on YouTube (@6emrulhossain9)',
    domain: 'networking',
    year: '2024',
    tools: ['Cisco Packet Tracer', 'Cisco IOS CLI', 'Static & Dynamic Routing', 'IPv4 Subnetting', 'ICMP / ARP Analysis'],
    standards: ['Cisco CCNA Routing & Switching Fundamentals', 'Network Segmentation Best Practices'],
    outcomeMetric: 'End-to-end packet routing across 3 interconnected subnets with verified CLI configuration tutorial',
    context: 'Cloud VPC architecture is built on foundational networking concepts: subnetting, routing tables, next-hop hops, and access control lists.',
    role: 'Network Lab Author & Educator',
    problem: 'Students often struggle to connect multiple LAN segments across serial and GigabitEthernet router interfaces without misconfiguring default gateways or return routes.',
    threatModelNotes: 'Flat, unsegmented networks allow lateral movement across workstations. Proper router interface boundaries and ACLs isolate broadcast domains and restrict unauthorized traffic.',
    approach: 'Designed a multi-router network topology in Cisco Packet Tracer, calculated CIDR subnet masks for each LAN and inter-router link, configured interfaces and routing tables via Cisco IOS CLI, and recorded a step-by-step instructional video.',
    findings: [
      {
        id: 'f-6',
        title: 'Asymmetric routing drop when return static routes are omitted on edge routers',
        severity: 'medium',
        description: 'Packets reached remote subnets but ICMP echo replies dropped when the destination router lacked a route back to the source LAN.',
        remediation: 'Configured bidirectional next-hop static routes and verified end-to-end reachability using ping and traceroute.'
      }
    ],
    controls: [
      'CIDR subnet isolation separating department LAN broadcast domains',
      'Explicit router interface IP addressing and clock-rate synchronization',
      'Privileged EXEC mode password hardening and configuration persistence (copy running-config startup-config)'
    ],
    automation: 'Simulation mode packet inspection verifying ARP resolution and hop-by-hop TTL decrement.',
    lessons: 'Teaching a technical topic on video forces you to understand every packet hop clearly enough to explain it simply.',
    externalUrl: 'https://www.youtube.com/@6emrulhossain9',
    codeSnippet: {
      language: 'bash',
      filename: 'cisco-ios/router-config.txt',
      code: `! Router0 Configuration — Multi-Router Lab (@6emrulhossain9)
enable
configure terminal
hostname Router-Core-01
enable secretStrongLabPass!

interface GigabitEthernet0/0
 description LAN-Subnet-AGateway
 ip address 192.168.10.1 255.255.255.0
 no shutdown
 exit

interface Serial0/0/0
 description Link-to-Router-02
 ip address 10.0.0.1 255.255.255.252
 clock rate 64000
 no shutdown
 exit

! Static routes to remote subnets
ip route 192.168.20.0 255.255.255.0 10.0.0.2
ip route 192.168.30.0 255.255.255.0 10.0.0.2
end
write memory`
    }
  },
  {
    id: 'p5',
    slug: 'docker-container-hardening',
    title: 'Docker Image Hardening & Distroless Containerization',
    subtitle: 'Minimizing container attack surface with multi-stage builds, non-root UIDs, and read-only filesystems',
    status: 'Completed',
    statusNote: 'Personal container security blueprint and hardening benchmark',
    domain: 'appsec',
    year: '2024',
    tools: ['Docker', 'Google Distroless', 'Hadolint', 'Trivy', 'Linux Capabilities'],
    standards: ['CIS Docker Benchmark 1.6', 'NIST SP 800-190'],
    outcomeMetric: 'Reduced image size by 78% (890 MB to 112 MB) and removed root shell & package managers',
    context: 'Default container images often run processes as UID 0 (root) and bundle shells and curl binaries that aid post-exploitation.',
    role: 'Container Security Practitioner',
    problem: 'If an application vulnerability allows remote code execution inside a root container with a full OS userland, attackers can easily download payloads and probe the host kernel.',
    threatModelNotes: 'Container breakouts and lateral movement rely on writable filesystems, excessive Linux kernel capabilities, and root privileges inside the namespace.',
    approach: 'Created a hardened multi-stage Dockerfile that compiles assets in an isolated build stage and copies only the production bundle into a non-root distroless runtime.',
    findings: [
      {
        id: 'f-7',
        title: 'Container runtime executed node process as root (UID 0)',
        severity: 'high',
        description: 'Without an explicit USER directive, container processes inherit root privileges inside the container namespace.',
        remediation: 'Enforced USER 65532:65532 (nonroot) and dropped all unnecessary Linux capabilities.'
      }
    ],
    controls: [
      'Multi-stage build separating build toolchains from production runtime',
      'Non-root execution (UID 65532) with no interactive shell in final image',
      'Read-only root filesystem with dropped Linux capabilities (--cap-drop=ALL)'
    ],
    automation: 'Hadolint Dockerfile linting combined with Trivy image vulnerability gates.',
    lessons: 'Removing shells and package managers from production containers turns many potential RCE payloads into dead ends.',
    codeSnippet: {
      language: 'dockerfile',
      filename: 'Dockerfile.hardened',
      code: `# Stage 1: Isolated Build Environment
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# Stage 2: Minimal Non-Root Distroless Runtime
FROM gcr.io/distroless/nodejs20-debian12:nonroot
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER 65532:65532
EXPOSE 3000
CMD ["dist/main.js"]`
    }
  },
  {
    id: 'p6',
    slug: 'mastercard-cybersecurity-simulation',
    title: 'Mastercard Cybersecurity Job Simulation & Phishing Triage',
    subtitle: 'Analyzing spear-phishing campaigns, email authentication headers, and security awareness metrics',
    status: 'Completed',
    statusNote: 'Completed via Mastercard / Forage Virtual Experience Program',
    domain: 'research',
    year: '2024',
    tools: ['Email Header Analysis', 'SPF / DKIM / DMARC', 'Threat Intelligence IoCs', 'Security Awareness Design'],
    standards: ['NIST SP 800-61 (Incident Handling)', 'MITRE ATT&CK (Initial Access: Phishing)'],
    outcomeMetric: 'Triaged simulated enterprise phishing campaign and designed targeted department training plan',
    context: 'Social engineering remains one of the primary initial access vectors against enterprise environments.',
    role: 'Security Analyst Trainee (Simulation)',
    problem: 'Attackers craft urgent financial and HR lures using lookalike domains to harvest employee credentials and bypass perimeter defenses.',
    threatModelNotes: 'Adversaries exploit gaps in DMARC enforcement and rely on high-pressure urgency cues to trick staff into clicking credential-harvesting links.',
    approach: 'Inspected raw email headers for SPF/DKIM/DMARC alignment failures, extracted domain and IP indicators of compromise, analyzed click-through simulation metrics by department, and formulated a constructive awareness training module.',
    findings: [
      {
        id: 'f-8',
        title: 'Lookalike sender domain bypassed user visual inspection and lacked strict DMARC quarantine',
        severity: 'high',
        description: 'Simulated phishing lure used a typo-squatted domain and urgent invoice language targeting operations staff.',
        remediation: 'Enforced DMARC p=quarantine/reject policies and deployed contextual banner warnings for external senders.'
      }
    ],
    controls: [
      'SPF, DKIM, and DMARC authentication enforcement on inbound mail gateways',
      'Automated URL rewriting and sandboxing for external links',
      'Blameless, role-specific phishing simulation feedback and micro-training'
    ],
    automation: 'Structured IoC checklist for rapid triage of reported suspicious emails.',
    lessons: 'Effective security awareness treats employees as allies in detection rather than blaming them for sophisticated lures.',
    codeSnippet: {
      language: 'python',
      filename: 'scripts/audit_s3_and_headers.py',
      code: `import json

def evaluate_iam_policy_statement(statement: dict) -> list[str]:
    """Audit an AWS IAM statement for wildcard privilege risks."""
    issues = []
    if statement.get("Effect") == "Allow":
        action = statement.get("Action")
        principal = statement.get("Principal")
        if action == "*" or (isinstance(action, list) and "*" in action):
            issues.append("CRITICAL: Wildcard Action '*' grants unrestricted service access.")
        if principal == "*" or (isinstance(principal, dict) and principal.get("AWS") == "*"):
            issues.append("CRITICAL: Wildcard Principal '*' exposes resource publicly.")
    return issues`
    }
  }
];

export const STARTER_NOTES: NotePost[] = [
  {
    id: 'n1',
    slug: 'sql-injection-lab-walkthrough-tryhackme',
    title: 'SQL Injection Lab Walkthrough & Defensive Remediation (TryHackMe)',
    date: 'Mar 2025',
    readingTime: '6 min read',
    tags: ['TryHackMe', 'SQL Injection', 'AppSec', 'Medium'],
    summary: 'How in-band, blind, and time-based SQL injection vulnerabilities work in lab environments—and why parameterized queries eliminate the root cause.',
    externalUrl: 'https://medium.com/@6emrulhossain9',
    sections: [
      {
        heading: '1. Understanding Why SQL Injection Happens',
        body: 'SQL Injection occurs when user-controlled input is concatenated directly into a database query string instead of being bound as a separate data parameter. When the database interpreter cannot distinguish between developer-intended SQL commands and user-supplied data, an attacker can alter the query logic.'
      },
      {
        heading: '2. Lab Methodology: From Detection to UNION Enumeration',
        body: 'In controlled TryHackMe SQLi rooms, testing begins by observing how the application responds to single quotes, boolean conditions (OR 1=1), and ORDER BY column counts. Once the column count and data types are determined, UNION SELECT statements reveal database versions, table names, and column structures.'
      },
      {
        heading: '3. Remediation: Parameterized Queries and Least-Privilege DB Roles',
        body: 'Input blacklists and regex filters are easily bypassed. The definitive fix is using parameterized queries (prepared statements), where the database treats user input strictly as a literal value and never as executable SQL syntax. Additionally, the application database user should never run with database administrator privileges.'
      }
    ]
  },
  {
    id: 'n2',
    slug: 'configuring-multiple-routers-cisco-packet-tracer',
    title: 'How to Configure Multiple Routers in Cisco Packet Tracer',
    date: 'Dec 2024',
    readingTime: '5 min read',
    tags: ['Networking', 'Cisco Packet Tracer', 'Routing', 'YouTube Tutorial'],
    summary: 'Companion notes to my YouTube tutorial (@6emrulhossain9) on designing multi-subnet topologies, configuring serial/Gigabit interfaces, and setting up static routing.',
    externalUrl: 'https://www.youtube.com/@6emrulhossain9',
    sections: [
      {
        heading: '1. Planning the Subnet Topology Before Touching the CLI',
        body: 'When connecting multiple LANs across two or more routers, each broadcast domain requires its own distinct network address. Assign dedicated /24 subnets for end-device LANs (such as 192.168.10.0/24 and 192.168.20.0/24) and compact /30 point-to-point subnets (10.0.0.0/30) for inter-router serial links.'
      },
      {
        heading: '2. Interface Configuration and Clock Rate Synchronization',
        body: 'In Cisco IOS, router interfaces are administratively down by default. After assigning the IP address and subnet mask on each GigabitEthernet and Serial interface, issuing "no shutdown" brings the link up. On DCE serial cables, setting the clock rate guarantees layer-2 synchronization.'
      },
      {
        heading: '3. Bidirectional Routing: Packets Must Know How to Return',
        body: 'A common mistake in multi-router labs is configuring a forward route on Router A without configuring the return route on Router B. Every router along the path must know the next-hop IP address for both the destination network and the source network.'
      }
    ]
  },
  {
    id: 'n3',
    slug: 'first-100-tryhackme-rooms',
    title: 'What I Learned Reaching Top 6% on TryHackMe',
    date: 'Feb 2025',
    readingTime: '5 min read',
    tags: ['TryHackMe', 'Learning Journey', 'Linux Security'],
    summary: 'Lessons from consistent hands-on cybersecurity practice: why structured note-taking beats memorizing flags, and how offensive labs sharpen defensive engineering.',
    sections: [
      {
        heading: '1. Methodology Beats Memorizing Tool Flags',
        body: 'Early on, it is tempting to jump straight to automated scanners. Over dozens of rooms, I learned that careful enumeration—reading HTTP headers, checking service versions, and understanding Linux file permissions—solves far more problems than running noisy scripts blindly.'
      },
      {
        heading: '2. Vulnerabilities Chain Together Across Layers',
        body: 'Real compromises rarely rely on a single Hollywood-style zero-day. Instead, a minor information disclosure reveals a username, a weak credential opens SSH, and an over-permissive SUID binary or sudo rule leads to root. Seeing full chains makes you appreciate defense in depth.'
      },
      {
        heading: '3. Transitioning from Breaking Boxes to Hardening Cloud Infrastructure',
        body: 'Every time I escalated privileges via a misconfigured cron job or exposed environment variable, I asked how to prevent that class of mistake permanently. That question led me directly to AWS IAM hardening, Terraform, and DevSecOps automation.'
      }
    ]
  },
  {
    id: 'n4',
    slug: 'iam-cloud-security-foundations',
    title: 'Why IAM Is Where Cloud Security Really Starts',
    date: 'Mar 2025',
    readingTime: '5 min read',
    tags: ['AWS', 'Cloud Security', 'IAM', 'Terraform'],
    summary: 'In cloud environments, identity is the primary perimeter. How IAM permission boundaries, least-privilege roles, and short-lived credentials reduce blast radius.',
    sections: [
      {
        heading: 'Identity as the Modern Perimeter',
        body: 'In traditional networks, firewalls defined trust. In AWS, every action—from reading an S3 bucket to launching an instance—is an authenticated API call evaluated against IAM policies. A single overprivileged role can undo the strongest network firewall.'
      },
      {
        heading: 'Avoiding Wildcard Actions in Development',
        body: 'Attaching AdministratorAccess or Action: "*" during prototyping often persists into production. If an application suffers an SSRF vulnerability or leaked key, wildcard permissions hand the entire account to the attacker.'
      },
      {
        heading: 'Enforcing Guardrails with Permission Boundaries and IaC',
        body: 'By defining IAM roles in Terraform and attaching Permission Boundaries, teams set a hard ceiling on maximum privileges and audit every policy change through pull requests.'
      }
    ]
  },
  {
    id: 'n5',
    slug: 'ci-pipeline-security-checks',
    title: 'Adding Security Checks to CI/CD Without Slowing Developers Down',
    date: 'Apr 2025',
    readingTime: '4 min read',
    tags: ['DevSecOps', 'CI/CD', 'GitHub Actions'],
    summary: 'Practical strategies for keeping pull-request security scans under 90 seconds with high signal and zero developer friction.',
    sections: [
      {
        heading: 'Why Slow Security Gates Get Bypassed',
        body: 'If a security scan adds 25 minutes to every pull request or floods developers with false positives, teams will look for workarounds. Effective DevSecOps respects engineering velocity.'
      },
      {
        heading: 'Fast Pre-Merge Checks vs Deep Scheduled Scans',
        body: 'Run fast, high-confidence tools on every PR: Gitleaks for secrets, Semgrep for targeted code patterns, and Trivy for critical dependency CVEs. Reserve heavy dynamic fuzzing for nightly scheduled runs.'
      },
      {
        heading: 'Actionable Remediation in the PR Comment',
        body: 'A failing check should always tell the developer what line failed, why it matters, and the exact code snippet needed to fix it.'
      }
    ]
  }
];

export const POI_FINDINGS: FindingPOI[] = [
  {
    id: 'poi-1',
    category: 'Cloud',
    title: 'Default VPC Exposure',
    summary: 'Default cloud VPCs feature open internet gateway routing without subnet tier separation.',
    relatedSlug: 'aws-secure-baseline-terraform',
    position: [-18, 4, -12],
    color: '#38BDF8'
  },
  {
    id: 'poi-2',
    category: 'AWS',
    title: 'IAM Permission Boundary',
    summary: 'Defines an unbreakable maximum privilege ceiling across all delegated IAM roles.',
    relatedSlug: 'aws-secure-baseline-terraform',
    position: [-8, 8, -6],
    color: '#818CF8'
  },
  {
    id: 'poi-3',
    category: 'Pentest',
    title: 'SQLi & BOLA Remediation',
    summary: 'Parameterized queries and ownership checks prevent unauthorized data extraction.',
    relatedSlug: 'web-app-vapt-lab',
    position: [12, 5, -15],
    color: '#F43F5E'
  },
  {
    id: 'poi-4',
    category: 'DevSecOps',
    title: 'Gitleaks Secret Gate',
    summary: 'Scans every commit hash for private keys and tokens before allowing PR merges.',
    relatedSlug: 'secure-cicd-github-actions',
    position: [20, 6, 8],
    color: '#10B981'
  },
  {
    id: 'poi-5',
    category: 'Cloud',
    title: 'Cisco Multi-Router Lab',
    summary: 'Static routing and CIDR subnet segmentation across serial and Gigabit interfaces.',
    relatedSlug: 'cisco-packet-tracer-multi-router',
    position: [-14, 3, 16],
    color: '#38BDF8'
  },
  {
    id: 'poi-6',
    category: 'Personal',
    title: 'Zooniverse Citizen Science',
    summary: '7+ active projects including Planet Hunters TESS, Bursts from Space, and HumBug.',
    position: [-2, 11, -18],
    color: '#F59E0B'
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_contact',
    title: 'First Contact',
    description: 'Explored the portfolio and security architecture of Md. Emrul Hossain.',
    unlocked: true,
    iconName: 'ShieldCheck'
  },
  {
    id: 'terminal_operator',
    title: 'Terminal Operator',
    description: 'Opened the interactive security shell and executed commands.',
    unlocked: false,
    iconName: 'Terminal'
  },
  {
    id: 'completionist',
    title: 'Dossier Reviewer',
    description: 'Inspected the technical case studies and IAM policy analyzer.',
    unlocked: false,
    iconName: 'Award'
  }
];

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = {
  name: 'Spatial Titanium',
  basePreset: 'liquid',
  bgPage: '#090D16',
  bgSurface: '#111827',
  bgElevated: '#1E293B',
  textMain: '#F8FAFC',
  textMuted: '#94A3B8',
  accent: '#10B981',
  accentSecondary: '#38BDF8',
  borderAlpha: 0.16,
  glassBlurPx: 28,
  glassSaturation: 190,
  surfaceOpacity: 0.72,
  cardRadiusPx: 20,
  ambientGlow: 65
};

export const STUDIO_THEME_PRESETS: CustomThemeConfig[] = [
  DEFAULT_CUSTOM_THEME,
  {
    name: 'Linear Graphite',
    basePreset: 'dark',
    bgPage: '#08090A',
    bgSurface: '#121316',
    bgElevated: '#1C1E22',
    textMain: '#F4F5F8',
    textMuted: '#8A8F98',
    accent: '#5E6AD2',
    accentSecondary: '#38BDF8',
    borderAlpha: 0.14,
    glassBlurPx: 20,
    glassSaturation: 150,
    surfaceOpacity: 0.84,
    cardRadiusPx: 16,
    ambientGlow: 45
  },
  {
    name: 'Cupertino Frost',
    basePreset: 'liquid',
    bgPage: '#071022',
    bgSurface: '#10203B',
    bgElevated: '#1B3156',
    textMain: '#FFFFFF',
    textMuted: '#CBD5E1',
    accent: '#38BDF8',
    accentSecondary: '#34D399',
    borderAlpha: 0.24,
    glassBlurPx: 36,
    glassSaturation: 215,
    surfaceOpacity: 0.56,
    cardRadiusPx: 24,
    ambientGlow: 80
  },
  {
    name: 'Editorial Alabaster',
    basePreset: 'paper',
    bgPage: '#F7F6F2',
    bgSurface: '#FFFFFF',
    bgElevated: '#EFECE6',
    textMain: '#141413',
    textMuted: '#575653',
    accent: '#047857',
    accentSecondary: '#0369A1',
    borderAlpha: 0.12,
    glassBlurPx: 18,
    glassSaturation: 140,
    surfaceOpacity: 0.88,
    cardRadiusPx: 18,
    ambientGlow: 35
  }
];

export const DEFAULT_CMS_DATA: PortfolioCMSData = {
  owner: OWNER_INFO,
  resume: DEFAULT_RESUME_CONFIG,
  projects: PROJECT_DOSSIERS,
  notes: STARTER_NOTES,
  skills: INITIAL_SKILLS,
  zooniverseProjects: INITIAL_ZOONIVERSE_PROJECTS,
  submissions: [
    {
      id: 'msg-demo-1',
      name: 'System Welcome Note',
      email: '6emrulhossain9@gmail.com',
      intent: 'Collaboration',
      message: 'Welcome to your secret Owner Control Center! Any messages submitted through the public Contact form will appear right here in your inbox.',
      createdAt: '2025-04-01 09:00 UTC+6',
      read: false
    }
  ],
  feedbacks: [
    {
      id: 'fb-1',
      name: 'Arif Rahman',
      contact: 'arif.sec@example.com',
      category: 'Recommendation',
      rating: 5,
      message: 'Clear, well-structured SQL injection and Cisco Packet Tracer lab guides. Great attention to least-privilege security.',
      createdAt: '2025-03-18',
      featured: true
    },
    {
      id: 'fb-2',
      name: 'Nadia Islam',
      contact: 'linkedin.com/in/nadia-dev',
      category: 'Feedback',
      rating: 5,
      message: 'Love the interactive IAM analyzer and clean portfolio layout—super easy to navigate.',
      createdAt: '2025-03-29',
      featured: true
    }
  ],
  folioTraining: {
    customInstructions:
      'You are folio, the personal AI guide for Md. Emrul Hossain (@6emrulhossain9). Keep answers concise (2–4 sentences), insightful, and grounded strictly in Emrul’s portfolio data. Mention relevant projects, skills, or pages when helpful.',
    greetingBubbles: [
      "Ask folio anything about Emrul's work.",
      'View or download Emrul’s CV in the Resume tab.',
      'B.Sc. in CSE at Northern University Bangladesh.',
      'Explore AWS Terraform & DevSecOps case studies.'
    ],
    starterPrompts: [
      'Who is Emrul?',
      'What are his top security projects?',
      'Tell me about his AWS & Terraform experience',
      'How can I view his CV or contact him?'
    ],
    knowledgeItems: [
      {
        id: 'fk-1',
        topic: 'Availability & Roles',
        content:
          'Md. Emrul Hossain is currently open to Cloud Security, DevSecOps, and SOC/VAPT internships, junior security roles, and research collaborations (remote or in Dhaka).'
      },
      {
        id: 'fk-2',
        topic: 'Core Security Focus',
        content:
          'Emrul specializes in AWS IAM least-privilege baselines, Terraform Infrastructure-as-Code, GitHub Actions security gates (Gitleaks, Semgrep, Trivy, Checkov), and OWASP Top 10 web vulnerability assessment.'
      },
      {
        id: 'fk-3',
        topic: 'Education & Background',
        content:
          'Emrul is pursuing a B.Sc. in Computer Science & Engineering at Northern University Bangladesh (2023–2027) after completing his HSC in Science at Bera Govt College (2020–2022).'
      },
      {
        id: 'fk-4',
        topic: 'Resume & CV',
        content:
          'You can view Md. Emrul Hossain’s complete Curriculum Vitae directly in the Resume tab and download a standalone copy or print it as a PDF anytime.'
      }
    ]
  },
  adminPasscodeHash: 'sha256:c519c4cdca7611c1e17b57aa6b2aa4f69761f46822cb40427d6bc55074a4db71',
  defaultTheme: 'liquid',
  customTheme: DEFAULT_CUSTOM_THEME
};



