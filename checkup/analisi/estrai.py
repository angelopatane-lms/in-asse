#!/usr/bin/env python3
"""Legge le risposte del check-up da Typeform (modulo oVz9RL4v).

Uso:
  python3 checkup/analisi/estrai.py elenco            # ultime risposte: id, data, azienda
  python3 checkup/analisi/estrai.py risposta <id>     # domande e risposte in ordine, con i numeri letti

Le chiamate passano dal proxy della sessione, che aggiunge la chiave di Typeform.
"""
import json, re, subprocess, sys

FORM = "oVz9RL4v"
API = "https://api.typeform.com"


def get(path):
    out = subprocess.run(["curl", "-sf", API + path], capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit(f"Errore nel leggere {path} (curl {out.returncode})")
    return json.loads(out.stdout)


def numero(t):
    """Prova a leggere un importo o un numero da una risposta libera. None se non è un numero."""
    if t is None:
        return None
    if isinstance(t, (int, float)):
        return float(t)
    s = str(t).lower().replace("€", "").replace("euro", "").strip()
    if not s or "non lo so" in s or "non saprei" in s:
        return None
    m = re.fullmatch(r"(-?)\s*([\d.,]+)\s*(k|mila|m|mln|milioni|%)?", s)
    if not m:
        return None
    seg, cifre, suf = m.groups()
    if re.fullmatch(r"\d{1,3}(\.\d{3})+(,\d+)?", cifre):
        cifre = cifre.replace(".", "").replace(",", ".")
    elif re.fullmatch(r"\d{1,3}(,\d{3})+(\.\d+)?", cifre):
        cifre = cifre.replace(",", "")
    else:
        cifre = cifre.replace(",", ".")
    try:
        v = float(cifre)
    except ValueError:
        return None
    v *= {"k": 1e3, "mila": 1e3, "m": 1e6, "mln": 1e6, "milioni": 1e6}.get(suf or "", 1)
    return -v if seg else v


def valore(a):
    t = a["type"]
    if t == "choice":
        return a["choice"].get("label") or a["choice"].get("other")
    if t == "choices":
        c = a["choices"]
        return ", ".join(c.get("labels", []) + ([c["other"]] if c.get("other") else []))
    if t == "file_url":
        return a.get("file_url")
    for k in ("text", "number", "email", "phone_number", "url", "date", "boolean"):
        if k in a:
            return a[k]
    return None


def elenco():
    r = get(f"/forms/{FORM}/responses?page_size=50&sort=submitted_at,desc&completed=true")
    d = get(f"/forms/{FORM}")
    ref_id = {f["ref"]: f["id"] for f in d["fields"]}
    for it in r["items"]:
        az = next((a.get("text") for a in it.get("answers") or [] if a["field"]["id"] == ref_id.get("c_1_1")), "?")
        print(it["response_id"], it.get("submitted_at"), az, sep="\t")


def risposta(rid):
    d = get(f"/forms/{FORM}")
    r = get(f"/forms/{FORM}/responses?included_response_ids={rid}")
    if not r["items"]:
        sys.exit("Risposta non trovata: " + rid)
    it = r["items"][0]
    ans = {a["field"]["id"]: a for a in it.get("answers") or []}
    print(f"# Risposta {rid} – inviata il {it.get('submitted_at')}\n")
    titolo = None
    for f in d["fields"]:
        if f["type"] == "statement":
            titolo = f["title"]
            continue
        a = ans.get(f["id"])
        if a is None:
            continue
        if titolo:
            print(f"\n## {titolo}\n")
            titolo = None
        v = valore(a)
        n = numero(v) if f["type"] in ("short_text", "number") else None
        extra = f"   [numero letto: {n:,.0f}]".replace(",", ".") if n is not None and abs(n) >= 100 else (f"   [numero letto: {n:g}]" if n is not None else "")
        print(f"- **{f['title']}** ({f['ref']}): {v}{extra}")
    files = [a for a in ans.values() if a["type"] == "file_url"]
    if files:
        print("\n## File caricati\n")
        for a in files:
            print("-", a["file_url"])


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "elenco":
        elenco()
    elif len(sys.argv) == 3 and sys.argv[1] == "risposta":
        risposta(sys.argv[2])
    else:
        print(__doc__)
