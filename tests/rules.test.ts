import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allImages } from '../src/data/assets';
import { CASES, CASE_IDS, getCase } from '../src/data/cases';
import { CHARACTERS } from '../src/data/characters';
import { createStore, memoryKV, KEYS } from '../src/services/storage';
import type { CaseProgress, RankingEntry } from '../src/types/game';
import {
  boardUnlocked,
  caseScore,
  checkSequence,
  correctRelations,
  elapsedMs,
  emptyProgress,
  formatMMSS,
  isAvailable,
  maxScore,
  newSession,
  nextHint,
  rankPositions,
  sanitizeName,
  sessionTotals,
  solveCase,
  validateName,
} from '../src/utils/rules';

const prog = (o: Partial<CaseProgress> = {}): CaseProgress => ({ ...emptyProgress('in_progress'), ...o });

describe('pontuação (roteiros)', () => {
  it('pontuação máxima de cada caso bate com os roteiros: 1050, 1200 e 1350 (total 3600)', () => {
    expect(CASES.map(maxScore)).toEqual([1050, 1200, 1350]);
    expect(CASES.reduce((s, c) => s + maxScore(c), 0)).toBe(3600);
  });

  it('soma evidências, relações, solução, dicas e erros', () => {
    const p = prog({ status: 'solved', evidence: ['E01', 'E02'], relationsScored: ['a>b'], hints: 1, errors: 2 });
    expect(caseScore(p)).toBe(2 * 50 + 100 + 500 - 50 - 50);
  });

  it('nunca fica negativa', () => {
    expect(caseScore(prog({ hints: 5, errors: 4 }))).toBe(0);
  });
});

describe('quadro de evidências', () => {
  const sol = ['c1', 'c2', 'c3', 'c4'];
  it('reconhece a sequência correta', () => {
    const r = checkSequence(sol, sol);
    expect(r.correct).toBe(true);
    expect(r.relations).toHaveLength(3);
  });
  it('aponta posições erradas e conta relações certas parciais', () => {
    const r = checkSequence(sol, ['c2', 'c1', 'c3', 'c4']);
    expect(r.correct).toBe(false);
    expect(r.wrongPositions).toEqual([0, 1]);
    expect(r.relations).toEqual(['c3>c4']);
  });
  it('relações invertidas não pontuam', () => {
    expect(correctRelations(sol, ['c4', 'c3', 'c2', 'c1'])).toEqual([]);
  });
  it('sequência incompleta não é aceita', () => {
    expect(checkSequence(sol, ['c1', 'c2', 'c3']).correct).toBe(false);
  });
});

describe('cronômetro', () => {
  it('usa timestamps e sobrevive a recarregamentos', () => {
    const p = { startedAt: 1_000, endedAt: undefined };
    expect(elapsedMs(p, 61_000)).toBe(60_000);
    expect(elapsedMs(p, 125_000)).toBe(124_000);
  });
  it('para no horário de conclusão', () => {
    expect(elapsedMs({ startedAt: 0, endedAt: 90_000 }, 999_999)).toBe(90_000);
  });
  it('formata em MM:SS', () => {
    expect(formatMMSS(0)).toBe('00:00');
    expect(formatMMSS(65_900)).toBe('01:05');
    expect(formatMMSS(61 * 60_000)).toBe('61:00');
  });
});

describe('desbloqueio e progresso', () => {
  it('só o primeiro caso começa disponível', () => {
    const s = newSession('Equipe', 'id', 0, CASE_IDS);
    expect(CASE_IDS.map((id) => s.cases[id].status)).toEqual(['available', 'locked', 'locked']);
  });
  it('solucionar desbloqueia o próximo e fixa o tempo final', () => {
    let s = newSession('Equipe', 'id', 0, CASE_IDS);
    s = { ...s, cases: { ...s.cases, 'caso-001': { ...s.cases['caso-001'], status: 'in_progress', startedAt: 1000 } } };
    s = solveCase(s, getCase('caso-001'), 61_000);
    expect(s.cases['caso-001'].status).toBe('solved');
    expect(s.cases['caso-001'].endedAt).toBe(61_000);
    expect(s.cases['caso-002'].status).toBe('available');
    expect(s.cases['caso-003'].status).toBe('locked');
  });
  it('totais contam o tempo apenas dos casos solucionados', () => {
    const s = newSession('Equipe', 'id', 0, CASE_IDS);
    s.cases['caso-001'] = prog({ status: 'solved', startedAt: 0, endedAt: 100_000, evidence: ['E01'], hints: 1 });
    s.cases['caso-002'] = prog({ startedAt: 0 });
    const t = sessionTotals(s, 500_000);
    expect(t).toEqual({ solved: 1, score: 50 + 500 - 50, timeMs: 100_000, hints: 1 });
  });
});

describe('dicas', () => {
  it('na investigação aponta uma pista disponível ainda não encontrada', () => {
    const c = getCase('caso-001');
    const h = nextHint(c, prog({ evidence: ['E01', 'E05'] }), 'investigacao', 0);
    expect(['E02', 'E03']).toContain(h.target);
  });
  it('no quadro usa as dicas do roteiro e depois orienta uma posição', () => {
    const c = getCase('caso-002');
    expect(nextHint(c, prog(), 'quadro', 0).text).toBe(c.challenge.hints[0]);
    expect(nextHint(c, prog(), 'quadro', 2).text).toContain('posição 1');
  });
});

describe('nomes e ranking', () => {
  it('valida e limpa o nome', () => {
    expect(validateName(' a ')).not.toBeNull();
    expect(validateName('x'.repeat(31))).not.toBeNull();
    expect(validateName('Equipe Mastócito')).toBeNull();
    expect(sanitizeName('  <b>Equipe</b>   1 ')).toBe('bEquipe/b 1');
  });
  const e = (name: string, cases: number, time: number, score: number, hints: number): RankingEntry => ({
    session_id: name,
    player_name: name,
    cases_solved: cases,
    total_time_ms: time,
    score,
    hints_used: hints,
    completed_at: '',
  });
  it('ordena por casos, tempo, pontuação e dicas; empates totais dividem a posição', () => {
    const r = rankPositions([e('A', 2, 100, 1000, 0), e('B', 3, 900, 2000, 3), e('C', 3, 500, 2000, 1), e('D', 3, 500, 2500, 1), e('E', 3, 500, 2500, 1)]);
    expect(r.map((x) => x.player_name)).toEqual(['D', 'E', 'C', 'B', 'A']);
    expect(r.map((x) => x.position)).toEqual([1, 1, 3, 4, 5]);
  });
});

describe('persistência', () => {
  it('salva e recupera a sessão; ignora dados corrompidos', () => {
    const kv = memoryKV();
    const st = createStore(kv);
    const s = newSession('Equipe', 'abc', 5, CASE_IDS);
    s.cases['caso-001'] = prog({ startedAt: 123, evidence: ['E01'] });
    st.saveSession(s);
    const back = createStore(kv).getSession();
    expect(back?.cases['caso-001'].startedAt).toBe(123);
    expect(back?.cases['caso-001'].evidence).toEqual(['E01']);
    kv.setItem(KEYS.session, '{quebrado');
    expect(createStore(kv).getSession()).toBeNull();
  });
  it('preferências de áudio com volume inicial moderado', () => {
    const st = createStore(memoryKV());
    expect(st.getAudio().muted).toBe(false);
    st.setAudio({ muted: true, music: 0.2, sfx: 0.4 });
    expect(st.getAudio()).toEqual({ muted: true, music: 0.2, sfx: 0.4 });
  });
});

describe('integridade dos casos', () => {
  it('total de 18 evidências (5 + 6 + 7)', () => {
    expect(CASES.map((c) => c.evidence.length)).toEqual([5, 6, 7]);
  });

  it.each(CASES.map((c) => [c.id, c] as const))('%s: pré-condições existem, todas as pistas são alcançáveis e têm local', (_id, c) => {
    const ids = new Set(c.evidence.map((x) => x.id));
    c.evidence.forEach((ev) => {
      ev.requires.forEach((r) => expect(ids.has(r), `${ev.id} requer ${r}`).toBe(true));
      expect(ev.hotspots.length > 0 || !!ev.panel, `${ev.id} sem local`).toBe(true);
      ev.hotspots.forEach((h) => {
        expect(c.scenes.some((s) => s.id === h.sceneId)).toBe(true);
        expect(h.x).toBeGreaterThanOrEqual(0);
        expect(h.x).toBeLessThanOrEqual(100);
        expect(h.y).toBeGreaterThanOrEqual(0);
        expect(h.y).toBeLessThanOrEqual(100);
      });
    });
    // simula coletar na ordem permitida
    const got: string[] = [];
    for (let guard = 0; guard < 20 && got.length < c.evidence.length; guard++) {
      const next = c.evidence.find((x) => !got.includes(x.id) && isAvailable(x, got));
      if (next) got.push(next.id);
    }
    expect(got).toHaveLength(c.evidence.length);
    expect(boardUnlocked(c, prog({ evidence: got }))).toBe(true);
    expect(boardUnlocked(c, prog({ evidence: got.slice(1) }))).toBe(false);
  });

  it.each(CASES.map((c) => [c.id, c] as const))('%s: desafio solucionável e personagens existentes', (_id, c) => {
    expect(new Set(c.challenge.solution)).toEqual(new Set(c.challenge.cards.map((k) => k.id)));
    expect(checkSequence(c.challenge.solution, c.challenge.solution).correct).toBe(true);
    [...c.intro, ...c.analysis.lines].forEach((l) => expect(CHARACTERS[l.speaker], l.speaker).toBeDefined());
    c.evidence.forEach((ev) => ev.interaction.kind === 'talk' && expect(CHARACTERS[ev.interaction.speaker]).toBeDefined());
  });

  it('sequências do roteiro: 4, 5 e 6 etapas', () => {
    expect(CASES.map((c) => c.challenge.solution.length)).toEqual([4, 5, 6]);
  });

  it('caso 003 identifica os dados como simulados (42, 27, 12)', () => {
    const ev = getCase('caso-003').evidence.find((x) => x.id === 'E04')!;
    expect(ev.interaction.kind).toBe('chart');
    if (ev.interaction.kind === 'chart') {
      expect(ev.interaction.bars.map((b) => b.value)).toEqual([42, 27, 12]);
      expect(ev.interaction.note.toLowerCase()).toContain('simulados');
    }
  });

  it('nenhuma imagem quebrada', () => {
    allImages().forEach((src) => expect(existsSync(resolve(__dirname, '..', 'public', src.replace(/^\//, ''))), src).toBe(true));
  });
});
