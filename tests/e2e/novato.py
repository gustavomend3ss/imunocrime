"""Robô "novato" + "macaco": joga como alguém que nunca viu o jogo.

Novato: não conhece o roteiro. Na investigação só faz o que a tela indica: toca no botão
"Próximo passo" e depois no elemento destacado; nas janelas, usa o botão principal; na lupa,
varre a imagem até achar; nos laudos, chuta na ordem. Se travar, o teste falha.

Macaco (modo estresse): antes de cada pista, faz toques aleatórios por toda a tela, arrasta
o cenário, toca duas vezes seguidas nas alternativas, abre e fecha janelas, gira a tela.
Depois confere invariantes no LocalStorage (pontos registrados uma única vez etc.).
"""
import json, os, random, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1]
W, H = int(sys.argv[2]), int(sys.argv[3])
MONKEY = int(sys.argv[4]) if len(sys.argv) > 4 else 0
SEED = int(sys.argv[5]) if len(sys.argv) > 5 else 1
rnd = random.Random(SEED)
DATA = json.load(open(os.path.join(os.path.dirname(__file__), "cases.json")))
CASES = DATA["cases"]
errors, notes = [], []
stats = {"guia": 0, "toques": 0, "travadas": 0}


def check(c, m):
    if not c:
        errors.append(m)


def log(*a):
    print(*a, file=sys.stderr, flush=True)


def tap(pg, loc):
    stats["toques"] += 1
    loc.scroll_into_view_if_needed(timeout=5000)
    loc.tap(timeout=5000)


def dialog_open(pg):
    return pg.locator("div[role=dialog]").count() > 0


def btn(pg, name, exact=False):
    return pg.locator("div[role=dialog]").last.get_by_role("button", name=name, exact=exact)


def sweep_lens(pg):
    """Arrasta o dedo (toque real via CDP) varrendo a imagem em zigue-zague até achar."""
    area = pg.locator("[data-lens-area]").last
    bb = area.bounding_box()
    reg = btn(pg, "Registrar evidência")
    cdp = pg.context.new_cdp_session(pg)
    def touch(kind, x, y):
        pts = [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}]
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": pts})
    touch("touchStart", bb["x"] + bb["width"] * 0.1, bb["y"] + bb["height"] * 0.1)
    found = False
    for row in range(1, 10):
        xs = range(1, 10) if row % 2 else range(9, 0, -1)
        for col in xs:
            touch("touchMove", bb["x"] + bb["width"] * col / 10, bb["y"] + bb["height"] * row / 10)
            pg.wait_for_timeout(130)
            if reg.count():
                found = True
                break
        if found:
            break
    touch("touchEnd", 0, 0)
    cdp.detach()
    return reg.count() > 0


def answer_laudo(pg):
    for _ in range(4):
        opts = pg.locator("div[role=dialog] button[data-option]:not([disabled])")
        if not opts.count() or btn(pg, "Continuar investigação").count():
            break
        tap(pg, opts.nth(rnd.randrange(opts.count())))
        pg.wait_for_timeout(350)
    c = btn(pg, "Continuar investigação")
    if c.count():
        tap(pg, c)
        pg.wait_for_timeout(350)
        return True
    return False


def handle_dialog(pg):
    """Resolve a janela aberta usando só o que está na tela."""
    for _ in range(25):
        if not dialog_open(pg):
            return
        d = pg.locator("div[role=dialog]").last
        log("  janela:", d.inner_text()[:70].replace("\n", " "))
        if d.locator("button[data-option]").count():
            if not answer_laudo(pg):
                # revisão: só fecha
                v = btn(pg, "Voltar à investigação")
                if v.count():
                    tap(pg, v)
            continue
        if d.locator("[data-lens-area]").count() and not btn(pg, "Registrar evidência").count():
            if not sweep_lens(pg):
                raise RuntimeError("novato não achou o parasito varrendo a imagem")
            continue
        if btn(pg, "Registrar evidência").count():
            tap(pg, btn(pg, "Registrar evidência")); pg.wait_for_timeout(400); continue
        arch = d.get_by_role("button", name="Arquivar", exact=False)
        if arch.count():
            tap(pg, arch.first); pg.wait_for_timeout(400); continue
        tabs = d.get_by_role("tab")
        if tabs.count():
            for i in range(tabs.count()):
                tap(pg, tabs.nth(i)); pg.wait_for_timeout(80)
        prim = d.locator("button.btn-ouro:not([disabled]), button.btn-papel:not([disabled]), button[data-autofocus]")
        if prim.count():
            tap(pg, prim.last); pg.wait_for_timeout(450); continue
        pg.wait_for_timeout(300)
    raise RuntimeError("janela que o novato não conseguiu resolver: " + pg.locator("div[role=dialog]").last.inner_text()[:120])


def monkey(pg, n):
    for _ in range(n):
        r = rnd.random()
        try:
            if dialog_open(pg):
                d = pg.locator("div[role=dialog]").last
                opts = d.locator("button[data-option]:not([disabled])")
                if opts.count() and r < 0.5:
                    o = opts.nth(rnd.randrange(opts.count()))
                    o.tap(timeout=2000); o.tap(timeout=1000, force=True)  # toque duplo
                elif r < 0.7:
                    pg.keyboard.press("Escape")
                else:
                    x, y = rnd.uniform(5, W - 5), rnd.uniform(5, H - 5)
                    pg.touchscreen.tap(x, y)
            elif r < 0.55:
                pg.touchscreen.tap(rnd.uniform(5, W - 5), rnd.uniform(70, H - 5))
            elif r < 0.75:
                pano = pg.locator("[data-panorama]")
                if pano.count():
                    pano.evaluate("(el, d) => el.scrollBy({left: d})", rnd.choice([-400, -150, 150, 400]))
            elif r < 0.85:
                pg.mouse.wheel(0, rnd.choice([-500, 300, 600]))
            elif r < 0.92:
                pg.set_viewport_size({"width": H if rnd.random() < 0.5 else W, "height": W if rnd.random() < 0.5 else H})
                pg.wait_for_timeout(150)
                pg.set_viewport_size({"width": W, "height": H})
            else:
                pins = pg.locator("button.pin-hit")
                if pins.count():
                    pins.nth(rnd.randrange(pins.count())).tap(timeout=2000, force=True)
        except Exception:
            pass
        pg.wait_for_timeout(rnd.choice([0, 30, 80, 150]))
        # se o macaco abriu "Sair do caso", fica no caso
        cont = pg.get_by_role("button", name="Continuar", exact=True)
        if cont.count() and pg.get_by_text("Sair do caso?").count():
            try:
                cont.first.tap(timeout=2000)  # a janela pode já estar fechando (Esc do macaco)
            except Exception:
                pass
    # deixa a tela num estado conhecido
    for _ in range(4):
        if dialog_open(pg) and not pg.locator("div[role=dialog] [data-pending]").count():
            pg.keyboard.press("Escape"); pg.wait_for_timeout(250)


def invariants(pg, where):
    s = json.loads(pg.evaluate("localStorage.getItem('imunocrime:v3:session')") or "null")
    if not s:
        return
    for cid, cp in s["cases"].items():
        ev = cp["evidence"]
        check(len(ev) == len(set(ev)), f"{where} {cid}: pista duplicada {ev}")
        led = cp["ledger"]
        for e in ev:
            n = sum(1 for x in led if x["kind"] == "pista" and x.get("ref") == e)
            check(n == 1, f"{where} {cid}: pista {e} pontuada {n} vezes")
        pista_refs = [x.get("ref") for x in led if x["kind"] == "pista"]
        check(set(pista_refs) <= set(ev), f"{where} {cid}: pontos de pista não coletada")
        for e in set(x.get("ref") for x in led if x["kind"] in ("laudo", "laudo-erro")):
            ok = sum(1 for x in led if x["kind"] == "laudo" and x.get("ref") == e)
            bad = sum(1 for x in led if x["kind"] == "laudo-erro" and x.get("ref") == e)
            check(ok <= 1 and bad <= 2 and ok + bad <= 2, f"{where} {cid}: laudo {e} lançado {ok}+{bad} vezes")
            rec = cp["laudos"].get(e)
            check(rec is not None and len(rec["picks"]) == ok + bad, f"{where} {cid}: registro do laudo {e} não bate com o extrato")
        check(sum(1 for x in led if x["kind"] == "quadro") <= 1, f"{where} {cid}: quadro pontuado duas vezes")
        check(sum(1 for x in led if x["kind"] == "tempo") <= 1, f"{where} {cid}: bônus de tempo duplicado")


def investigate(pg, case):
    cid = case["id"]
    for step in range(80):
        if MONKEY:
            monkey(pg, MONKEY)
            invariants(pg, f"macaco passo {step}")
        if dialog_open(pg):
            handle_dialog(pg)
            continue
        g = pg.locator("[data-guide-action]")
        if not g.count():
            # o macaco saiu da tela do caso: volta (testa também retomar o caso)
            if pg.get_by_role("button", name="Montar o quadro de evidências").count() or pg.locator("[aria-current=step]").count() and pg.locator("[aria-current=step]").inner_text() in ("Análise", "Quadro", "Veredito"):
                return True
            folder = pg.locator(f"button[aria-label^='Caso {case['number']}']")
            if folder.count():
                stats.setdefault("retomadas", 0); stats["retomadas"] += 1
                tap(pg, folder); pg.wait_for_timeout(700)
                continue
            back = pg.get_by_role("button", name="Voltar", exact=False)
            log(cid, step, "sem orientação; tela:", pg.locator("main").inner_text()[:120].replace("\n", " "))
            pg.screenshot(path=f"e2e-capturas/novato-perdido-{W}-{SEED}-{step}.png")
            if back.count():
                tap(pg, back.first); pg.wait_for_timeout(500)
                continue
            break
        label = g.inner_text()
        log(cid, step, "guia:", label, "|", pg.locator("[data-guide]").inner_text()[:90].replace("\n", " "))
        if "análise" in label.lower():
            tap(pg, g); pg.wait_for_timeout(600)
            return True
        tap(pg, g); stats["guia"] += 1
        pg.wait_for_timeout(900)
        if "painel" in label.lower():
            vis = pg.evaluate("(() => { const el=document.querySelector('[data-panel]'); if(!el) return false; const r=el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })()")
            check(vis, f"{cid}: 'Ir ao painel' não trouxe o painel para a tela")
            stats.setdefault("painel_ok", 0); stats["painel_ok"] += 1 if vis else 0
        if "Mostrar" in label:
            vis = pg.evaluate("(() => { const el=document.querySelector('.pin-hit.is-hinted'); if(!el) return false; const r=el.getBoundingClientRect(); const sc=document.querySelector('[data-panorama]').getBoundingClientRect(); return r.left >= sc.left - 2 && r.right <= sc.right + 2 && r.top < innerHeight && r.bottom > 0; })()")
            check(vis, f"{cid}: 'Mostrar onde fica' não trouxe o alfinete para a tela")
            stats.setdefault("alfinete_ok", 0); stats["alfinete_ok"] += 1 if vis else 0
        if dialog_open(pg):
            handle_dialog(pg)
            continue
        target = pg.locator(".pin-hit.is-hinted, [data-panel-item][data-hinted=true]")
        if not target.count():
            stats["travadas"] += 1
            errors.append(f"{cid}: orientação '{label}' não destacou nada")
            continue
        tap(pg, target.first); pg.wait_for_timeout(500)
        if dialog_open(pg):
            handle_dialog(pg)
    errors.append(f"{cid}: novato não terminou a investigação")
    return False


def finish_case(pg, case):
    if pg.get_by_role("button", name="Montar o quadro de evidências").count():
        tap(pg, pg.get_by_role("button", name="Montar o quadro de evidências")); pg.wait_for_timeout(400)
    if pg.get_by_role("button", name="Conferir sequência", exact=False).count():
        rec = pg.get_by_role("button", name="Recomeçar sequência")
        if rec.count() and rec.is_enabled():
            tap(pg, rec); pg.wait_for_timeout(150)
        # 1ª tentativa: ordem em que os cartões aparecem
        while pg.locator("button.folha").count():
            tap(pg, pg.locator("button.folha").first); pg.wait_for_timeout(80)
        tap(pg, pg.get_by_role("button", name="Conferir sequência", exact=False)); pg.wait_for_timeout(700)
        if pg.get_by_role("button", name="Conferir sequência", exact=False).count():
            tap(pg, pg.get_by_role("button", name="Recomeçar sequência")); pg.wait_for_timeout(150)
            for k in case["challenge"]["solution"]:
                t = next(c["title"] for c in case["challenge"]["cards"] if c["id"] == k)
                tap(pg, pg.locator("button.folha", has_text=t).first); pg.wait_for_timeout(80)
            tap(pg, pg.get_by_role("button", name="Conferir sequência", exact=False)); pg.wait_for_timeout(800)
    for _ in range(4):
        opts = pg.locator("button[data-option]:not([disabled])")
        if pg.get_by_role("button", name="Fechar o caso e ver o relatório").count() or not opts.count():
            break
        tap(pg, opts.nth(rnd.randrange(opts.count()))); pg.wait_for_timeout(400)
    tap(pg, pg.get_by_role("button", name="Fechar o caso e ver o relatório")); pg.wait_for_timeout(1500)


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": W, "height": H}, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.on("console", lambda m: m.type == "error" and "supabase" not in m.text.lower() and "Failed to load resource" not in m.text and errors.append("console: " + m.text))
    pg.goto(BASE); pg.wait_for_timeout(2300)
    tap(pg, pg.get_by_role("button", name="Começar investigação"))
    pg.get_by_label("Nome do jogador ou da equipe").fill(f"Novato {SEED}")
    tap(pg, pg.get_by_role("button", name="Entrar no departamento")); pg.wait_for_timeout(500)
    try:
        for case in CASES:
            tap(pg, pg.locator(f"button[aria-label^='Caso {case['number']}']")); pg.wait_for_timeout(600)
            for _ in range(16):
                if pg.get_by_role("button", name="Ver a missão").count():
                    break
                tap(pg, pg.locator("button[data-autofocus]").last); pg.wait_for_timeout(100)
            tap(pg, pg.get_by_role("button", name="Ver a missão"))
            tap(pg, pg.get_by_role("button", name="Começar a investigação")); pg.wait_for_timeout(800)
            if investigate(pg, case):
                finish_case(pg, case)
                sc = pg.locator("p.h-display.num").first.inner_text()
                notes.append(f"{case['id']}: concluído ({sc} pontos)")
                invariants(pg, f"fim {case['id']}")
                nxt = pg.get_by_role("button", name="Próximo caso")
                if nxt.count():
                    tap(pg, nxt); pg.wait_for_timeout(500)
                    tap(pg, pg.get_by_role("button", name="Voltar aos dossiês")); pg.wait_for_timeout(400)
            else:
                break
    except Exception as ex:
        errors.append(f"EXCEÇÃO: {str(ex)[:1500]}")
        pg.screenshot(path=f"e2e-capturas/novato-erro-{W}-{SEED}.png", full_page=True)
    b.close()
print(json.dumps({"tela": f"{W}x{H}", "macaco": MONKEY, "semente": SEED, "notas": notes, "estat": stats, "erros": errors[:15], "n_erros": len(errors)}, ensure_ascii=False))
