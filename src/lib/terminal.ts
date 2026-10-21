import type { PortfolioCMSData } from '../types/index.ts';
import { DEFAULT_CMS_DATA } from '../data/portfolioData.ts';
import { verifyPasscode } from './validation.ts';

export interface TerminalResponse {
  type: 'output' | 'error' | 'success' | 'info';
  lines: string[];
  action?: 'theme' | 'navigate' | 'close' | 'clear' | 'hire' | 'admin' | 'resume';
  payload?: string;
}

export function executeCommand(
  rawInput: string,
  adminPasscodeHash: string = DEFAULT_CMS_DATA.adminPasscodeHash,
  cmsData: PortfolioCMSData = DEFAULT_CMS_DATA
): TerminalResponse {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { type: 'output', lines: [''] };
  }

  // Silent secret code check: verifies strictly against the active adminPasscodeHash.
  // Once updated by the owner, any previous secret code is permanently invalidated.
  if (verifyPasscode(trimmed, adminPasscodeHash)) {
    return {
      type: 'success',
      lines: ['[SESSION AUTHENTICATED]', 'Opening control center...'],
      action: 'admin'
    };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  if (
    (cmd === 'admin' || cmd === 'sudo') &&
    args.length > 0 &&
    (verifyPasscode(args[0], adminPasscodeHash) ||
      (args[0] === 'admin' && args[1] ? verifyPasscode(args[1], adminPasscodeHash) : false))
  ) {
    return {
      type: 'success',
      lines: ['[SESSION AUTHENTICATED]', 'Opening control center...'],
      action: 'admin'
    };
  }

  const { owner, projects, notes, skills, zooniverseProjects, resume } = cmsData;

  switch (cmd) {
    case 'help':
      return {
        type: 'info',
        lines: [
          `${owner.name.toUpperCase()} — PORTFOLIO SHELL`,
          'Available commands:',
          '  help                               - List available commands',
          '  whoami                             - Display live identity & academic summary',
          '  resume / cv                        - Open interactive Resume & CV viewer',
          '  socials                            - List verified profile links',
          '  ls [work|notes|labs|skills]        - List live projects, writeups, or skills',
          '  cat <about|resume|security>        - Read live bio, CV summary, or security posture',
          '  theme <liquid|dark|paper|custom>   - Switch display theme',
          '  sudo hire-me                       - Open direct contact & feedback page',
          '  clear                              - Clear terminal output',
          '  exit                               - Close terminal'
        ]
      };

    case 'whoami': {
      const primaryEdu = owner.education[0];
      return {
        type: 'success',
        lines: [
          `NAME:       ${owner.name} (@${owner.handle})`,
          `HEADLINE:   ${owner.headline}`,
          `EDUCATION:  ${primaryEdu ? `${primaryEdu.degree}, ${primaryEdu.institution} (${primaryEdu.period})` : 'B.Sc. in CSE'}`,
          `LOCATION:   ${owner.location} (${owner.timezone})`,
          `FOCUS:      ${owner.positioning}`
        ]
      };
    }

    case 'resume':
    case 'cv':
      return {
        type: 'success',
        lines: [
          `Opening ${resume.title}...`,
          `Target Role: ${resume.targetRole}`,
          `Status: ${resume.availability}`
        ],
        action: 'resume'
      };

    case 'socials':
    case 'links':
      return {
        type: 'output',
        lines: [
          `VERIFIED PROFILES (@${owner.handle}):`,
          `  GitHub:      ${owner.githubUrl}`,
          `  LinkedIn:    ${owner.linkedinUrl}`,
          `  TryHackMe:   ${owner.tryhackmeUrl}`,
          `  YouTube:     ${owner.youtubeUrl}`,
          `  Medium:      ${owner.mediumUrl}`,
          `  Zooniverse:  ${owner.zooniverseUrl}`,
          `  Bluesky:     ${owner.blueskyUrl}`
        ]
      };

    case 'ls': {
      const target = args[0]?.toLowerCase();
      if (target === 'notes') {
        return {
          type: 'output',
          lines: [
            `[WRITEUPS & TUTORIALS (${notes.length})]`,
            ...notes.map(n => `- ${n.slug} (${n.date})`)
          ]
        };
      }
      if (target === 'labs' || target === 'zooniverse') {
        return {
          type: 'output',
          lines: [
            `[LABS & CITIZEN SCIENCE (${zooniverseProjects.length + 1})]`,
            '- AWS IAM Least-Privilege Policy Analyzer',
            ...zooniverseProjects.map(z => `- ${z.name} (${z.discipline})`)
          ]
        };
      }
      if (target === 'skills') {
        return {
          type: 'output',
          lines: [
            `[TECHNICAL SKILLS (${skills.length})]`,
            ...skills.map(s => `- ${s.area} [${s.level}]`)
          ]
        };
      }
      return {
        type: 'output',
        lines: [
          `[PROJECTS (${projects.length})]`,
          ...projects.map(p => `- ${p.slug} (${p.domain} · ${p.year})`)
        ]
      };
    }

    case 'cat': {
      const target = args[0]?.toLowerCase();
      if (!target) {
        return {
          type: 'error',
          lines: ['Usage: cat <about|resume|security>']
        };
      }
      if (target === 'about' || target === 'manifesto') {
        return {
          type: 'output',
          lines: [
            `${owner.name} (@${owner.handle})`,
            ...owner.bioParagraphs
          ]
        };
      }
      if (target === 'resume' || target === 'cv') {
        return {
          type: 'output',
          lines: [
            `${resume.title} (${resume.lastUpdated})`,
            `Role Focus: ${resume.targetRole}`,
            `Summary: ${resume.summary}`,
            ...resume.highlights.map(h => `• ${h}`)
          ]
        };
      }
      if (target === 'security') {
        return {
          type: 'output',
          lines: [
            'SECURITY POSTURE:',
            '- Salted SHA-256 cryptographic authentication & constant-time verification',
            '- Strict CSP headers, URL sanitization & zero third-party ad/tracking scripts',
            '- Anti-scraping email protection & rate-limited forms',
            `- PGP Key ID: ${owner.pgpKeyId}`
          ]
        };
      }
      return {
        type: 'error',
        lines: [`cat: ${target}: No such file. Try: cat about | cat resume | cat security`]
      };
    }

    case 'theme': {
      const mode = args[0]?.toLowerCase();
      if (
        mode === 'liquid' ||
        mode === 'glass' ||
        mode === 'dark' ||
        mode === 'paper' ||
        mode === 'light' ||
        mode === 'custom'
      ) {
        const normalized =
          mode === 'light' ? 'paper' : mode === 'glass' ? 'liquid' : mode;
        return {
          type: 'success',
          lines: [`Theme updated to [${normalized.toUpperCase()}].`],
          action: 'theme',
          payload: normalized
        };
      }
      return {
        type: 'error',
        lines: ['Usage: theme <liquid|dark|paper|custom>']
      };
    }

    case 'nmap':
      return {
        type: 'output',
        lines: [
          'Starting Nmap 7.94 ( https://nmap.org )',
          'Nmap scan report for localhost (127.0.0.1)',
          'Host is up (0.000040s latency).',
          'PORT    STATE SERVICE  VERSION',
          '443/tcp open  ssl/http TLS 1.3'
        ]
      };

    case 'sudo': {
      const sub = args[0]?.toLowerCase();
      if (sub === 'hire-me' || sub === 'hire') {
        return {
          type: 'success',
          lines: ['Routing to Contact & Feedback channel...'],
          action: 'hire'
        };
      }
      return {
        type: 'error',
        lines: ['Usage: sudo hire-me']
      };
    }

    case 'clear':
      return {
        type: 'output',
        lines: [],
        action: 'clear'
      };

    case 'exit':
    case 'quit':
      return {
        type: 'info',
        lines: ['Closing terminal session...'],
        action: 'close'
      };

    default:
      return {
        type: 'error',
        lines: [`Command not found: "${cmd}". Type "help" for available commands.`]
      };
  }
}
