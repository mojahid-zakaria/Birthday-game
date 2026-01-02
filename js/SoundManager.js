class SoundManager {
    constructor() {
        this.context = null;
        this.bgOscillators = [];
        this.bgGain = null;
        this.masterVolume = 0.5; // Default 50%
    }

    init() {
        if (!this.context) {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
    }

    setVolume(value) {
        this.masterVolume = Math.max(0, Math.min(1, value));
        if (this.bgGain) {
            this.bgGain.gain.setValueAtTime(0.05 * this.masterVolume, this.context.currentTime);
        }
        if (this.bossGain) {
            this.bossGain.gain.setValueAtTime(0.08 * this.masterVolume, this.context.currentTime);
        }
    }

    playBackground() {
        if (!this.context) return;
        this.stopBossMusic(); // Ensure boss music is off
        this.stopBackground(); // Clear existing

        const now = this.context.currentTime;
        this.bgGain = this.context.createGain();
        this.bgGain.gain.setValueAtTime(0.05 * this.masterVolume, now); // Low volume * master
        this.bgGain.connect(this.context.destination);

        // Osc 1: Low Drone
        const osc1 = this.context.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.value = 50;
        osc1.connect(this.bgGain);
        osc1.start();
        this.bgOscillators.push(osc1);

        // Osc 2: Detuned Drone
        const osc2 = this.context.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.value = 51; // Slight beat frequency
        osc2.connect(this.bgGain);
        osc2.start();
        this.bgOscillators.push(osc2);

        // Osc 3: Higher airy tone
        const osc3 = this.context.createOscillator();
        osc3.type = 'triangle';
        osc3.frequency.value = 100;
        osc3.connect(this.bgGain);
        osc3.start();
        this.bgOscillators.push(osc3);
    }

    stopBackground() {
        if (this.bgOscillators.length > 0) {
            this.bgOscillators.forEach(osc => {
                try { osc.stop(); } catch (e) { }
            });
            this.bgOscillators = [];
        }
        if (this.bgGain) {
            // Ramp down to avoid clicked
            try {
                this.bgGain.gain.setTargetAtTime(0, this.context.currentTime, 0.5);
            } catch (e) { }
            this.bgGain = null;
        }
    }

    playBossMusic() {
        if (!this.context) return;
        this.stopBackground();
        this.stopBossMusic();

        this.bossGain = this.context.createGain();
        this.bossGain.gain.setValueAtTime(0.08 * this.masterVolume, this.context.currentTime);
        this.bossGain.connect(this.context.destination);

        // Bass Line (Fast Sawtooth)
        const bass = this.context.createOscillator();
        bass.type = 'sawtooth';
        bass.frequency.value = 60;
        bass.connect(this.bossGain);
        bass.start();
        this.bgOscillators.push(bass); // Track in same array for stop functionality setup

        // Modulate Bass
        // In a real synth we'd use LFO, here we just let it buzz or add a second detuned saw
        const bass2 = this.context.createOscillator();
        bass2.type = 'sawtooth';
        bass2.frequency.value = 62; // Detuned
        bass2.connect(this.bossGain);
        bass2.start();
        this.bgOscillators.push(bass2);

        // High Arp / Alarm
        const arp = this.context.createOscillator();
        arp.type = 'square';
        arp.frequency.setValueAtTime(440, this.context.currentTime);
        // Simple loop effect simulation via scheduling (would need a sequencer for real music)
        // For now, just a constant high tension drone
        arp.frequency.value = 440;
        const lfo = this.context.createOscillator();
        lfo.frequency.value = 8; // 8Hz wobble
        const lfoGain = this.context.createGain();
        lfoGain.gain.value = 50;
        lfo.connect(lfoGain);
        lfoGain.connect(arp.frequency);
        lfo.start();
        this.bgOscillators.push(lfo); // Track lfo too if possible, but our array logic assumes simple oscs.
        // We'll skip complex LFO tracking for simplicity and stick to constant drone tension.

        arp.connect(this.bossGain);
        arp.start();
        this.bgOscillators.push(arp);

        this.currentMusic = 'boss';
    }

    stopBossMusic() {
        // Reuse stopBackground logic as it clears bgOscillators list
        this.stopBackground();
        if (this.bossGain) {
            try { this.bossGain.disconnect(); } catch (e) { }
            this.bossGain = null;
        }
        this.currentMusic = 'none';
    }

    playTone(freq, type, duration) {
        if (!this.context) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.context.currentTime);

        gain.gain.setValueAtTime(0.1 * this.masterVolume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + duration);
    }

    playShoot() {
        // High pitched pew
        if (!this.context) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(400, this.context.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.context.currentTime + 0.1);

        gain.gain.setValueAtTime(0.05 * this.masterVolume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.1);
    }

    playExplosion() {
        // Noise buffer or low sawtooth
        if (!this.context) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, this.context.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, this.context.currentTime + 0.2);

        gain.gain.setValueAtTime(0.1 * this.masterVolume, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.2);

        osc.connect(gain);
        gain.connect(this.context.destination);

        osc.start();
        osc.stop(this.context.currentTime + 0.2);
    }

    playWin() {
        if (!this.context) return;
        // Simple arpeggio
        const now = this.context.currentTime;
        [440, 554, 659, 880].forEach((freq, i) => {
            const osc = this.context.createOscillator();
            const gain = this.context.createGain();
            osc.frequency.value = freq;
            osc.type = 'triangle';
            gain.gain.setValueAtTime(0.1 * this.masterVolume, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
            osc.connect(gain);
            gain.connect(this.context.destination);
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.3);
        });
    }

    playLose() {
        if (!this.context) return;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.frequency.setValueAtTime(400, this.context.currentTime);
        osc.frequency.linearRampToValueAtTime(100, this.context.currentTime + 0.5);
        gain.gain.setValueAtTime(0.2 * this.masterVolume, this.context.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.context.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(this.context.destination);
        osc.start();
        osc.stop(this.context.currentTime + 0.5);
    }
}
