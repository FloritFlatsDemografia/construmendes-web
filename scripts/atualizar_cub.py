"""Atualiza data/cub.json com a tabela CUB/m² mais recente do Sinduscon-PR.

Roda toda semana pelo GitHub Actions (.github/workflows/cub.yml).
Se não encontrar uma tabela nova ou se os números não fizerem sentido,
mantém os valores atuais e só registra a data da verificação.
"""
import io
import json
import re
import sys
import urllib.request
from datetime import date
from pathlib import Path

ARQ = Path(__file__).resolve().parent.parent / "data" / "cub.json"
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
         "agosto", "setembro", "outubro", "novembro", "dezembro"]
NUM = r"(\d{1,2}\.\d{3},\d{2})"


def para_float(s):
    return float(s.replace(".", "").replace(",", "."))


def extrair(texto):
    """Lê os valores de R-1 (baixo/normal/alto), CSL-8 (normal/alto) e GI."""
    t = re.sub(r"\s+", " ", texto)
    r1 = [para_float(v) for v in re.findall(r"\bR-1 " + NUM, t)]
    csl = [para_float(v) for v in re.findall(r"\bCSL-8 " + NUM, t)]
    gi = [para_float(v) for v in re.findall(r"\bGI " + NUM, t)]
    if len(r1) < 3 or len(csl) < 2 or not gi:
        raise ValueError(f"valores não encontrados (R-1={r1}, CSL-8={csl}, GI={gi})")
    v = {"res": {"baixo": r1[0], "normal": r1[1], "alto": r1[2]},
         "com": {"normal": csl[0], "alto": csl[1]},
         "gal": {"unico": gi[0]}}
    # Conferências de sanidade: faixa plausível e ordem dos padrões
    todos = r1[:3] + csl[:2] + gi[:1]
    if not all(800 < x < 15000 for x in todos):
        raise ValueError(f"valores fora da faixa esperada: {todos}")
    if not (r1[0] < r1[1] < r1[2] and csl[0] < csl[1]):
        raise ValueError(f"ordem dos padrões inesperada: R-1={r1[:3]} CSL-8={csl[:2]}")
    return v


def baixar_pdf(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (construmendes-web CUB bot)"})
    with urllib.request.urlopen(req, timeout=30) as r:
        if r.status != 200:
            raise IOError(r.status)
        return r.read()


def candidatos(hoje):
    """Meses de referência recentes (do mais novo ao mais antigo) e URLs prováveis."""
    for atras in range(0, 4):
        m = hoje.month - atras
        a = hoje.year
        while m <= 0:
            m += 12
            a -= 1
        for pasta_atraso in (1, 0, 2):
            pm, pa = m + pasta_atraso, a
            if pm > 12:
                pm -= 12
                pa += 1
            url = (f"https://sindusconpr.com.br/wp-content/uploads/"
                   f"{pa}/{pm:02d}/{a}-{m}-Tabela-CUB-m2.pdf")
            yield a, m, url


def main():
    from pypdf import PdfReader

    atual = json.loads(ARQ.read_text(encoding="utf-8"))
    hoje = date.today()
    novo = None
    for a, m, url in candidatos(hoje):
        try:
            pdf = baixar_pdf(url)
        except Exception:
            continue
        texto = "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(pdf)).pages)
        try:
            valores = extrair(texto)
        except ValueError as e:
            print(f"Tabela encontrada mas não lida ({url}): {e}", file=sys.stderr)
            continue
        novo = {"ano": a, "mes": m, "ref": f"{MESES[m - 1]}/{a}", "fonte": url, "valores": valores}
        break

    if novo and (novo["ano"], novo["mes"]) >= (atual["ano"], atual["mes"]):
        atual.update(novo)
        print(f"CUB/PR atualizado: {novo['ref']}")
    else:
        print("Nenhuma tabela mais nova encontrada; valores mantidos.")
    atual["verificado_em"] = hoje.isoformat()
    ARQ.write_text(json.dumps(atual, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
