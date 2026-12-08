// Close a test's headless Chrome however the test ends: normal end, process.exit on failure,
// an uncaught error, or Ctrl-C. Killing only the spawned process can leave the browser and its
// helpers running, so this also kills every process that uses the test's own profile folder.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const open = new Set();
let hooked = false;

function kill({ proc, profile, removeProfile }) {
  try { proc.kill('SIGKILL'); } catch {}
  try { execFileSync('pkill', ['-9', '-f', `--user-data-dir=${profile}`], { stdio: 'ignore' }); } catch {}
  if (removeProfile) try { rmSync(profile, { recursive: true, force: true }); } catch {}
}

// Register a browser. Returns close(), which a test may call early; the exit hook covers everything else.
export function closeOnExit(proc, profile, { removeProfile = true } = {}) {
  const entry = { proc, profile, removeProfile };
  open.add(entry);
  if (!hooked) {
    hooked = true;
    process.on('exit', () => { for (const e of open) kill(e); });
    for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(130));
  }
  return () => { open.delete(entry); kill(entry); };
}
