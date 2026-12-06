import { useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { Modal } from './ui';

/** Ícone de configurações de áudio: silenciar, volume da música e dos efeitos (preferências salvas). */
export function AudioSettings() {
  const { audioPrefs, setAudioPrefs, sfx } = useGame();
  const [open, setOpen] = useState(false);
  const Icon = audioPrefs.muted ? VolumeX : Volume2;
  return (
    <>
      <button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label={audioPrefs.muted ? 'Áudio desligado. Abrir configurações de áudio' : 'Configurações de áudio'}>
        <Icon size={22} />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Áudio" kicker="Configurações">
        <div className="flex flex-col gap-5">
          <button
            type="button"
            onClick={() => setAudioPrefs({ ...audioPrefs, muted: !audioPrefs.muted })}
            aria-pressed={audioPrefs.muted}
            className="flex min-h-[56px] items-center justify-between rounded-2xl border-2 border-cyan/40 bg-graphite/70 px-4 font-bold"
          >
            <span className="flex items-center gap-3">
              <Icon size={22} aria-hidden="true" /> {audioPrefs.muted ? 'Som desligado' : 'Som ligado'}
            </span>
            <span className={`relative h-7 w-12 rounded-full transition ${audioPrefs.muted ? 'bg-cream/25' : 'bg-cyan'}`} aria-hidden="true">
              <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${audioPrefs.muted ? 'left-1' : 'left-6'}`} />
            </span>
          </button>
          {(
            [
              ['music', 'Música e ambiente', Music],
              ['sfx', 'Efeitos sonoros', Volume2],
            ] as const
          ).map(([key, label, I]) => (
            <label key={key} className="flex flex-col gap-2 font-bold">
              <span className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <I size={18} aria-hidden="true" /> {label}
                </span>
                <span className="font-title text-lg">{Math.round(audioPrefs[key] * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioPrefs[key]}
                disabled={audioPrefs.muted}
                onChange={(e) => setAudioPrefs({ ...audioPrefs, [key]: Number(e.target.value) })}
                onPointerUp={() => key === 'sfx' && sfx('descoberta')}
                className="h-11 w-full accent-arcade"
              />
            </label>
          ))}
          <p className="text-sm text-cream/70">O som começa depois do primeiro toque na tela.</p>
        </div>
      </Modal>
    </>
  );
}
