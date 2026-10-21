export interface TerminalResponse {
  type: 'output' | 'error' | 'success' | 'info';
  lines: string[];
  action?: 'theme' | 'navigate' | 'close' | 'clear' | 'hire' | 'admin';
  payload?: string;
}

export function executeCommand(
  rawInput: string,
  adminPasscode: string = '6emrulhossain9'
): TerminalResponse {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { type: 'output', lines: [''] };
  }

  // Silent secret code check: if the user enters the exact secret passcode directly
  if (trimmed === adminPasscode || trimmed === '6emrulhossain9') {
    return {
      type: 'success',
      lines: ['[SESSION AUTHENTICATED]', 'Opening control center...'],
      action: 'admin'
    };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  // Also allow `admin <passcode>` or `sudo <passcode>` only when the exact secret code is supplied
  if (
    (cmd === 'admin' || cmd === 'sudo') &&
    args.length > 0 &&
    (args[0] === adminPasscode ||
      args[0] === '6emrulhossain9' ||
      (args[0] === 'admin' && (args[1] === adminPasscode || args[1] === '6emrulhossain9')))
  ) {
    return {
      type: 'success',
      lines: ['[SESSION AUTHENTICATED]', 'Opening control center...'],
      action: 'admin'
    };
  }

  switch (cmd) {
    case 'help':
      return {
        type: 'info',
        lines: [
          'EMRUL HOSSAIN // PORTFOLIO SHELL',
          'Available commands:',
          '  help                  - List available commands',
          '  whoami                - Display identity & academic summary',
          '  socials               - List verified @6emrulhossain9 links',
          '  ls [work|notes|labs]  - List projects, writeups, or research labs',
          '  cat <about|security>  - Read concise bio or security posture',
          '  theme <dark|paper|hc> - Switch display theme',
          '  sudo hire-me          - Open direct contact & feedback page',
          '  clear                 - Clear terminal output',
          '  exit                  - Close terminal'
        ]
      };

    case 'whoami':
      return {
        type: 'success',
        lines: [
          'NAME:       Md. Emrul Hossain (@6emrulhossain9)',
          'ROLE:       Cybersecurity Practitioner · CSE Student (TryHackMe Top 6%)',
          'EDUCATION:  B.Sc. in CSE, Northern University Bangladesh (2023–2027)',
          'LOCATION:   Dhaka, Bangladesh (UTC+06:00)',
          'FOCUS:      AWS Cloud Security, Terraform IaC, DevSecOps CI/CD, Web VAPT'
        ]
      };

    case 'socials':
    case 'links':
      return {
        type: 'output',
        lines: [
          'VERIFIED PROFILES (@6emrulhossain9):',
          '  GitHub:      https://github.com/6emrulhossain9',
          '  LinkedIn:    https://www.linkedin.com/in/6emrulhossain9',
          '  TryHackMe:   https://tryhackme.com/p/6emrulhossain9 (Top 6%)',
          '  YouTube:     https://www.youtube.com/@6emrulhossain9',
          '  Medium:      https://medium.com/@6emrulhossain9',
          '  Zooniverse:  https://www.zooniverse.org/users/6emrulhossain9',
          '  Bluesky:     https://bsky.app/profile/6emrulhossain9.bsky.social'
        ]
      };

    case 'ls': {
      const target = args[0]?.toLowerCase();
      if (target === 'notes') {
        return {
          type: 'output',
          lines: [
            '[WRITEUPS & TUTORIALS]',
            '- tryhackme-sql-injection-lab-walkthrough',
            '- cisco-packet-tracer-multi-router-guide',
            '- first-100-tryhackme-rooms',
            '- iam-cloud-security-foundations',
            '- ci-pipeline-security-checks'
          ]
        };
      }
      if (target === 'labs' || target === 'zooniverse') {
        return {
          type: 'output',
          lines: [
            '[LABS & CITIZEN SCIENCE]',
            '- AWS IAM Least-Privilege Policy Analyzer',
            '- Planet Hunters TESS',
            '- Bursts from Space',
            '- Baby Star Search',
            '- HumBug Acoustic Surveillance'
          ]
        };
      }
      return {
        type: 'output',
        lines: [
          '[PROJECTS]',
          '- aws-secure-baseline-terraform',
          '- web-app-vapt-lab',
          '- cisco-packet-tracer-multi-router',
          '- secure-cicd-github-actions',
          '- docker-container-hardening',
          '- mastercard-cybersecurity-simulation'
        ]
      };
    }

    case 'cat': {
      const target = args[0]?.toLowerCase();
      if (!target) {
        return {
          type: 'error',
          lines: ['Usage: cat <about|security>']
        };
      }
      if (target === 'about' || target === 'manifesto') {
        return {
          type: 'output',
          lines: [
            'Md. Emrul Hossain (@6emrulhossain9)',
            'CSE student at Northern University Bangladesh & TryHackMe Top 6% practitioner.',
            'Building least-privilege cloud baselines and automated DevSecOps pipelines.'
          ]
        };
      }
      if (target === 'security') {
        return {
          type: 'output',
          lines: [
            'SECURITY POSTURE:',
            '- Strict CSP headers & zero third-party ad/tracking scripts',
            '- Anti-scraping email protection & rate-limited forms',
            '- PGP Key ID: 0x9E7F4C82A13D05B7'
          ]
        };
      }
      return {
        type: 'error',
        lines: [`cat: ${target}: No such file. Try: cat about`]
      };
    }

    case 'theme': {
      const mode = args[0]?.toLowerCase();
      if (mode === 'dark' || mode === 'paper' || mode === 'hc' || mode === 'light') {
        const normalized = mode === 'light' ? 'paper' : mode;
        return {
          type: 'success',
          lines: [`Theme updated to [${normalized.toUpperCase()}].`],
          action: 'theme',
          payload: normalized
        };
      }
      return {
        type: 'error',
        lines: ['Usage: theme <dark|paper|hc>']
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
