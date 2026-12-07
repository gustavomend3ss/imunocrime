import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { KeyRound, Maximize2, MonitorPlay, RefreshCw, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useGame } from '../context/GameContext';
import { A } from '../data/assets';
import { fetchRanking, isShared, resetRanking } from '../services/ranking';
import type { RankingEntry } from '../types/game';
import { BackButton, Button, Sheet } from '../components/ui';
import { formatMMSS } from '../utils/rules';

type Row = RankingEntry & { position: number };
const MEDALS = [A.objects.medalhaOuro, A.objects.medalhaPrata, A.objects.medalhaBronze];

function useRanking(intervalMs: number) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState<Date | null>(null);
  const load = useCallback(async () => {
    try {
      setRows(await fetchRanking());
      setError('');
      setUpdated(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao carregar');
      setRows((r) => r ?? []);
    }
  }, []);
  useEffect(() => {
    void load();
    const id = window.setInterval(load, intervalMs);
    return () => window.clearInterval(id);
  }, [load, intervalMs]);
  return { rows, error, updated, load };
}

const Cases = ({ n }: { n: number }) => (
  <span className="inline-flex gap-0.5" aria-label={`${n} de 3 casos`}>
    {[0, 1, 2].map((i) => (
      <span key={i} className={`h-2 w-2 rounded-full bg-current ${i < n ? '' : 'opacity-25'}`} />
    ))}
  </span>
);

/** Modo telão: para projetar durante a aula (atualiza sozinho e mostra o QR code do jogo). */
function Telao({ onClose }: { onClose: () => void }) {
  const { rows, updated } = useRanking(8000);
  const [qr, setQr] = useState('');
  const url = typeof window !== 'undefined' ? window.location.origin : '';
  useEffect(() => {
    QRCode.toDataURL(url, { margin: 1, width: 320, color: { dark: '#14231D', light: '#F5F1E8' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [url]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    };
  }, [onClose]);

  const podium = (rows ?? []).slice(0, 3);
  const rest = (rows ?? []).slice(3, 15);
  const fullscreen = () => document.documentElement.requestFullscreen?.().catch(() => undefined);

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-mata p-6 lg:p-10" role="dialog" aria-modal="true" aria-label="Ranking no telão">
      <div className="mx-auto grid max-w-[1500px] gap-8 lg:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-5">
          <img src={A.branding.logo} alt="ImunoCrime" className="w-full max-w-[280px]" />
          <h1 className="h-display text-4xl">Ranking da turma</h1>
          {qr && (
            <figure className="folha w-fit p-3">
              <img src={qr} alt={`QR code para ${url}`} className="h-56 w-56" />
              <figcaption className="mt-2 text-center font-display text-lg font-bold">{url.replace(/^https?:\/\//, '')}</figcaption>
            </figure>
          )}
          <p className="text-lg leading-snug text-papel/80">Aponte a câmera, digite seu nome e resolva os três casos. Os pontos aparecem aqui em segundos.</p>
          <p className="text-sm text-papel/50">{updated ? `Atualizado às ${updated.toLocaleTimeString('pt-BR')}` : 'Carregando…'}</p>
          <div className="flex gap-2">
            <button type="button" className="icon-btn" onClick={fullscreen} aria-label="Tela cheia">
              <Maximize2 size={20} />
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Sair do modo telão">
              <X size={20} />
            </button>
          </div>
        </aside>

        <section className="flex flex-col gap-6">
          {podium.length === 0 ? (
            <p className="folha p-8 text-center text-2xl">Ninguém pontuou ainda. O primeiro caso resolvido aparece aqui.</p>
          ) : (
            <ol className="grid gap-4 md:grid-cols-3">
              {podium.map((r) => (
                <motion.li
                  layout
                  key={r.session_id}
                  className={`relative flex flex-col items-center gap-2 rounded-[14px] p-6 text-center shadow-folha ${r.position === 1 ? 'bg-ouro text-breu md:order-2 md:-mt-4' : r.position === 2 ? 'bg-papel text-tinta md:order-1' : 'bg-kraft text-tinta md:order-3'}`}
                >
                  <img src={MEDALS[r.position - 1]} alt={`${r.position}º lugar`} className="h-20 w-auto" />
                  <strong className="h-display line-clamp-2 w-full break-words text-2xl xl:text-3xl">{r.player_name}</strong>
                  <span className="num font-display text-5xl font-extrabold">{r.score}</span>
                  <span className="num flex items-center gap-3 text-lg">
                    <Cases n={r.cases_solved} /> {formatMMSS(r.total_time_ms)} · {r.accuracy}%
                  </span>
                </motion.li>
              ))}
            </ol>
          )}
          {rest.length > 0 && (
            <ol className="grid gap-2 2xl:grid-cols-2" start={4}>
              <AnimatePresence>
                {rest.map((r) => (
                  <motion.li layout key={r.session_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mesa flex items-center gap-4 px-5 py-3 text-xl">
                    <span className="num w-10 font-display font-bold text-papel/70">{r.position}º</span>
                    <strong className="min-w-0 flex-1 truncate font-display">{r.player_name}</strong>
                    <Cases n={r.cases_solved} />
                    <span className="num w-20 text-right text-papel/70">{formatMMSS(r.total_time_ms)}</span>
                    <span className="num w-20 text-right font-display font-extrabold text-brilho">{r.score}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

export function Ranking() {
  const { go, session, track } = useGame();
  const { rows, error, load } = useRanking(15000);
  const [telao, setTelao] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('telao'));
  const [admin, setAdmin] = useState(false);
  const [pin, setPin] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => track('trilha'), [track]);

  const doReset = async () => {
    setBusy(true);
    setAdminMsg('');
    try {
      const n = await resetRanking(pin.trim());
      setAdminMsg(`Ranking zerado: ${n} ${n === 1 ? 'resultado removido' : 'resultados removidos'}.`);
      setPin('');
      void load();
    } catch (e) {
      setAdminMsg(e instanceof Error ? e.message : 'Não foi possível zerar o ranking.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="flex items-center gap-2">
        <BackButton onClick={() => go('menu')} label="Voltar ao menu" />
        <h1 className="h-display flex-1 text-3xl">Ranking</h1>
        <button type="button" className="icon-btn" onClick={() => void load()} aria-label="Atualizar ranking">
          <RefreshCw size={18} />
        </button>
      </header>
      {!isShared && <p className="rounded-[10px] bg-lamina/25 p-3 text-sm">Modo local: este ranking existe só neste aparelho.</p>}
      <Button variant="papel" icon={<MonitorPlay size={18} />} onClick={() => setTelao(true)}>
        Abrir no telão da sala
      </Button>
      <p className="text-sm text-papel/65">Ordem: maior pontuação, depois menor tempo e maior precisão. Cada nome aparece uma vez, com o melhor resultado.</p>

      {rows === null ? (
        <p className="text-center">Carregando…</p>
      ) : rows.length === 0 && error ? (
        <div className="mesa flex flex-col items-center gap-3 p-4 text-center" role="alert">
          <p>
            Não foi possível carregar o ranking ({error}). Confira a internet; a lista tenta de novo sozinha a cada 15 segundos.
          </p>
          <Button variant="linha" icon={<RefreshCw size={18} />} onClick={() => void load()}>
            Tentar de novo
          </Button>
        </div>
      ) : rows.length === 0 ? (
        <p className="mesa p-4 text-center">Nenhum resultado ainda. O primeiro caso resolvido aparece aqui.</p>
      ) : (
        <ol className="flex flex-col gap-2" aria-label="Classificação">
          {rows.map((r, i) => {
            const me = session?.sessionId === r.session_id;
            const top = r.position <= 3;
            return (
              <motion.li
                key={r.session_id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 12) * 0.03 }}
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 ${top ? 'folha' : 'mesa'} ${me ? 'ring-2 ring-brilho' : ''}`}
              >
                <span className="grid w-9 shrink-0 place-items-center">
                  {top ? <img src={MEDALS[r.position - 1]} alt={`${r.position}º lugar`} className="h-10 w-auto" /> : <span className="num font-display text-lg font-bold">{r.position}º</span>}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate font-display text-base font-bold">
                    {r.player_name}
                    {me && <span className="ml-1 text-sm font-normal opacity-70">(você)</span>}
                  </strong>
                  <span className="num flex items-center gap-2 text-xs opacity-75">
                    <Cases n={r.cases_solved} /> {formatMMSS(r.total_time_ms)} · precisão {r.accuracy}%{r.blitz_done ? ' · relâmpago' : ''}
                  </span>
                </span>
                <span className="num font-display text-xl font-extrabold">{r.score}</span>
              </motion.li>
            );
          })}
        </ol>
      )}

      <button type="button" className="mt-auto flex min-h-[44px] items-center justify-center gap-2 text-sm text-papel/60 underline underline-offset-4" onClick={() => setAdmin(true)}>
        <KeyRound size={16} aria-hidden="true" /> Área do professor
      </button>
      <Sheet open={admin} onClose={() => setAdmin(false)} title="Zerar o ranking" label="Professor">
        <div className="flex flex-col gap-3">
          <p className="text-sm">Apaga todos os resultados do ranking {isShared ? 'da turma' : 'local'}. Use antes de começar a competição.</p>
          {isShared && (
            <label className="flex flex-col gap-1 font-bold">
              PIN do professor
              <input
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                type="password"
                autoComplete="off"
                className="min-h-[52px] rounded-[10px] border-2 border-papel/25 bg-breu px-3 text-lg text-papel focus:border-brilho focus:outline-none"
              />
            </label>
          )}
          {adminMsg && (
            <p role="status" className="text-sm text-brilho">
              {adminMsg}
            </p>
          )}
          <Button variant="carimbo" onClick={doReset} disabled={busy || (isShared && pin.trim().length < 4)}>
            {busy ? 'Verificando…' : 'Zerar ranking'}
          </Button>
        </div>
      </Sheet>
      {telao && <Telao onClose={() => setTelao(false)} />}
    </div>
  );
}
