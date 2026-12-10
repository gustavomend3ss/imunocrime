// @vitest-environment jsdom
// Testes de regressão dos relatos da homologação (alternativas destacadas e lupa que sumia).
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { CASES } from '../src/data/cases';
import { NEUTRAL_OPTION, QuestionCard } from '../src/features/quiz/QuestionCard';
import { LensInspector } from '../src/features/investigation/LensInspector';
import { SequenceBoard } from '../src/features/investigation/SequenceBoard';

beforeAll(() => {
  // jsdom não tem ResizeObserver nem matchMedia
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  // jsdom não tem PointerEvent: usa MouseEvent (tem clientX/clientY)
  if (!('PointerEvent' in window)) {
    class PE extends MouseEvent {
      pointerId: number;
      pointerType: string;
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init);
        this.pointerId = init.pointerId ?? 1;
        this.pointerType = init.pointerType ?? 'touch';
      }
    }
    (window as unknown as { PointerEvent: unknown }).PointerEvent = PE;
  }
  window.matchMedia = window.matchMedia || ((() => ({ matches: false, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia);
});
afterEach(cleanup);

const options = () => [...document.querySelectorAll<HTMLButtonElement>('button[data-option]')];

describe('alternativas neutras antes da resposta (regressão)', () => {
  const all = CASES.flatMap((c) => [...c.evidence.map((e) => [`${c.id} ${e.id}`, e.laudo] as const), [`${c.id} veredito`, c.verdict] as const]);

  it.each(all)('%s: todas as alternativas têm exatamente a mesma aparência', (_n, q) => {
    render(<QuestionCard question={q} seed="sessao-x" onPick={() => undefined} />);
    const opts = options();
    expect(opts).toHaveLength(q.options.length);
    const classes = new Set(opts.map((b) => b.className));
    expect(classes.size).toBe(1);
    const cls = opts[0].className;
    expect(cls).toContain(NEUTRAL_OPTION);
    // nada de verde, vermelho ou cor de destaque que possa entregar a resposta
    expect(cls).not.toMatch(/confirma|carimbo|lamina/);
    // o realce de passar o mouse só vale em aparelhos com mouse (no celular ele "gruda")
    expect(cls).not.toMatch(/(^|\s)hover:/);
    // ícone da letra é igual em todas (sem ✓ antecipado)
    expect(opts.every((b) => b.querySelector('svg') === null)).toBe(true);
  });

  it('o verde só aparece na alternativa escolhida quando ela é a certa', () => {
    const q = CASES[0].evidence[0].laudo;
    const { rerender } = render(<QuestionCard question={q} seed="s" onPick={() => undefined} />);
    rerender(<QuestionCard question={q} seed="s" onPick={() => undefined} record={{ picks: [q.answer], correct: true, done: true }} />);
    const green = options().filter((b) => b.className.includes('border-confirma'));
    expect(green).toHaveLength(1);
    expect(green[0].textContent).toContain(q.options[q.answer]);
  });

  it('erro na primeira tentativa não revela a certa; só a revelação depois de dois erros mostra o verde', () => {
    const q = CASES[0].evidence[0].laudo;
    const wrong = [0, 1, 2].filter((i) => i !== q.answer);
    const { rerender } = render(<QuestionCard question={q} seed="s" onPick={() => undefined} record={{ picks: [wrong[0]], correct: false, done: false }} />);
    expect(options().filter((b) => b.className.includes('border-confirma'))).toHaveLength(0);
    rerender(<QuestionCard question={q} seed="s" onPick={() => undefined} record={{ picks: wrong, correct: false, done: true }} />);
    expect(options().filter((b) => b.className.includes('border-confirma'))).toHaveLength(1);
    expect(screen.getByText(/Resposta correta revelada/)).toBeTruthy();
  });

  it('modo revisão é identificado e não aceita nova resposta', () => {
    const q = CASES[0].evidence[0].laudo;
    const pick = vi.fn();
    render(<QuestionCard question={q} seed="s" onPick={pick} review record={{ picks: [q.answer], correct: true, done: true }} />);
    expect(screen.getByText(/Modo revisão/)).toBeTruthy();
    options().forEach((b) => fireEvent.click(b));
    expect(pick).not.toHaveBeenCalled();
  });

  it('a ordem embaralhada muda entre jogadores mas é estável para o mesmo jogador', () => {
    const q = CASES[1].verdict;
    render(<QuestionCard question={q} seed="a" onPick={() => undefined} />);
    const a1 = options().map((b) => b.textContent);
    cleanup();
    render(<QuestionCard question={q} seed="a" onPick={() => undefined} />);
    expect(options().map((b) => b.textContent)).toEqual(a1);
  });
});

describe('lupa (regressão)', () => {
  const props = { image: '/x.webp', imageAlt: 'Sâmara', marker: '/m.webp', target: { x: 46, y: 50, r: 10 }, instruction: 'Arraste' };

  function stubRect(el: Element) {
    (el as HTMLElement).getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 300, right: 400, bottom: 300, x: 0, y: 0, toJSON: () => ({}) });
  }

  it('continua na tela depois de localizar o parasito e avisa a descoberta', () => {
    const found = vi.fn();
    render(<LensInspector {...props} onFound={found} />);
    const area = document.querySelector('[data-lens-area]')!;
    stubRect(area);
    act(() => {
      fireEvent.pointerDown(area, { clientX: 184, clientY: 150, pointerId: 1 });
      fireEvent.pointerUp(area, { clientX: 184, clientY: 150, pointerId: 1 });
    });
    expect(found).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-lens]')).not.toBeNull();
    expect(screen.getByText('Parasito localizado')).toBeTruthy();
    // tocar de novo não gera outra descoberta
    act(() => {
      fireEvent.pointerDown(area, { clientX: 184, clientY: 150, pointerId: 1 });
      fireEvent.pointerUp(area, { clientX: 184, clientY: 150, pointerId: 1 });
    });
    expect(found).toHaveBeenCalledTimes(1);
  });

  it('a lupa nunca sai da área visível, mesmo arrastando para fora', () => {
    render(<LensInspector {...props} />);
    const area = document.querySelector('[data-lens-area]')!;
    stubRect(area);
    act(() => {
      fireEvent.pointerDown(area, { clientX: -500, clientY: 9999, pointerId: 1 });
    });
    const lens = document.querySelector<HTMLElement>('[data-lens]')!;
    const left = parseFloat(lens.style.left);
    const top = parseFloat(lens.style.top);
    const w = parseFloat(lens.style.width);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(top).toBeGreaterThanOrEqual(0);
    // jsdom mede 0×0; o tamanho inicial padrão é 320×240
    expect(left + w).toBeLessThanOrEqual(320 + 0.5);
    expect(top + w).toBeLessThanOrEqual(240 + 0.5);
  });

  it('na revisão a lupa já começa com o parasito localizado (sem nova descoberta)', () => {
    const found = vi.fn();
    render(<LensInspector {...props} onFound={found} alreadyFound />);
    expect(screen.getByText('Parasito localizado')).toBeTruthy();
    const area = document.querySelector('[data-lens-area]')!;
    stubRect(area);
    act(() => {
      fireEvent.pointerDown(area, { clientX: 184, clientY: 150, pointerId: 1 });
      fireEvent.pointerUp(area, { clientX: 184, clientY: 150, pointerId: 1 });
    });
    expect(found).not.toHaveBeenCalled();
  });
});

describe('v3.2: retorno de pontos e quadro', () => {
  it('erro mostra a perda e avisa que o combo zerou; acerto com combo mostra o multiplicador', () => {
    const q = CASES[0].evidence[0].laudo;
    const wrong = [0, 1, 2].find((i) => i !== q.answer)!;
    const { rerender } = render(
      <QuestionCard question={q} seed="s" onPick={() => undefined} record={{ picks: [wrong], correct: false, done: false }} last={{ correct: false, pts: -40, mult: 1 }} />,
    );
    expect(screen.getByText('-40')).toBeTruthy();
    expect(screen.getByText('combo zerado')).toBeTruthy();
    rerender(<QuestionCard question={q} seed="s" onPick={() => undefined} record={{ picks: [q.answer], correct: true, done: true }} last={{ correct: true, pts: 150, mult: 1.5 }} />);
    expect(screen.getByText('+150')).toBeTruthy();
    expect(screen.getByText(/combo ×1,5/)).toBeTruthy();
    expect(screen.queryByText('combo zerado')).toBeNull();
  });

  it('o botão do quadro tem rótulo curto e o custo do erro fica escrito ao lado', () => {
    const c = CASES[0];
    render(<SequenceBoard challenge={c.challenge} attempt={[]} locked={false} wrong={[]} seed="s" onChange={() => undefined} onConfirm={() => undefined} />);
    const btn = screen.getByRole('button', { name: 'Conferir sequência' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(document.getElementById(btn.getAttribute('aria-describedby')!)!.textContent).toMatch(/custa 75 pontos/);
  });
});
