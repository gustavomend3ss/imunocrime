"""Diagnóstico dos relatos: estilos das alternativas e comportamento da lupa (versão publicada)."""
import json
from playwright.sync_api import sync_playwright

BASE = "http://localhost:4180/"
out = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    pg = ctx.new_page()
    pg.goto(BASE); pg.wait_for_timeout(2300)
    pg.get_by_role("button", name="Começar investigação").click()
    pg.get_by_label("Nome do jogador ou da equipe").fill("Diag")
    pg.get_by_role("button", name="Entrar no departamento").click(); pg.wait_for_timeout(600)
    pg.locator("button[aria-label^='Caso 001']").click(); pg.wait_for_timeout(700)
    for _ in range(12):
        if pg.get_by_role("button", name="Ver a missão").count(): break
        pg.locator("button[data-autofocus]").last.click(); pg.wait_for_timeout(120)
    pg.get_by_role("button", name="Ver a missão").click()
    pg.get_by_role("button", name="Começar: o cronômetro dispara agora").click(); pg.wait_for_timeout(900)

    # 1) lupa: o que acontece depois de achar o parasito?
    pg.get_by_role("button", name="Examinar o pelo de Bento com a lupa").tap(); pg.wait_for_timeout(500)
    app = pg.locator("[role=dialog] [role=application]")
    box = app.bounding_box()
    out["lupa_antes"] = app.count()
    pg.touchscreen.tap(box["x"] + box["width"] * .46, box["y"] + box["height"] * .5)
    pg.wait_for_timeout(1200)
    out["lupa_depois_de_achar"] = pg.locator("[role=dialog] [role=application]").count()

    # 2) alternativas: estilos antes de responder e foco automático
    opts = pg.locator("[role=dialog] ol button")
    out["classes_antes"] = [opts.nth(i).get_attribute("class") for i in range(opts.count())]
    out["foco_inicial"] = pg.evaluate("document.activeElement?.innerText?.slice(0,40)")
    out["foco_visivel"] = pg.evaluate("document.activeElement?.matches(':focus-visible')")
    out["bordas"] = pg.evaluate("[...document.querySelectorAll('[role=dialog] ol button')].map(b=>getComputedStyle(b).borderColor+' '+getComputedStyle(b).outlineStyle)")
    pg.screenshot(path="e2e-capturas/diag-laudo.png")
    # responde certo e reabre pela polaroide (modo revisão)
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
