import { setTheme } from '../theme';
import { isTheme } from '../../theme/config';
import { clearLog, clearPlaceholder, closeBar, els, print, updatePrompt } from './dom';
import { currentLang, cwdText, goLang, goTo, resolvePath } from './paths';
import { listEntries, locate, readFile } from './tree';
import { readMoodStrings, readNpStrings, readShellStrings } from './strings';
import {
  WHOAMI,
  runFetchCommand,
  runMoodCommand,
  runNpCommand,
  triggerFakeDeletion,
} from './commands';

type ShellStrings = ReturnType<typeof readShellStrings>;

const WIFE_URL = 'https://www.youtube.com/@zythecreator/videos';

let history: string[] = [];
let historyIndex = 0;

export function historyPrev(current: string): string {
  if (history.length === 0) return current;
  historyIndex = Math.max(0, historyIndex - 1);
  return history[historyIndex] ?? '';
}

export function historyNext(current: string): string {
  if (history.length === 0) return current;
  historyIndex = Math.min(history.length, historyIndex + 1);
  return history[historyIndex] ?? '';
}

export function hasHistory(): boolean {
  return history.length > 0;
}

async function runCd(arg: string, strings: ShellStrings): Promise<void> {
  const parts = arg.trim() ? resolvePath(arg) : [];
  const place = locate(parts);
  if (!place) {
    print(strings.cdNotFound.replace('{path}', arg));
    return;
  }
  if (place.kind === 'section' || place.kind === 'work') {
    const exists = (await listEntries(place)) !== null;
    print((exists ? strings.cdNotDir : strings.cdNotFound).replace('{path}', arg));
    return;
  }
  await goTo(parts);
  updatePrompt();
}

async function runLs(arg: string, strings: ShellStrings): Promise<void> {
  const path = arg.split(/\s+/).filter((word) => !word.startsWith('-')).join(' ');
  const place = locate(resolvePath(path));
  const entries = place && (await listEntries(place));
  if (!entries) print(strings.lsNotFound.replace('{path}', path || '.'));
  else print(entries.length ? entries.join('  ') : strings.lsEmpty);
}

async function runCat(arg: string, strings: ShellStrings): Promise<void> {
  const place = arg.trim() ? locate(resolvePath(arg)) : null;
  if (place?.kind === 'home' || place?.kind === 'blog' || place?.kind === 'works') {
    print(strings.catIsDir.replace('{path}', arg));
    return;
  }
  const text = place && (await readFile(place));
  print(text || strings.catNotFound.replace('{slug}', arg || '?'));
}

export function runCommand(raw: string): void {
  const trimmed = raw.trim();
  if (!trimmed) return;
  print(trimmed, true);
  history.push(trimmed);
  historyIndex = history.length;
  clearPlaceholder();

  const { panel } = els();
  const strings = readShellStrings(panel);
  const npStrings = readNpStrings(panel);
  const moodStrings = readMoodStrings(panel);

  const [cmd, ...rest] = trimmed.split(/\s+/);
  const arg = rest.join(' ');

  switch (cmd.toLowerCase()) {
    case 'help':
      print(strings.help);
      break;
    case 'clear':
      clearLog();
      break;
    case 'whoami':
      print(WHOAMI);
      break;
    case 'cd': {
      if (arg.trim().toLowerCase() === 'wife') {
        window.open(WIFE_URL, '_blank', 'noopener,noreferrer');
        print(strings.wife);
        break;
      }
      void runCd(arg, strings);
      break;
    }
    case 'ls':
      void runLs(arg, strings);
      break;
    case 'cat':
      void runCat(arg, strings);
      break;
    case 'pwd':
      print(cwdText());
      break;
    case 'echo':
      print(arg);
      break;
    case 'fetch':
      runFetchCommand(moodStrings.phaseLabels);
      break;
    case 'np':
    case 'spotify':
      void runNpCommand(npStrings);
      break;
    case 'mood':
      runMoodCommand(moodStrings);
      break;
    case 'rss': {
      const feed = currentLang() === 'fr-fr' ? '/fr-fr/rss.xml' : '/rss.xml';
      print(strings.rss.replace('{path}', feed));
      window.open(feed, '_blank', 'noopener,noreferrer');
      break;
    }
    case 'en':
    case 'fr': {
      const { input } = els();
      if (input) input.disabled = true;
      goLang(cmd.toLowerCase() === 'fr' ? 'fr-fr' : 'en');
      break;
    }
    case 'theme':
      if (isTheme(arg)) {
        setTheme(arg);
        print(strings.themeSet.replace('{theme}', arg));
      } else {
        print(strings.themeUnknown.replace('{theme}', arg || '?'));
      }
      break;
    case 'sudo':
      if (/^rm\s+-rf\s+\/?$/i.test(arg.trim())) {
        triggerFakeDeletion(strings.deleted);
      } else {
        print(strings.sudo);
      }
      break;
    case 'exit':
      closeBar();
      break;
    default:
      print(strings.notFound.replace('{cmd}', cmd));
  }
}
