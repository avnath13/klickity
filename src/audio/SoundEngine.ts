/**
 * SoundEngine — plays real recorded switch samples via the Web Audio API.
 *
 * Samples come from the kbsim project (MIT, see public/sounds/NOTICE.md) and
 * live in `public/sounds/<switchId>/{press,release}/*.mp3`. Each switch has:
 *   press:   SPACE, ENTER, BACKSPACE, GENERIC_R0..R4 (row-based)
 *   release: SPACE, ENTER, BACKSPACE, GENERIC
 *
 * We fetch + decode each file once into an AudioBuffer (cached), then play
 * buffers through a shared AudioContext for low latency and overlap.
 */

export type SoundKind = "SPACE" | "ENTER" | "BACKSPACE" | "GENERIC";

const ROW_GENERIC = ["GENERIC_R0", "GENERIC_R1", "GENERIC_R2", "GENERIC_R3", "GENERIC_R4"];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private inflight = new Map<string, Promise<AudioBuffer | null>>();
  private _volume = 0.7;
  private _muted = false;

  get supported(): boolean {
    return (
      typeof window !== "undefined" &&
      ("AudioContext" in window || "webkitAudioContext" in window)
    );
  }

  /** Must be called from a user gesture the first time (browsers gate audio). */
  ensureStarted(): void {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this._muted ? 0 : this._volume;
    this.master.connect(this.ctx.destination);
  }

  setVolume(v: number): void {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.master && !this._muted) this.master.gain.value = this._volume;
  }

  setMuted(m: boolean): void {
    this._muted = m;
    if (this.master) this.master.gain.value = m ? 0 : this._volume;
  }

  private url(switchId: string, phase: "press" | "release", name: string): string {
    // Served from /public, so absolute root path. encodeURIComponent-safe ids.
    return `${import.meta.env.BASE_URL}sounds/${switchId}/${phase}/${name}.mp3`;
  }

  private async load(url: string): Promise<AudioBuffer | null> {
    if (this.buffers.has(url)) return this.buffers.get(url)!;
    if (this.inflight.has(url)) return this.inflight.get(url)!;
    if (!this.ctx) this.ensureStarted();
    const ctx = this.ctx!;
    const p = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const buf = await ctx.decodeAudioData(arr);
        this.buffers.set(url, buf);
        return buf;
      } catch {
        return null;
      } finally {
        this.inflight.delete(url);
      }
    })();
    this.inflight.set(url, p);
    return p;
  }

  /** Warm the cache for a switch so the first keystroke isn't delayed. */
  async preloadSwitch(switchId: string): Promise<void> {
    this.ensureStarted();
    const names: Array<[("press" | "release"), string]> = [
      ["press", "SPACE"], ["press", "ENTER"], ["press", "BACKSPACE"],
      ["press", "GENERIC_R0"], ["press", "GENERIC_R1"], ["press", "GENERIC_R2"],
      ["press", "GENERIC_R3"], ["press", "GENERIC_R4"],
      ["release", "SPACE"], ["release", "ENTER"], ["release", "BACKSPACE"],
      ["release", "GENERIC"],
    ];
    await Promise.all(names.map(([ph, n]) => this.load(this.url(switchId, ph, n))));
  }

  /**
   * Play a sample with subtle per-shot variation so repeated keys don't
   * machine-gun. Each hit gets a small random pitch, gain, and stereo pan —
   * the same trick real recordings rely on (round-robin) approximated from a
   * single sample. `intensity` lets release sounds be gentler than presses.
   */
  private play(url: string, intensity: number): void {
    if (this._muted || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const master = this.master;

    const start = (buf: AudioBuffer) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      // Pitch variation (±~5%): shifts timbre slightly each press.
      src.playbackRate.value = 1 + rand(0.05);

      // Per-shot gain: small loudness variation around the intensity.
      const gain = ctx.createGain();
      gain.gain.value = intensity * (0.86 + Math.random() * 0.2);

      // Gentle random stereo placement for a more spacious, real feel.
      let tail: AudioNode = gain;
      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        panner.pan.value = rand(0.22);
        gain.connect(panner);
        tail = panner;
      }

      src.connect(gain);
      tail.connect(master);
      src.start();
    };

    const cached = this.buffers.get(url);
    if (intensity >= 1) this.resonance(); // case "body" under presses

    if (cached) {
      start(cached);
    } else {
      // Not loaded yet — fetch then play (slightly delayed on first use).
      void this.load(url).then((buf) => buf && start(buf));
    }
  }

  /** Faint low-frequency "case body" thump layered under each press. */
  private resonance(): void {
    if (this._muted || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 92 + Math.random() * 22;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 220;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(lp).connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  /** Short, soft blip played when a mistyped character is committed. */
  playError(): void {
    if (this._muted || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.07);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playDown(switchId: string, kind: SoundKind, row: number): void {
    this.ensureStarted();
    const name = kind === "GENERIC" ? rowGeneric(row) : kind;
    this.play(this.url(switchId, "press", name), 1);
  }

  playUp(switchId: string, kind: SoundKind): void {
    // Release has no row variants — special keys or a single GENERIC.
    const name = kind === "GENERIC" ? "GENERIC" : kind;
    this.play(this.url(switchId, "release", name), 0.8);
  }
}

/** Random multiplier offset: returns a value in [-spread, +spread]. */
function rand(spread: number): number {
  return (Math.random() * 2 - 1) * spread;
}

function rowGeneric(row: number): string {
  const i = Math.max(0, Math.min(ROW_GENERIC.length - 1, row));
  return ROW_GENERIC[i];
}

// Singleton — one AudioContext for the app.
export const soundEngine = new SoundEngine();
