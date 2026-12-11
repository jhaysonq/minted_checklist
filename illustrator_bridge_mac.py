#!/usr/bin/env python3
"""
Minted Checklist - Local Adobe Illustrator Bridge (macOS)
Listens ONLY on 127.0.0.1:47891 so minted_checklist.html can:
  - Auto-open extracted .ai files in Adobe Illustrator
  - Close active / previous .ai files in Adobe Illustrator
  - Browse for the full DA Proof Directory OS path in 1 click
Uses Python 3 standard library + macOS osascript (zero external dependencies).
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import subprocess
import sys
from datetime import datetime

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 47891
LAST_RESOLVED_BASE_DIR = ""


def log(msg: str) -> None:
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"[{ts}] {msg}", flush=True)


def run_osascript(script: str, timeout: int = 30) -> tuple[int, str, str]:
    try:
        proc = subprocess.run(
            ["osascript", "-e", script],
            capture_output=True,
            text=True,
            timeout=timeout,
        )
        return proc.returncode, proc.stdout.strip(), proc.stderr.strip()
    except Exception as exc:
        return 1, "", str(exc)


def is_illustrator_running() -> bool:
    rc, out, _ = run_osascript(
        'tell application "System Events" to (count of (every process whose bundle identifier is "com.adobe.illustrator")) > 0'
    )
    if rc == 0 and out.lower() == "true":
        return True
    rc2, out2, _ = run_osascript(
        'tell application "System Events" to (name of processes) contains "Adobe Illustrator"'
    )
    return rc2 == 0 and out2.lower() == "true"


def escape_applescript_str(s: str) -> str:
    return s.replace("\\", "\\\\").replace('"', '\\"').replace("\r", "").replace("\n", "\\n")


def escape_js_str(s: str) -> str:
    return s.replace("\\", "/").replace("'", "\\'").replace("\r", "").replace("\n", "\\n")


def run_illustrator_js(js_code: str, launch_if_closed: bool = False) -> tuple[bool, str]:
    if not launch_if_closed and not is_illustrator_running():
        return False, "Adobe Illustrator is not running."
    escaped = escape_applescript_str(js_code)
    script = f'tell application id "com.adobe.illustrator" to do javascript "{escaped}"'
    rc, out, err = run_osascript(script, timeout=60)
    return (rc == 0), (out if rc == 0 else err)


def get_open_docs() -> list[str]:
    if not is_illustrator_running():
        return []
    ok, out = run_illustrator_js(
        'var n=[]; for(var i=0;i<app.documents.length;i++){n.push(app.documents[i].name);} n.join("||");',
        launch_if_closed=False,
    )
    if not ok or not out:
        return []
    return [x for x in out.split("||") if x]


def close_illustrator_docs(scope: str = "active", save_mode: str = "prompt") -> int:
    if not is_illustrator_running():
        return 0

    save_opt = "SaveOptions.PROMPTTOSAVECHANGES"
    if save_mode == "save":
        save_opt = "SaveOptions.SAVECHANGES"
    elif save_mode == "discard":
        save_opt = "SaveOptions.DONOTSAVECHANGES"

    if scope == "all":
        js = (
            "(function(){var c=0;var p=app.userInteractionLevel;"
            f'if("{save_mode}"!=="prompt"){{app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;}}'
            "try{for(var i=app.documents.length-1;i>=0;i--){"
            f"try{{app.documents[i].close({save_opt});c++;}}catch(e){{}}"
            "}}finally{app.userInteractionLevel=p;}return String(c);})();"
        )
    else:
        js = (
            "(function(){if(app.documents.length===0)return '0';var p=app.userInteractionLevel;"
            f'if("{save_mode}"!=="prompt"){{app.userInteractionLevel=UserInteractionLevel.DONTDISPLAYALERTS;}}'
            f"try{{app.activeDocument.close({save_opt});return '1';}}catch(e){{return '0';}}"
            "finally{app.userInteractionLevel=p;}})();"
        )

    ok, out = run_illustrator_js(js, launch_if_closed=False)
    if not ok:
        return 0
    try:
        return int(out.strip())
    except ValueError:
        return 0


def resolve_safe_ai_path(base_dir: str, proof_dir_name: str, rel_path: str):
    global LAST_RESOLVED_BASE_DIR
    if not rel_path or not rel_path.lower().endswith(".ai"):
        return None
    norm_rel = rel_path.replace("\\", "/").lstrip("/")
    if ".." in norm_rel.split("/"):
        return None

    candidates = []
    if base_dir:
        candidates.append(os.path.expanduser(base_dir.rstrip("/\\")))
    if LAST_RESOLVED_BASE_DIR:
        candidates.append(LAST_RESOLVED_BASE_DIR)

    if proof_dir_name:
        home = os.path.expanduser("~")
        roots = [
            os.path.join(home, "Desktop"),
            os.path.join(home, "Documents"),
            os.path.join(home, "Downloads"),
            os.path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs", "Desktop"),
            os.path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs", "Documents"),
            home,
        ]
        for r in roots:
            candidates.append(os.path.join(r, proof_dir_name))

    seen = set()
    for base in candidates:
        if not base or base in seen:
            continue
        seen.add(base)
        if not os.path.isdir(base):
            continue
        full = os.path.join(base, norm_rel)
        if os.path.isfile(full):
            LAST_RESOLVED_BASE_DIR = base
            return full, base
    return None


def pick_folder_dialog() -> str | None:
    rc, out, _ = run_osascript(
        'POSIX path of (choose folder with prompt "Select your DA Proof Directory (destination folder for extracted .ai files)")',
        timeout=120,
    )
    if rc == 0 and out:
        return out.rstrip("/")
    return None


class BridgeHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return  # suppress default verbose access logs

    def send_json(self, status_code: int, payload=None):
        self.send_response(status_code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        if status_code == 204 or payload is None:
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        data = json.dumps(payload).encode("utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8", errors="replace")
        try:
            return json.loads(raw) if raw.strip() else {}
        except Exception:
            return {}

    def do_OPTIONS(self):
        self.send_json(204, None)

    def do_GET(self):
        path = self.path.split("?")[0].lower()
        if path == "/status":
            running = is_illustrator_running()
            docs = get_open_docs() if running else []
            self.send_json(
                200,
                {
                    "ok": True,
                    "version": "1.0",
                    "platform": "macos",
                    "illustratorRunning": running,
                    "openDocs": docs,
                    "lastBaseDir": LAST_RESOLVED_BASE_DIR,
                },
            )
            return
        self.send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self):
        global LAST_RESOLVED_BASE_DIR
        path = self.path.split("?")[0].lower()
        body = self.read_json()

        if path == "/pick-folder":
            log("Opening native macOS folder picker...")
            picked = pick_folder_dialog()
            if picked:
                LAST_RESOLVED_BASE_DIR = picked
                log(f"  -> Selected: {picked}")
                self.send_json(200, {"ok": True, "path": picked})
            else:
                self.send_json(200, {"ok": False, "cancelled": True})
            return

        if path == "/close-ai":
            scope = str(body.get("scope") or "active")
            save_mode = str(body.get("saveMode") or "prompt")
            if not is_illustrator_running():
                self.send_json(
                    200,
                    {
                        "ok": True,
                        "closed": 0,
                        "openDocs": [],
                        "message": "Adobe Illustrator is not running.",
                    },
                )
                return
            closed = close_illustrator_docs(scope=scope, save_mode=save_mode)
            remaining = get_open_docs()
            log(f"Closed {closed} .ai document(s) (scope={scope}, saveMode={save_mode}).")
            self.send_json(200, {"ok": True, "closed": closed, "openDocs": remaining})
            return

        if path == "/open-ai":
            base_dir = str(body.get("baseDir") or "")
            proof_dir_name = str(body.get("proofDirName") or "")
            close_prev = bool(body.get("closePrevious"))
            save_mode = str(body.get("saveMode") or "prompt")
            rel_paths = body.get("relativePaths") or []

            resolved_files = []
            resolved_base = base_dir
            errors = []
            for rp in rel_paths:
                found = resolve_safe_ai_path(base_dir, proof_dir_name, str(rp))
                if found:
                    resolved_files.append(found[0])
                    resolved_base = found[1]
                else:
                    errors.append(
                        f"Could not locate file on disk: {rp} (set full DA Proof Directory path in Folder Settings)"
                    )

            closed = 0
            opened = []
            if resolved_files:
                if close_prev and is_illustrator_running():
                    closed = close_illustrator_docs(scope="all", save_mode=save_mode)

                for full_path in resolved_files:
                    js_path = escape_js_str(full_path)
                    ok, err = run_illustrator_js(
                        f"app.open(new File('{js_path}'));",
                        launch_if_closed=True,
                    )
                    if ok:
                        opened.append(os.path.basename(full_path))
                        log(f"Opened in Illustrator: {full_path}")
                    else:
                        # Fallback to macOS `open -b com.adobe.illustrator`
                        proc = subprocess.run(
                            ["open", "-b", "com.adobe.illustrator", full_path],
                            capture_output=True,
                            text=True,
                        )
                        if proc.returncode == 0:
                            opened.append(os.path.basename(full_path))
                            log(f"Opened via macOS LaunchServices: {full_path}")
                        else:
                            errors.append(f"Failed to open {full_path}: {err or proc.stderr.strip()}")

                # Bring Illustrator to the front
                run_osascript('tell application id "com.adobe.illustrator" to activate')

            self.send_json(
                200,
                {
                    "ok": len(opened) > 0,
                    "opened": opened,
                    "closed": closed,
                    "resolvedBaseDir": resolved_base,
                    "openDocs": get_open_docs(),
                    "errors": errors,
                },
            )
            return

        self.send_json(404, {"ok": False, "error": "Not found"})


def main():
    print("============================================================")
    print("  Minted Checklist - Local Illustrator Bridge (macOS)")
    print("============================================================")
    print(f"  Listening on : http://127.0.0.1:{PORT}/ (localhost only)")
    print("  Keep this window open while using minted_checklist.html.")
    print("  Press Ctrl+C to stop.\n", flush=True)
    server = HTTPServer(("127.0.0.1", PORT), BridgeHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nBridge stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
