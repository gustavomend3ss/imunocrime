import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allImages } from '../src/data/assets';
import { BLITZ } from '../src/data/blitz';
import { CASES, CASE_IDS, getCase } from '../src/data/cases';
import { CHARACTERS } from '../src/data/characters';
import { RATIO } from '../src/data/ratios';
import { createStore, memoryKV, KEYS } from '../src/services/storage';
import type { CaseProgress, RankingEntry } from '../src/types/game';
import {
  evidenceCounts,
  evidenceState,
  guide,
  missingRequirements,
  BLITZ_SECONDS,
  answerBlitz,
  answerLaudo,
  answerVerdict,
  applyHint,
  blitzMax,
  caseScore,
  checkSequence,
  collectEvidence,
  comboMult,
  elapsedMs,
  emptyBlitz,
  emptyProgress,
  formatMMSS,
  grade,
  investigationDone,
  isAvailable,
  maxScore,
  newSession,
  nextHint,
  pendingLaudo,
  PTS,
  rankPositions,
  sanitizeName,
  seededShuffle,
  sessionTotals,
  solveCase,
  submitBoard,
  timeBonus,
  validateName,
} from '../src/utils/rules';

const prog = (o: Partial<CaseProgress> = {}): CaseProgress => ({ ...emptyProgress('in_progress'), ...o });
const c1 = getCase('caso-001');
const wrongOf = (answer: number, n: number) => [...Array(n).keys()].find((i) => i !== answer)!;

/** Joga um caso inteiro acertando tudo de primeira (base para vários testes). */
function perfectRun(id: (typeof CASE_IDS)[number]) {
  const c = getCase(id);
  let p = prog({ startedAt: 0 });
  const got: string[] = [];
  while (got.length < c.evidence.length) {
    const e = c.evidence.find((x) => !got.includes(x.id) && isAvailable(x, got))!;
    got.push(e.id);
    p = collectEvidence(p, e.id);
    p = answerLaudo(p, e, e.laudo.answer).progress;
  }
  p = submitBoard({ ...p, phase: 'quadro' }, c, c.challenge.solution).progress;
  p = answerVerdict(p, c, c.verdict.answer).progress;
  return { c, p };
}

describe('pontuação máxima (bate com o limite do servidor)', () => {
  it('2100, 2340 e 2580 por caso; 1035 na rodada relâmpago; 8055 no total', () => {
    expect(CASES.map(maxScore)).toEqual([2100, 2340, 2580]);
    expect(blitzMax(BLITZ.length)).toBe(1035);
    const total = CASES.reduce((s, c) => s + maxScore(c), 0) + blitzMax(BLITZ.length);
    expect(total).toBe(8055);
  });
  it('a migração SQL usa os mesmos limites', () => {
    const sql = readFileSync(resolve(__dirname, '../supabase/migrations/002_ranking_v3.sql'), 'utf8');
    expect(sql).toContain('when 1 then 2100 when 2 then 4440 else 7020');
    expect(sql).toContain('then 1035');
    expect(sql).toContain('between 0 and 8055');
  });
  it('uma partida perfeita atinge exatamente o máximo de cada caso', () => {
    CASE_IDS.forEach((id) => {
      const { c, p } = perfectRun(id);
      let s = newSession('X', 'id', 0, CASE_IDS);
      s = { ...s, cases: { ...s.cases, [id]: { ...p, status: 'in_progress' as const } } };
      s = solveCase(s, c, c.parMs - 1);
      expect(caseScore(s.cases[id])).toBe(maxScore(c));
      expect(grade(caseScore(s.cases[id]), maxScore(c))).toBe('S');
    });
  });
});

describe('combo e laudos', () => {
  it('multiplicador sobe 0,25 por acerto seguido até ×2', () => {
    expect([0, 1, 2, 3, 4, 5, 9].map(comboMult)).toEqual([1, 1.25, 1.5, 1.75, 2, 2, 2]);
  });
  it('acerto de primeira vale 100 × combo e aumenta a sequência', () => {
    const e = c1.evidence[0];
    const r = answerLaudo(prog({ streak: 2 }), e, e.laudo.answer);
    expect(r.correct).toBe(true);
    expect(r.pts).toBe(150);
    expect(r.progress.streak).toBe(3);
    expect(r.progress.laudos[e.id]).toEqual({ picks: [e.laudo.answer], correct: true, done: true });
  });
  it('erro custa 40, zera o combo; acerto na segunda tentativa não pontua', () => {
    const e = c1.evidence[0];
    let r = answerLaudo(prog({ streak: 3 }), e, wrongOf(e.laudo.answer, 3));
    expect(r.pts).toBe(-40);
    expect(r.progress.streak).toBe(0);
    expect(r.done).toBe(false);
    r = answerLaudo(r.progress, e, e.laudo.answer);
    expect(r.pts).toBe(0);
    expect(r.progress.streak).toBe(0);
    expect(caseScore(r.progress)).toBe(0); // −40 + 0 → piso zero
    expect(r.progress.hits).toBe(1);
    expect(r.progress.misses).toBe(1);
  });
  it('dois erros revelam a resposta e encerram o laudo', () => {
    const e = c1.evidence[0];
    const wrongs = [0, 1, 2].filter((i) => i !== e.laudo.answer);
    let p = answerLaudo(prog(), e, wrongs[0]).progress;
    p = answerLaudo(p, e, wrongs[1]).progress;
    expect(p.laudos[e.id].done).toBe(true);
    expect(p.laudos[e.id].correct).toBe(false);
    // depois de encerrado, novas respostas não mudam nada
    expect(answerLaudo(p, e, e.laudo.answer).progress).toBe(p);
  });
  it('repetir a mesma alternativa não pune duas vezes', () => {
    const e = c1.evidence[0];
    const w = wrongOf(e.laudo.answer, 3);
    const p = answerLaudo(prog(), e, w).progress;
    expect(answerLaudo(p, e, w).progress).toBe(p);
  });
  it('coletar a mesma pista duas vezes não soma de novo', () => {
    const p = collectEvidence(collectEvidence(prog(), 'E01'), 'E01');
    expect(p.evidence).toEqual(['E01']);
    expect(caseScore(p)).toBe(PTS.pista);
  });
  it('laudo pendente bloqueia o avanço da investigação', () => {
    const e = c1.evidence[0];
    const p = collectEvidence(prog(), e.id);
    expect(pendingLaudo(c1, p)?.id).toBe(e.id);
    expect(pendingLaudo(c1, answerLaudo(p, e, e.laudo.answer).progress)).toBeUndefined();
  });
});

describe('quadro, veredito, dicas e tempo', () => {
  it('quadro errado custa 75 e zera o combo; certo vale 250 e passa ao veredito', () => {
    let r = submitBoard(prog({ streak: 4 }), c1, ['c2', 'c1', 'c3', 'c4']);
    expect(r.check.wrongPositions).toEqual([0, 1]);
    expect(r.progress.streak).toBe(0);
    expect(caseScore(r.progress)).toBe(0);
    r = submitBoard(r.progress, c1, c1.challenge.solution);
    expect(r.progress.boardSolved).toBe(true);
    expect(r.progress.phase).toBe('veredito');
    expect(r.progress.streak).toBe(0); // acertou na segunda: não soma ao combo
  });
  it('sequência incompleta não é aceita', () => {
    expect(checkSequence(['a', 'b', 'c'], ['a', 'b']).correct).toBe(false);
  });
  it('veredito: 300 × combo de primeira; erro −150', () => {
    const ok = answerVerdict(prog({ streak: 6 }), c1, c1.verdict.answer);
    expect(ok.pts).toBe(600);
    const bad = answerVerdict(prog({ ledger: [{ kind: 'pista', pts: 500 }] }), c1, wrongOf(c1.verdict.answer, 4));
    expect(bad.pts).toBe(-150);
    expect(caseScore(bad.progress)).toBe(350);
    const late = answerVerdict(bad.progress, c1, c1.verdict.answer);
    expect(late.pts).toBe(0);
    expect(late.done).toBe(true);
  });
  it('cada dica custa 100', () => {
    const p = applyHint(prog({ ledger: [{ kind: 'pista', pts: 250 }] }), 'quadro');
    expect(caseScore(p)).toBe(150);
    expect(p.boardHints).toBe(1);
    expect(p.hints).toBe(1);
  });
  it('bônus de tempo integral até a referência e zero no dobro', () => {
    const par = 300_000;
    expect(timeBonus(100_000, par)).toBe(300);
    expect(timeBonus(par, par)).toBe(300);
    expect(timeBonus(450_000, par)).toBe(150);
    expect(timeBonus(600_000, par)).toBe(0);
    expect(timeBonus(10_000_000, par)).toBe(0);
  });
  it('dica da investigação aponta uma pista liberada e ainda não achada', () => {
    const h = nextHint(c1, prog({ evidence: ['E01', 'E05'] }), 'investigacao');
    expect(['E02', 'E03']).toContain(h.target);
  });
  it('dica do quadro usa o roteiro e depois indica uma posição', () => {
    const c = getCase('caso-002');
    expect(nextHint(c, prog(), 'quadro').text).toBe(c.challenge.hints[0]);
    expect(nextHint(c, prog({ boardHints: 2 }), 'quadro').text).toContain('posição 1');
  });
});

describe('cronômetro', () => {
  it('usa timestamps (sobrevive a recarregar) e para no fim', () => {
    expect(elapsedMs({ startedAt: 1_000 }, 61_000)).toBe(60_000);
    expect(elapsedMs({ startedAt: 0, endedAt: 90_000 }, 999_999)).toBe(90_000);
    expect(elapsedMs({}, 5)).toBe(0);
  });
  it('formata em MM:SS', () => {
    expect(formatMMSS(0)).toBe('00:00');
    expect(formatMMSS(65_900)).toBe('01:05');
    expect(formatMMSS(61 * 60_000)).toBe('61:00');
  });
});

describe('progresso da sessão', () => {
  it('só o primeiro caso começa liberado', () => {
    const s = newSession('Equipe', 'id', 0, CASE_IDS);
    expect(CASE_IDS.map((id) => s.cases[id].status)).toEqual(['available', 'locked', 'locked']);
    expect(s.blitz).toEqual(emptyBlitz());
  });
  it('fechar o caso trava o tempo, lança o bônus e libera o próximo; fechar de novo não duplica', () => {
    let s = newSession('Equipe', 'id', 0, CASE_IDS);
    s = { ...s, cases: { ...s.cases, 'caso-001': prog({ startedAt: 1000 }) } };
    s = solveCase(s, c1, 61_000);
    expect(s.cases['caso-001'].status).toBe('solved');
    expect(s.cases['caso-001'].endedAt).toBe(61_000);
    expect(caseScore(s.cases['caso-001'])).toBe(300);
    expect(s.cases['caso-002'].status).toBe('available');
    expect(solveCase(s, c1, 99_000)).toBe(s);
  });
  it('totais somam casos e relâmpago; precisão = acertos ÷ respostas', () => {
    const s = newSession('Equipe', 'id', 0, CASE_IDS);
    s.cases['caso-001'] = prog({ status: 'solved', startedAt: 0, endedAt: 100_000, ledger: [{ kind: 'pista', pts: 400 }], hits: 3, misses: 1, hints: 1 });
    s.cases['caso-002'] = prog({ startedAt: 0, ledger: [{ kind: 'pista', pts: 40 }] });
    s.blitz = { ...s.blitz, score: 60, answers: [{ id: 'b01', pick: true, correct: true }, { id: 'b02', pick: true, correct: false }] };
    const t = sessionTotals(s, 500_000);
    expect(t.solved).toBe(1);
    expect(t.score).toBe(500);
    expect(t.timeMs).toBe(100_000);
    expect(t.accuracy).toBe(Math.round((4 / 6) * 100));
  });
  it('investigação só termina com todas as pistas e laudos resolvidos', () => {
    const { c, p } = perfectRun('caso-002');
    expect(investigationDone(c, p)).toBe(true);
    const missing = { ...p, laudos: { ...p.laudos, E06: { picks: [], correct: false, done: false } } };
    expect(investigationDone(c, missing)).toBe(false);
  });
});

describe('rodada relâmpago', () => {
  it('acerto +30 × combo (+0,1 por acerto, até ×2); erro −30 zera; nunca negativa', () => {
    let b = emptyBlitz();
    let r = answerBlitz(b, BLITZ[0], BLITZ[0].truth);
    expect(r.pts).toBe(30);
    r = answerBlitz(r.blitz, BLITZ[1], BLITZ[1].truth);
    expect(r.pts).toBe(33);
    r = answerBlitz(r.blitz, BLITZ[2], !BLITZ[2].truth);
    expect(r.pts).toBe(-30);
    expect(r.blitz.score).toBe(33);
    r = answerBlitz(r.blitz, BLITZ[3], BLITZ[3].truth);
    expect(r.pts).toBe(30);
    b = answerBlitz(emptyBlitz(), BLITZ[0], !BLITZ[0].truth).blitz;
    expect(b.score).toBe(0);
  });
  it('não aceita resposta repetida nem depois de encerrada', () => {
    const b = answerBlitz(emptyBlitz(), BLITZ[0], true).blitz;
    expect(answerBlitz(b, BLITZ[0], false).blitz).toBe(b);
    const done = { ...b, done: true };
    expect(answerBlitz(done, BLITZ[1], true).blitz).toBe(done);
  });
  it('20 afirmações únicas, com verdadeiras e falsas', () => {
    expect(BLITZ).toHaveLength(20);
    expect(new Set(BLITZ.map((x) => x.id)).size).toBe(20);
    const trues = BLITZ.filter((x) => x.truth).length;
    expect(trues).toBeGreaterThan(6);
    expect(trues).toBeLessThan(14);
  });
  it('embaralhamento é determinístico e muda com a semente', () => {
    const a = seededShuffle(BLITZ, 'x').map((i) => i.id);
    expect(seededShuffle(BLITZ, 'x').map((i) => i.id)).toEqual(a);
    expect(seededShuffle(BLITZ, 'y').map((i) => i.id)).not.toEqual(a);
    expect([...a].sort()).toEqual(BLITZ.map((i) => i.id).sort());
  });
});

describe('nomes e ranking', () => {
  it('valida e limpa o nome', () => {
    expect(validateName(' a ')).not.toBeNull();
    expect(validateName('x'.repeat(31))).not.toBeNull();
    expect(validateName('Equipe Mastócito')).toBeNull();
    expect(sanitizeName('  <b>Equipe</b>   1 ')).toBe('bEquipe/b 1');
  });
  const e = (id: string, name: string, score: number, time: number, acc = 50): RankingEntry => ({
    session_id: id,
    player_name: name,
    cases_solved: 3,
    total_time_ms: time,
    score,
    hints_used: 0,
    accuracy: acc,
    blitz_done: false,
    completed_at: '',
  });
  it('ordena por pontos, depois tempo e precisão; empate total divide a posição', () => {
    const r = rankPositions([e('1', 'A', 3000, 500), e('2', 'B', 4000, 900), e('3', 'C', 4000, 600), e('4', 'D', 4000, 600, 80), e('5', 'E', 4000, 600, 80)]);
    expect(r.map((x) => x.player_name)).toEqual(['D', 'E', 'C', 'B', 'A']);
    expect(r.map((x) => x.position)).toEqual([1, 1, 3, 4, 5]);
  });
  it('mesmo nome (ignorando acento e maiúsculas) fica só com o melhor resultado', () => {
    const r = rankPositions([e('1', 'Equipe Mastócito', 2000, 500), e('2', 'equipe mastocito', 3500, 900), e('3', 'Outra', 1000, 100)]);
    expect(r.map((x) => x.session_id)).toEqual(['2', '3']);
  });
});

describe('persistência', () => {
  it('salva e recupera a sessão v3; ignora dados corrompidos e versões antigas', () => {
    const kv = memoryKV();
    const st = createStore(kv);
    const s = newSession('Equipe', 'abc', 5, CASE_IDS);
    s.cases['caso-001'] = prog({ startedAt: 123, evidence: ['E01'] });
    st.saveSession(s);
    expect(createStore(kv).getSession()?.cases['caso-001'].startedAt).toBe(123);
    kv.setItem(KEYS.session, '{quebrado');
    expect(createStore(kv).getSession()).toBeNull();
    kv.setItem(KEYS.session, JSON.stringify({ ...s, version: 2 }));
    expect(createStore(kv).getSession()).toBeNull();
  });
});

describe('integridade do conteúdo', () => {
  it('18 pistas (5 + 6 + 7) e sequências de 4, 5 e 6 etapas', () => {
    expect(CASES.map((c) => c.evidence.length)).toEqual([5, 6, 7]);
    expect(CASES.map((c) => c.challenge.solution.length)).toEqual([4, 5, 6]);
  });

  it.each(CASES.map((c) => [c.id, c] as const))('%s: laudos e veredito bem formados, com respostas variadas', (_id, c) => {
    c.evidence.forEach((ev) => {
      expect(ev.laudo.options).toHaveLength(3);
      expect(ev.laudo.answer).toBeGreaterThanOrEqual(0);
      expect(ev.laudo.answer).toBeLessThan(3);
      expect(new Set(ev.laudo.options).size).toBe(3);
      expect(ev.laudo.explain.length).toBeGreaterThan(20);
    });
    expect(c.verdict.options).toHaveLength(4);
    expect(c.verdict.answer).toBeLessThan(4);
    // a resposta certa não pode estar sempre na mesma posição
    expect(new Set(c.evidence.map((e) => e.laudo.answer)).size).toBeGreaterThan(1);
  });

  it.each(CASES.map((c) => [c.id, c] as const))('%s: pré-condições, alfinetes e figuras apontam para itens que existem', (_id, c) => {
    const ids = new Set(c.evidence.map((x) => x.id));
    c.evidence.forEach((ev) => {
      ev.requires.forEach((r) => expect(ids.has(r), `${ev.id} requer ${r}`).toBe(true));
      expect(ev.hotspots.length > 0 || !!ev.panel, `${ev.id} sem local`).toBe(true);
      ev.hotspots.forEach((h) => {
        const scene = c.scenes.find((s) => s.id === h.sceneId);
        expect(scene, h.sceneId).toBeDefined();
        if (h.on) expect(scene!.sprites.some((s) => s.id === h.on), `${ev.id} → ${h.on}`).toBe(true);
        [h.x, h.y].forEach((v) => {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(100);
        });
      });
    });
    c.scenes.forEach((s) => {
      expect(Math.abs(s.ratio - RATIO[s.background]), `${s.id}: proporção do cenário`).toBeLessThan(0.02);
      s.sprites.forEach((sp) => {
        expect(RATIO[sp.image], sp.image).toBeDefined();
        const right = sp.left + (sp.height * RATIO[sp.image]) / s.ratio;
        expect(right, `${sp.id} sai do cenário`).toBeLessThanOrEqual(101);
        expect(sp.bottom + sp.height, `${sp.id} passa do topo`).toBeLessThanOrEqual(100);
      });
    });
    // todas as pistas são alcançáveis na ordem permitida
    const got: string[] = [];
    for (let g = 0; g < 20 && got.length < c.evidence.length; g++) {
      const next = c.evidence.find((x) => !got.includes(x.id) && isAvailable(x, got));
      if (next) got.push(next.id);
    }
    expect(got).toHaveLength(c.evidence.length);
  });

  it.each(CASES.map((c) => [c.id, c] as const))('%s: desafio solucionável e personagens existentes', (_id, c) => {
    expect(new Set(c.challenge.solution)).toEqual(new Set(c.challenge.cards.map((k) => k.id)));
    [...c.intro, ...c.analysis.lines].forEach((l) => expect(CHARACTERS[l.speaker], l.speaker).toBeDefined());
    c.evidence.forEach((ev) => ev.interaction.kind === 'talk' && expect(CHARACTERS[ev.interaction.speaker]).toBeDefined());
  });

  it('todas as imagens referenciadas existem em public/', () => {
    const missing = allImages().filter((src) => !existsSync(resolve(__dirname, '../public', src.replace(/^\//, ''))));
    expect(missing).toEqual([]);
  });
});

describe('orientação gratuita (regressão: jogador perdido no cenário)', () => {
  const c3 = getCase('caso-003');
  it('nunca custa pontos e nunca fala de ciência: só aponta o lugar', () => {
    const p = prog({ ledger: [{ kind: 'pista', pts: 100 }] });
    const g = guide(c1, p, 'curral');
    expect(g.action.kind).toBe('pin');
    expect(caseScore(p)).toBe(100);
    // o texto é o rótulo do alfinete, não o conteúdo da pista
    c1.evidence.forEach((e) => expect(g.text).not.toContain(e.text));
  });
  it('laudo pendente vem antes de qualquer outra orientação', () => {
    const p = collectEvidence(prog(), 'E01');
    expect(guide(c1, p, 'curral').action).toEqual({ kind: 'laudo', evidence: 'E01' });
  });
  it('sem alfinetes na cena atual, aponta o painel de análise', () => {
    let p = prog();
    for (const id of ['E01', 'E05']) {
      const e = c1.evidence.find((x) => x.id === id)!;
      p = answerLaudo(collectEvidence(p, id), e, e.laudo.answer).progress;
    }
    // E02 (cenário) já está liberada → primeiro o cenário
    expect(guide(c1, p, 'curral').action).toMatchObject({ kind: 'pin', evidence: 'E02' });
    const e2 = c1.evidence.find((x) => x.id === 'E02')!;
    p = answerLaudo(collectEvidence(p, 'E02'), e2, e2.laudo.answer).progress;
    expect(guide(c1, p, 'curral').action).toMatchObject({ kind: 'panel', evidence: 'E03' });
  });
  it('Caso 003: depois da carteira (E03) aponta a área liberada do laboratório', () => {
    let p = prog();
    const ids = ['E01', 'E02', 'E03', 'E04'];
    for (const id of ids) {
      const e = c3.evidence.find((x) => x.id === id)!;
      p = answerLaudo(collectEvidence(p, id), e, e.laudo.answer).progress;
    }
    expect(guide(c3, p, 'curral').action).toEqual({ kind: 'scene', scene: 'laboratorio' });
    expect(guide(c3, p, 'laboratorio').action).toMatchObject({ kind: 'pin', evidence: 'E05' });
  });
  it('seguir só a orientação conclui os três casos (nenhuma pista fica inalcançável)', () => {
    CASES.forEach((c) => {
      let p = prog();
      let scene = c.scenes[0].id;
      for (let step = 0; step < 60; step++) {
        const g = guide(c, p, scene);
        if (g.action.kind === 'analysis') break;
        if (g.action.kind === 'scene') scene = g.action.scene;
        else {
          const id = g.action.evidence;
          const e = c.evidence.find((x) => x.id === id)!;
          if (g.action.kind !== 'laudo') p = collectEvidence(p, id);
          p = answerLaudo(p, e, e.laudo.answer).progress;
        }
      }
      expect(investigationDone(c, p), c.id).toBe(true);
    });
  });
  it('contadores e dependências das pistas', () => {
    const p = prog({ evidence: ['E01'] });
    expect(evidenceCounts(c1, p)).toEqual({ registrada: 1, disponivel: 3, bloqueada: 1 });
    const e4 = c1.evidence.find((x) => x.id === 'E04')!;
    expect(evidenceState(e4, p.evidence)).toBe('bloqueada');
    expect(missingRequirements(e4, p.evidence)).toEqual(['E03']);
  });
});

describe('dificuldade da versão 3.1', () => {
  it('rodada relâmpago de 45 s e tempos de referência de 4, 6 e 8 minutos', () => {
    expect(BLITZ_SECONDS).toBe(45);
    expect(CASES.map((c) => c.parMs / 60_000)).toEqual([4, 6, 8]);
  });
  it('a pontuação máxima não mudou (o limite do servidor continua válido)', () => {
    expect(CASES.map(maxScore)).toEqual([2100, 2340, 2580]);
  });
});
