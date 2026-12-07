"""E2E v4 (toque real, celular): campanha completa com as verificações da homologação.

Roteiro:
  Caso 001: erra o 1º laudo uma vez (2ª tentativa = 0 pts), erra o quadro uma vez → 1485.
            Confere lupa antes/durante/depois, revisão sem pontos e alternativas neutras.
  Nova partida: começa outra sessão e confere que nada sobrou do Caso 001; volta a jogar.
  Caso 002: tudo de primeira, recarrega a página no meio → 2340.
  Caso 003: tudo de primeira, usando a orientação gratuita → 2580 (orientação não desconta).
  Relâmpago: 20 acertos em 45 s → 1035. Total: 1485 + 2340 + 2580 + 1035 = 7440.
"""
import json, os, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:4180/"
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (390, 844)
OUT = sys.argv[4] if len(sys.argv) > 4 else "e2e-capturas"
TAG = f"{W}x{H}"
DATA = json.load(open(os.path.join(os.path.dirname(__file__), "cases.json")))
CASES, BLITZ = DATA["cases"], DATA["blitz"]
os.makedirs(OUT, exist_ok=True)
errors, notes = [], []
EXPECT = {"caso-001": 1485, "caso-002": 2340, "caso-003": 2580}


def shot(pg, name, full=False):
    pg.screenshot(path=f"{OUT}/{TAG}-{name}.png", full_page=full)


def check(cond, msg):
    if not cond:
        errors.append(msg)


def overflow(pg, where):
    check(not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"), f"rolagem horizontal em {where}")


def dlg(pg):
    return pg.locator("div[role=dialog]").last


def score(pg):
    return int(pg.locator("[aria-label^='Pontuação do caso']").first.inner_text().split()[0])


def tap(loc):
    loc.scroll_into_view_if_needed()
    loc.tap()


def finish_dialogue(pg, label, scope=None):
    root = scope or pg
    for _ in range(16):
        b = root.get_by_role("button", name=label, exact=True)
        if b.count() and b.first.is_visible():
            tap(b.first)
            return
        tap(root.locator("button[data-autofocus]").last)
        pg.wait_for_timeout(110)
    raise RuntimeError("diálogo não terminou: " + label)


def neutral(pg, where, minimum=3):
    """Alternativas ainda não respondidas: mesma borda, fundo, sombra e contorno."""
    st = pg.evaluate(
        """() => [...document.querySelectorAll('[role=dialog] button[data-option], main button[data-option]')].filter(b=>!b.disabled).map(b=>{
            const c=getComputedStyle(b); return [c.borderColor,c.backgroundColor,c.boxShadow,c.outlineStyle,c.color].join('|')})"""
    )
    check(len(st) >= minimum, f"{where}: alternativas não encontradas ({len(st)})")
    check(len(set(st)) == 1, f"{where}: alternativas com aparência diferente antes da resposta: {set(st)}")


def answer(pg, q, correct=True, where=""):
    text = q["options"][q["answer"]] if correct else q["options"][(q["answer"] + 1) % len(q["options"])]
    tap(pg.locator("button[data-option]", has_text=text).first)
    pg.wait_for_timeout(420)


def order_for(case):
    done, order = set(), []
    while len(order) < len(case["evidence"]):
        for e in case["evidence"]:
            if e["id"] not in done and all(r in done for r in e["requires"]):
                order.append(e); done.add(e["id"]); break
    return order


def open_evidence(pg, case, ev):
    if ev["hotspots"]:
        h = ev["hotspots"][0]
        if len(case["scenes"]) > 1:
            name = next(s["name"] for s in case["scenes"] if s["id"] == h["sceneId"])
            tab = pg.get_by_role("tab", name=name, exact=False)
            if tab.get_attribute("aria-selected") != "true":
                tap(tab); pg.wait_for_timeout(300)
        pin = pg.locator(f"button.pin-hit[data-evidence={ev['id']}]").first
        check(pin.count() == 1, f"{case['id']} {ev['id']}: alfinete não existe")
        bb = pin.bounding_box()
        check(bb and bb["width"] >= 64 and bb["height"] >= 64, f"{case['id']} {ev['id']}: área de toque pequena {bb}")
        tap(pin)
    else:
        tap(pg.locator(f"[data-panel-item={ev['id']}]").first)
    pg.wait_for_timeout(450)


def lens_flow(pg, case, ev, it):
    d = dlg(pg)
    area = d.locator("[data-lens-area]")
    check(d.locator("[data-lens]").count() == 1, f"{ev['id']}: lupa ausente antes do exame")
    reg = d.get_by_role("button", name="Encontre o parasito para registrar")
    check(reg.count() == 1 and reg.is_disabled(), f"{ev['id']}: botão de registro deveria estar bloqueado")
    box = area.bounding_box()
    # longe do alvo: não acha
    pg.touchscreen.tap(box["x"] + box["width"] * 0.9, box["y"] + box["height"] * 0.2)
    pg.wait_for_timeout(300)
    check(d.get_by_text("Parasito localizado").count() == 0, f"{ev['id']}: achou longe do alvo")
    check(d.locator("[data-lens]").count() == 1, f"{ev['id']}: lupa sumiu durante o exame")
    pg.touchscreen.tap(box["x"] + box["width"] * it["target"]["x"] / 100, box["y"] + box["height"] * it["target"]["y"] / 100)
    pg.wait_for_timeout(500)
    check(d.locator("[data-lens]").count() == 1, f"{ev['id']}: lupa sumiu depois da descoberta")
    check(d.get_by_text("Parasito localizado").count() == 1, f"{ev['id']}: sem aviso de descoberta")
    lb = d.locator("[data-lens]").bounding_box()
    check(lb["x"] >= box["x"] - 1 and lb["x"] + lb["width"] <= box["x"] + box["width"] + 1, f"{ev['id']}: lupa fora da área")
    shot(pg, f"{case['id']}-{ev['id']}-lupa-achou")
    tap(d.get_by_role("button", name="Registrar evidência"))


def solve_evidence(pg, case, ev, wrong_first=False):
    open_evidence(pg, case, ev)
    it = ev["interaction"]; d = dlg(pg); k = it["kind"]
    if k == "talk":
        finish_dialogue(pg, it["archiveLabel"], d)
    elif k == "lens":
        lens_flow(pg, case, ev, it)
    elif k == "inspect":
        if it.get("animation"):
            tap(d.get_by_role("button", name=it["action"])); pg.wait_for_timeout(600)
            tap(d.get_by_role("button", name="Registrar pista"))
        else:
            tap(d.get_by_role("button", name=it["action"]))
    elif k == "records":
        for a in it["animals"]:
            tap(d.get_by_role("tab", name=a["name"])); pg.wait_for_timeout(100)
        tap(d.get_by_role("button", name="Registrar prontuários"))
    elif k == "chart":
        pg.wait_for_timeout(500); tap(d.get_by_role("button", name="Registrar comparação"))
    pg.wait_for_timeout(450)
    d = dlg(pg)
    check(d.get_by_text(f"Laudo da pista {ev['id']}").count() == 1, f"{case['id']} {ev['id']}: laudo não apareceu")
    check(d.get_by_role("button", name="Fechar").count() == 0, f"{case['id']} {ev['id']}: laudo pendente pode ser fechado")
    check(d.locator("[data-pending]").count() == 1, f"{case['id']} {ev['id']}: falta o aviso de laudo pendente")
    neutral(pg, f"{case['id']} {ev['id']}")
    if wrong_first:
        answer(pg, ev["laudo"], correct=False)
        neutral(pg, f"{case['id']} {ev['id']} depois do 1º erro", 2)  # as que sobraram continuam iguais
        shot(pg, f"{case['id']}-laudo-erro")
    answer(pg, ev["laudo"], correct=True)
    check(d.get_by_text("Por que está certo:").count() + d.get_by_text("Resposta correta revelada:").count() == 1, f"{ev['id']}: sem explicação")
    tap(d.get_by_role("button", name="Continuar investigação"))
    pg.wait_for_timeout(450)


def pins_ok(pg, where):
    boxes = pg.evaluate("[...document.querySelectorAll('button.pin-hit')].map(b=>{const r=b.getBoundingClientRect();return [b.dataset.evidence,r.left,r.top,r.right,r.bottom]})")
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            a, b = boxes[i], boxes[j]
            if a[0] != b[0] and a[1] < b[3] - 1 and b[1] < a[3] - 1 and a[2] < b[4] - 1 and b[2] < a[4] - 1:
                errors.append(f"{where}: alfinetes {a[0]} e {b[0]} se sobrepõem")


def place(pg, titles):
    for t in titles:
        tap(pg.locator("button.folha", has_text=t).first); pg.wait_for_timeout(110)


def start_case(pg, case):
    tap(pg.locator(f"button[aria-label^='Caso {case['number']}']"))
    pg.wait_for_timeout(700)
    finish_dialogue(pg, "Ver a missão")
    pg.wait_for_timeout(250)
    tap(pg.get_by_role("button", name="Começar a investigação"))
    pg.wait_for_timeout(900)


def play(pg, case, *, wrong_laudo=False, wrong_board=False, use_guide=False, reload_mid=False, review_check=False):
    cid = case["id"]
    start_case(pg, case)
    overflow(pg, f"{cid} investigação")
    shot(pg, f"{cid}-cena", full=True)
    check(pg.locator("[data-guide]").count() == 1, f"{cid}: sem orientação")
    pins_ok(pg, cid)
    for i, ev in enumerate(order_for(case)):
        if use_guide:
            before = score(pg)
            tap(pg.locator("[data-guide-action]"))
            pg.wait_for_timeout(700)
            check(score(pg) == before, f"{cid}: orientação gratuita mudou a pontuação")
            hinted = pg.locator(".pin-hit.is-hinted, [data-panel-item][data-hinted=true]")
            if pg.locator("div[role=dialog]").count() == 0:
                check(hinted.count() >= 1, f"{cid}: orientação não destacou nada para {ev['id']}")
        solve_evidence(pg, case, ev, wrong_first=(wrong_laudo and i == 0))
        pins_ok(pg, f"{cid} após {ev['id']}")
        if review_check and i == 0:
            s0 = score(pg)
            tap(pg.locator(f"[data-dossier={ev['id']}]"))
            pg.wait_for_timeout(500)
            d = dlg(pg)
            check(d.locator("[data-review]").count() == 1, f"{cid}: revisão sem aviso")
            if ev["interaction"]["kind"] == "lens":
                tap(d.get_by_role("button", name="Examinar de novo com a lupa"))
                pg.wait_for_timeout(400)
                check(d.locator("[data-lens]").count() == 1, f"{cid}: lupa da revisão não abriu")
                box = d.locator("[data-lens-area]").bounding_box()
                it = ev["interaction"]
                pg.touchscreen.tap(box["x"] + box["width"] * it["target"]["x"] / 100, box["y"] + box["height"] * it["target"]["y"] / 100)
                pg.wait_for_timeout(400)
                tap(d.get_by_role("button", name="Voltar ao registro da pista"))
            tap(d.get_by_role("button", name="Voltar à investigação"))
            pg.wait_for_timeout(400)
            # tocar de novo no alfinete já registrado também não pontua
            tap(pg.locator(f"button.pin-hit[data-evidence={ev['id']}]").first)
            pg.wait_for_timeout(400)
            tap(dlg(pg).get_by_role("button", name="Voltar à investigação"))
            pg.wait_for_timeout(300)
            check(score(pg) == s0, f"{cid}: revisão mudou a pontuação ({s0} → {score(pg)})")
            notes.append(f"{cid}: revisão e lupa de novo sem pontos extras ({s0})")
        if reload_mid and i == 2:
            before = score(pg)
            pg.reload(); pg.wait_for_timeout(2300)
            tap(pg.get_by_role("button", name="Continuar como", exact=False)); pg.wait_for_timeout(400)
            tap(pg.locator(f"button[aria-label^='Caso {case['number']}']")); pg.wait_for_timeout(900)
            check(score(pg) == before, f"{cid}: pontos mudaram ao recarregar")
            notes.append(f"{cid}: recarregou no meio, pontos mantidos ({before})")
    # todas registradas: a orientação aponta a análise
    check("análise" in pg.locator("[data-guide]").inner_text().lower(), f"{cid}: orientação final não aponta a análise")
    shot(pg, f"{cid}-todas", full=True)
    tap(pg.get_by_role("button", name="Ir para a análise", exact=True).last)
    pg.wait_for_timeout(700)
    tap(pg.get_by_role("button", name="Montar o quadro de evidências"))
    pg.wait_for_timeout(500)
    sol = [next(k["title"] for k in case["challenge"]["cards"] if k["id"] == x) for x in case["challenge"]["solution"]]
    if wrong_board:
        place(pg, list(reversed(sol)))
        tap(pg.get_by_role("button", name="Conferir sequência", exact=False)); pg.wait_for_timeout(600)
        marked = pg.locator("[aria-label*='fora de lugar']").count()
        check(marked == 0, f"{cid}: 1º erro do quadro não deveria marcar posições ({marked})")
        shot(pg, f"{cid}-quadro-erro")
        tap(pg.get_by_role("button", name="Recomeçar sequência")); pg.wait_for_timeout(200)
    place(pg, sol)
    tap(pg.get_by_role("button", name="Conferir sequência", exact=False)); pg.wait_for_timeout(900)
    neutral(pg, f"{cid} veredito")
    answer(pg, case["verdict"], correct=True)
    pg.wait_for_timeout(400)
    tap(pg.get_by_role("button", name="Fechar o caso e ver o relatório"))
    pg.wait_for_timeout(1700)
    overflow(pg, f"{cid} relatório")
    shot(pg, f"{cid}-relatorio", full=True)
    got = int(pg.locator("p.h-display.num").first.inner_text())
    check(got == EXPECT[cid], f"{cid}: pontuação {got}, esperado {EXPECT[cid]}")
    notes.append(f"{cid}: {got}")


def new_session(pg, name):
    pg.goto(BASE); pg.wait_for_timeout(2200)
    b = pg.get_by_role("button", name="Novo investigador neste aparelho")
    if b.count():
        tap(b)
        pg.get_by_label("Nome do jogador ou da equipe").fill(name)
        tap(pg.get_by_role("button", name="Entrar no departamento")); pg.wait_for_timeout(400)
        tap(pg.get_by_role("button", name="Nova partida")); pg.wait_for_timeout(600)
    else:
        tap(pg.get_by_role("button", name="Começar investigação"))
        pg.get_by_label("Nome do jogador ou da equipe").fill(name)
        tap(pg.get_by_role("button", name="Entrar no departamento")); pg.wait_for_timeout(600)


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.on("console", lambda m: m.type == "error" and "supabase" not in m.text.lower() and "Failed to load resource" not in m.text and errors.append("console: " + m.text))
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    try:
        new_session(pg, "Robô Um")
        play(pg, CASES[0], wrong_laudo=True, wrong_board=True, review_check=True)
        # nova partida: nada pode sobrar
        new_session(pg, "Robô Dois")
        pg.wait_for_timeout(300)
        txt = pg.locator("button[aria-label^='Caso 001']").get_attribute("aria-label")
        check("Disponível" in txt, f"nova partida: caso 001 não voltou ao início ({txt})")
        check(pg.locator("button[aria-label^='Caso 002']").get_attribute("aria-label").endswith("Bloqueado."), "nova partida: caso 002 ficou liberado")
        start_case(pg, CASES[0])
        check(score(pg) == 0 and "0 registradas" in pg.locator("[data-counters]").inner_text(), "nova partida: caso 001 com estado residual")
        notes.append("nova partida: sem estado residual")
        pg.get_by_role("button", name="Sair do caso").tap(); pg.wait_for_timeout(300)
        tap(dlg(pg).get_by_role("button", name="Sair")); pg.wait_for_timeout(400)
        # campanha da 2ª sessão: refaz o 001 (já validado) rapidamente, depois 002 e 003
        EXPECT["caso-001"] = 2100
        tap(pg.locator("button[aria-label^='Caso 001']")); pg.wait_for_timeout(500)
        tap(pg.locator("[data-guide-action]")) if pg.locator("[data-guide-action]").count() else None
        # o caso já começou (introDone): volta aos dossiês e joga do jeito normal
        pg.goto(BASE); pg.wait_for_timeout(2200)
        new_session(pg, "Robô Três")
        play(pg, CASES[0])
        tap(pg.get_by_role("button", name="Próximo caso")); pg.wait_for_timeout(600)
        tap(pg.get_by_role("button", name="Voltar aos dossiês")); pg.wait_for_timeout(400)
        play(pg, CASES[1], reload_mid=True)
        tap(pg.get_by_role("button", name="Voltar aos dossiês")); pg.wait_for_timeout(400)
        play(pg, CASES[2], use_guide=True)
        tap(pg.get_by_role("button", name="Rodada relâmpago")); pg.wait_for_timeout(500)
        tap(pg.get_by_role("button", name="Valendo!")); pg.wait_for_timeout(300)
        truth = {x["id"]: x["truth"] for x in BLITZ}
        for n in range(len(BLITZ)):
            # a afirmação da vez vem do próprio botão (o cartão anterior ainda pode estar saindo da tela)
            t = pg.get_by_role("button", name="Verdadeiro").get_attribute("data-item")
            tap(pg.get_by_role("button", name="Verdadeiro" if truth[t] else "Falso")); pg.wait_for_timeout(220)
        pg.wait_for_timeout(1300)
        bl = int(pg.locator("p.h-display.num").first.inner_text())
        check(bl == 1035, f"relâmpago {bl}")
        tap(pg.get_by_role("button", name="Ver resultado final")); pg.wait_for_timeout(1600)
        total = int(pg.locator("p.h-display.num").first.inner_text())
        check(total == 2100 + 2340 + 2580 + 1035, f"total {total}")
        notes.append(f"campanha: {total}")
        overflow(pg, "final")
    except Exception as ex:
        errors.append(f"EXCEÇÃO: {ex}")
        shot(pg, "erro", full=True)
    b.close()
print(json.dumps({"size": TAG, "notes": notes, "errors": errors}, ensure_ascii=False, indent=1))
