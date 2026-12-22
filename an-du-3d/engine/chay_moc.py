"""Tim cum tu trong moc tung tieng."""
import re, sys, unicodedata
goc = lambda s: re.sub(r"[^\w]", "", unicodedata.normalize("NFC", s).lower())
def tim(tu, cum, lan=1):
    k = [goc(x) for x in cum.split() if goc(x)]; w = [goc(x["w"]) for x in tu]; d = 0
    for i in range(len(w) - len(k) + 1):
        if w[i:i + len(k)] == k:
            d += 1
            if d == lan: return tu[i]["s"], tu[i + len(k) - 1]["e"]
    sys.exit(f"[LOI] Khong thay cum '{cum}' trong loi doc")
