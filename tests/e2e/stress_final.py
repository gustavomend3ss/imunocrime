"""Estresse da rodada relâmpago e do quadro: toques em rajada, recarregar no meio, tempo esgotado."""
import json, sys
from playwright.sync_api import sync_playwright

W, H = int(sys.argv[1]), int(sys.argv[2])
errors, notes = [], []


def prog(status):
    return {"status": status, "phase": "concluido", "introDone": True, "startedAt": 0, "endedAt": 60000, "evidence": [], "laudos": {}, "boardErrors": 0,
            "boardSolved": True, "attempt": [], "hints": 0, "boardHints": 0, "streak": 0, "bestStreak": 0, "hits": 0, "misses": 0, "ledger": [], "flags": {}}


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": W, "height": H}, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append(str(e)))
    s = {"version": 3, "sessionId": "22222222-2222-4222-8222-222222222222", "player": "Estresse", "createdAt": 0,
         "cases": {k: prog("solved") for k in ["caso-001", "caso-002", "caso-003"]}, "blitz": {"done": False, "answers": [], "score": 0, "bestStreak": 0}}
    pg.goto("http://localhost:4180/")
    pg.evaluate("s => localStorage.setItem('imunocrime:v3:session', s)", json.dumps(s))
    pg.reload(); pg.wait_for_timeout(2200)
    pg.get_by_role("button", name="Continuar como", exact=False).tap(); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="Entrar na rodada").tap(); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="Valendo!").tap(); pg.wait_for_timeout(300)
    bb = pg.get_by_role("button", name="Verdadeiro").bounding_box()
    for i in range(12):  # rajada: toques seguidos sem esperar a tela atualizar
        pg.touchscreen.tap(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)
    pg.wait_for_timeout(300)
    st = json.loads(pg.evaluate("localStorage.getItem('imunocrime:v3:session')"))["blitz"]
    ids = [a["id"] for a in st["answers"]]
    if len(ids) != len(set(ids)): errors.append("relâmpago: afirmação respondida duas vezes")
    if st["score"] < 0: errors.append("relâmpago: pontuação negativa")
    notes.append(f"rajada de 12 toques: {len(ids)} respostas registradas, {st['score']} pontos")
    # recarrega no meio: o relógio continua (não reinicia)
    started = st["startedAt"]
    pg.reload(); pg.wait_for_timeout(2200)
    pg.get_by_role("button", name="Continuar como", exact=False).tap(); pg.wait_for_timeout(300)
    pg.get_by_role("button", name="Entrar na rodada").tap(); pg.wait_for_timeout(300)
    st2 = json.loads(pg.evaluate("localStorage.getItem('imunocrime:v3:session')"))["blitz"]
    if st2["startedAt"] != started: errors.append("relâmpago: relógio reiniciou ao recarregar")
    if pg.get_by_role("button", name="Valendo!").count(): errors.append("relâmpago: pediu para começar de novo")
    # espera o tempo acabar
    pg.wait_for_timeout(46000)
    st3 = json.loads(pg.evaluate("localStorage.getItem('imunocrime:v3:session')"))["blitz"]
    if not st3["done"]: errors.append("relâmpago: não encerrou com o tempo esgotado")
    if pg.get_by_role("button", name="Verdadeiro").count(): errors.append("relâmpago: botões ainda ativos depois do tempo")
    notes.append(f"tempo esgotado: encerrada={st3['done']}, {len(st3['answers'])} respostas, {st3['score']} pontos")
    b.close()
print(json.dumps({"tela": f"{W}x{H}", "notas": notes, "erros": errors}, ensure_ascii=False))
