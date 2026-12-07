// Gerenciador central de áudio.
// • Efeitos: Web Audio API (baixa latência, várias reproduções simultâneas controladas).
// • Música/ambiente: um único elemento <audio> por canal, em loop (nunca duplica).
// • Nada toca antes da primeira interação do usuário (regra do Safari/Chrome mobile).
import type { AudioPrefs } from '../types/game';

const base = '/assets/audio/';

export const SFX = {
  clique: 'clique.mp3',
  transicao: 'transicao.mp3',
  pasta: 'abrir-pasta.mp3',
  papel: 'papel.mp3',
  papelManuseio: 'papel-manuseio.mp3',
  descoberta: 'coleta.mp3',
  exame: 'exame.mp3',
  acerto: 'acerto.mp3',
  erro: 'erro.mp3',
  notificacao: 'notificacao.mp3',
  carimbo: 'carimbo.mp3',
  fase: 'fase-concluida.mp3',
  desbloqueio: 'desbloqueio.mp3',
  vitoria: 'vitoria.mp3',
  pontos: 'contagem-pontos.mp3',
} as const;

export type SfxName = keyof typeof SFX;

/** Vibração: acerto é um toque curto; erro, dois toques — dá para sentir sem olhar a tela. */
const HAPTIC: Partial<Record<SfxName, number | number[]>> = {
  acerto: 14,
  carimbo: 14,
  descoberta: 10,
  erro: [35, 45, 35],
};
export type Track = 'trilha' | 'rural' | 'laboratorio' | null;

const TRACKS: Record<Exclude<Track, null>, { file: string; gain: number }> = {
  trilha: { file: 'trilha-misterio.mp3', gain: 0.55 },
  rural: { file: 'ambiente-rural.mp3', gain: 0.8 },
  laboratorio: { file: 'ambiente-laboratorio.mp3', gain: 0.7 },
};

class AudioManager {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private loading = new Map<SfxName, Promise<AudioBuffer | null>>();
  private lastPlay = new Map<SfxName, number>();
  private active = 0;
  private music: HTMLAudioElement | null = null;
  private currentTrack: Track = null;
  private wantedTrack: Track = null;
  private unlocked = false;
  private prefs: AudioPrefs = { muted: false, music: 0.35, sfx: 0.7 };

  setPrefs(p: AudioPrefs) {
    this.prefs = p;
    if (this.sfxGain && this.ctx) this.sfxGain.gain.value = p.muted ? 0 : p.sfx;
    this.applyMusicVolume();
    if (p.muted) this.music?.pause();
    else if (this.unlocked && this.wantedTrack) this.playTrack(this.wantedTrack);
  }

  /** Chamar dentro de um gesto do usuário. */
  unlock() {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') void this.ctx.resume();
      return;
    }
    this.unlocked = true;
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.prefs.muted ? 0 : this.prefs.sfx;
        this.sfxGain.connect(this.ctx.destination);
        // pré-carrega os efeitos mais usados
        (['clique', 'descoberta', 'acerto', 'erro', 'papel'] as SfxName[]).forEach((n) => void this.load(n));
      }
    } catch {
      this.ctx = null;
    }
    if (this.wantedTrack) this.playTrack(this.wantedTrack);
  }

  private load(name: SfxName): Promise<AudioBuffer | null> {
    if (this.buffers.has(name)) return Promise.resolve(this.buffers.get(name)!);
    if (this.loading.has(name)) return this.loading.get(name)!;
    const ctx = this.ctx;
    if (!ctx) return Promise.resolve(null);
    const pr = fetch(base + SFX[name])
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((ab) => new Promise<AudioBuffer>((res, rej) => ctx.decodeAudioData(ab, res, rej)))
      .then((buf) => {
        this.buffers.set(name, buf);
        return buf;
      })
      .catch(() => null);
    this.loading.set(name, pr);
    return pr;
  }

  play(name: SfxName) {
    this.buzz(name);
    if (!this.unlocked || this.prefs.muted || !this.ctx || !this.sfxGain) return;
    const now = performance.now();
    if (now - (this.lastPlay.get(name) ?? 0) < 90) return; // evita repetição em rajada
    if (this.active >= 5) return; // evita sobreposição excessiva
    this.lastPlay.set(name, now);
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    void this.load(name).then((buf) => {
      if (!buf || !this.ctx || !this.sfxGain) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.sfxGain);
      this.active++;
      src.onended = () => (this.active = Math.max(0, this.active - 1));
      src.start();
    });
  }

  /** Vibração curta nos celulares que suportam (Android). Segue o "mudo" do jogo. */
  private buzz(name: SfxName) {
    const pattern = HAPTIC[name];
    if (!pattern || this.prefs.muted || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(pattern);
    } catch {
      /* alguns navegadores bloqueiam vibração sem gesto do usuário */
    }
  }

  /** Troca a faixa de fundo; a mesma faixa nunca é reiniciada nem duplicada. */
  playTrack(track: Track) {
    this.wantedTrack = track;
    if (!this.unlocked || this.prefs.muted) return;
    if (track === this.currentTrack && this.music && !this.music.paused) return;
    if (!track) {
      this.music?.pause();
      this.currentTrack = null;
      return;
    }
    if (!this.music) {
      this.music = new Audio();
      this.music.loop = true;
      this.music.preload = 'auto';
    }
    if (this.currentTrack !== track) {
      this.music.src = base + TRACKS[track].file;
      this.currentTrack = track;
    }
    this.applyMusicVolume();
    void this.music.play().catch(() => undefined);
  }

  pauseBackground() {
    this.music?.pause();
  }

  resumeBackground() {
    if (this.wantedTrack) this.playTrack(this.wantedTrack);
  }

  private applyMusicVolume() {
    if (!this.music || !this.currentTrack) return;
    this.music.volume = Math.min(1, this.prefs.music * TRACKS[this.currentTrack].gain);
    this.music.muted = this.prefs.muted;
  }
}

export const audio = new AudioManager();

// Pausa a música quando o app vai para segundo plano (e retoma ao voltar).
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pauseBackground();
    else audio.resumeBackground();
  });
}
