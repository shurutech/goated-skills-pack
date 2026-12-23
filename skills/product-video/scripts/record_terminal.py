#!/usr/bin/env python3
r"""Drive a real terminal program and save exactly what it printed, with times.

  python3 record_terminal.py steps.json cast.json [--cols 74] [--rows 23] [--mask FROM=TO] -- command args...

steps.json: {"dismiss": [{"if": "regex", "key": "esc"}],
             "steps": [{"wait": "Name\\?", "timeout": 60}, {"type": "hello"}, {"key": "enter"},
                       {"pause": 2}, {"mark": "asked"}]}
"wait" sees text printed since the last type or key step, with colours removed and spaces
possibly missing, so write \\s* between words. A wait that times out stops the recording.
"dismiss" is checked while waiting and before every typed character.
"mark" notes the time under a name; use the printed marks to plan the clip.
--mask replaces private text and saves nothing if it still finds any, ignoring colours and spaces.
Text drawn out of order can slip through, so look at the frames too. Keys: enter esc up down left right
tab space ctrl-c. macOS and Linux only."""
import argparse, codecs, fcntl, json, os, pty, re, select, shutil, signal, struct, sys, termios, time

KEYS = {"enter": b"\r", "esc": b"\x1b", "up": b"\x1b[A", "down": b"\x1b[B", "right": b"\x1b[C", "left": b"\x1b[D", "tab": b"\t", "space": b" ", "ctrl-c": b"\x03"}
ANSI = re.compile(r"\x1b\[[0-9;?<>=]*[ -/]*[@-~]|\x1b\].*?(?:\x07|\x1b\\)|\x1b[()][A-Z0-9]|\x1b[78=>]")
WINDOW = 20000  # characters searched on each check, so long runs stay fast

def mask(cast, pairs):
    """Replace text even when it is split over pieces. Returns the new cast and what is still visible."""
    for old, new in pairs:
        joined = "".join(s for _, s in cast); out = []; at = 0
        spans = [m.span() for m in re.finditer(re.escape(old), joined)]
        for t, s in cast:
            end = at + len(s); keep = ""; pos = at
            for a, b in spans:
                if b <= pos or a >= end: continue
                if a >= pos: keep += joined[pos:a] + new
                pos = min(b, end)
            out.append([t, keep + joined[pos:end]]); at = end
        cast = out
    # programs often move the cursor instead of printing a space, so compare without any spaces
    squash = lambda s: re.sub(r"\s", "", s)
    plain = squash(ANSI.sub("", "".join(s for _, s in cast)))
    return cast, [old for old, _ in pairs if (squash(old) or old) in plain]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("steps"); ap.add_argument("out")
    ap.add_argument("--cols", type=int, default=74); ap.add_argument("--rows", type=int, default=23)
    ap.add_argument("--mask", action="append", default=[], help="FROM=TO, for example $HOME=~")
    args = sys.argv[1:]; cut = args.index("--") if "--" in args else len(args)
    a = ap.parse_args(args[:cut]); cmd = args[cut + 1:]
    if not cmd: ap.error("put the command after --")
    if not shutil.which(cmd[0]): ap.error(f"no such command: {cmd[0]}")
    pairs = [m.split("=", 1) for m in a.mask]
    if any(len(p) != 2 or not p[0] for p in pairs): ap.error("--mask needs FROM=TO")
    with open(a.steps) as f: plan = json.load(f)
    steps, popups = plan["steps"], plan.get("dismiss", [])
    for s in steps:
        if len({"wait", "type", "key", "pause", "mark"} & set(s)) != 1: ap.error(f"unknown step: {s}")
    for k in [s["key"] for s in steps if "key" in s] + [d["key"] for d in popups]:
        if k not in KEYS: ap.error(f"unknown key: {k}. Use one of: {' '.join(KEYS)}")

    cast, marks, raw, code = [], {}, "", 0
    pid, fd = pty.fork()
    if pid == 0:
        time.sleep(0.2)  # let the parent set the window size first
        os.environ.update(TERM="xterm-256color", COLORTERM="truecolor"); os.execvp(cmd[0], cmd)
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", a.rows, a.cols, 0, 0))
    t0, dec, alive = time.time(), codecs.getincrementaldecoder("utf8")("replace"), True
    here = checked = 0
    def now(): return round(time.time() - t0, 3)
    def seen(start): return ANSI.sub("", raw[max(start, len(raw) - WINDOW):])
    def send(b):
        nonlocal alive
        try: os.write(fd, b)
        except OSError: alive = False
    def pump(sec, until=None):
        nonlocal raw, alive
        end = time.time() + sec
        while time.time() < end and alive:
            if select.select([fd], [], [], 0.05)[0]:
                try: data = os.read(fd, 65536)
                except OSError: data = b""
                if not data: alive = False; break
                s = dec.decode(data); cast.append([now(), s]); raw += s
            if until and re.search(until, seen(here)): return True
        return bool(until and re.search(until, seen(here)))
    def dismiss():
        nonlocal checked
        for d in popups:
            if re.search(d["if"], seen(checked)):
                send(KEYS[d["key"]]); pump(1.5); checked = len(raw); print("dismissed:", d["if"])
    try:
        for n, s in enumerate(steps, 1):
            if "wait" in s:
                end = time.time() + s.get("timeout", 60); ok = pump(0, s["wait"])
                while not ok and alive and time.time() < end:
                    ok = pump(min(0.5, max(0.05, end - time.time())), s["wait"])
                    if not ok: dismiss()
                if not ok: print(f"step {n}: never saw {s['wait']!r}" + ("" if alive else " (the program ended)")); code = 1; break
            elif "type" in s:
                here = len(raw)
                for c in s["type"]: dismiss(); send(c.encode()); pump(s.get("gap", 0.05))
            elif "key" in s: dismiss(); here = len(raw); send(KEYS[s["key"]]); pump(0.1)
            elif "pause" in s: pump(s["pause"])
            else: marks[s["mark"]] = now()
            if not alive and any("type" in x or "key" in x for x in steps[n - 1:]): print(f"step {n}: the program ended early"); code = 1; break
    finally:
        try: os.close(fd)
        except OSError: pass
        for sig in (signal.SIGTERM, signal.SIGKILL):  # the program must not outlive the recording
            try: os.killpg(pid, sig)
            except (ProcessLookupError, PermissionError): pass
            time.sleep(0.2)
        try: os.waitpid(pid, 0)
        except ChildProcessError: pass
        clean, left = mask(cast, pairs)
        if left: print("NOT SAVED, still readable after masking:", ", ".join(left)); code = 2
        else:
            with open(a.out, "w") as f: json.dump({"cols": a.cols, "rows": a.rows, "marks": marks, "out": clean}, f)
            print(f"{now()} s, {len(cast)} pieces, marks {marks}")
    return code

if __name__ == "__main__": sys.exit(main())
