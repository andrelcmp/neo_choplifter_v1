class AudioSystem {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.isMuted = false;

        // Music
        this.isPlaying = false;
        this.tempo = 0.13;
        this.noteIndex = 0;
        this.nextNoteTime = 0;

        // Rotor Sound
        this.rotorOsc = null;
        this.rotorGain = null;
        this.rotorFilter = null;

        // Melodic line (D Minor / F Major)
        this.bassLine = [36, 36, 48, 36, 41, 36, 43, 41, 36, 36, 53, 48, 41, 43, 48, 41];
        this.leadLine = [null, null, 72, 65, null, 65, 72, 77, null, null, 84, 77, 72, 65, 60, 65];
    }

    init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3;
        this.masterGain.connect(this.ctx.destination);
    }

    startMusic() {
        if (!this.ctx) this.init();

        // Start Rotor Noise
        this.startRotor();

        if (this.isPlaying) return;
        this.isPlaying = true;
        this.nextNoteTime = this.ctx.currentTime;
        this.shouldPlay = true;
        this.scheduler();
    }

    startRotor() {
        if (this.rotorOsc) return;

        // White noise buffer for rotor "chop"
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        this.rotorOsc = this.ctx.createBufferSource();
        this.rotorOsc.buffer = buffer;
        this.rotorOsc.loop = true;

        this.rotorFilter = this.ctx.createBiquadFilter();
        this.rotorFilter.type = 'lowpass';
        this.rotorFilter.frequency.value = 100;

        this.rotorGain = this.ctx.createGain();
        this.rotorGain.gain.value = 0.05; // Quiet start

        this.rotorOsc.connect(this.rotorFilter);
        this.rotorFilter.connect(this.rotorGain);
        this.rotorGain.connect(this.masterGain);

        this.rotorOsc.start();
    }

    updateRotor(speedRatio) {
        // speedRatio: 0.0 (ground idle) to 1.0 (max flight)
        if (!this.rotorFilter) return;

        const baseFreq = 80;
        const maxFreq = 600;
        const targetFreq = baseFreq + (maxFreq - baseFreq) * speedRatio;

        // Smooth transition
        this.rotorFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.1);

        // Amplitude modulation for "chopping" sound? 
        // Simple volume change for now
        this.rotorGain.gain.setTargetAtTime(0.05 + 0.2 * speedRatio, this.ctx.currentTime, 0.1);
    }

    scheduler() {
        if (!this.shouldPlay) return;

        while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
            this.playStep(this.nextNoteTime);
            this.nextNoteTime += this.tempo;
        }

        const timerId = window.setTimeout(this.scheduler.bind(this), 25);
    }

    playStep(time) {
        const totalStep = this.noteIndex;
        const step = totalStep % 16;
        const section = Math.floor(totalStep / 64) % 2; // Switch every 4 bars

        // --- Bass ---
        let bassNote = this.bassLine[step];
        if (section === 1) { // Variation B: Higher energy
            bassNote = (step % 2 === 0) ? 36 : 48; // Driving Octaves
        }

        if (bassNote) this.playBass(time, bassNote);

        // --- Lead ---
        if (section === 1) {
            // Arpeggio for Section B
            const arp = [60, 65, 72, 77];
            this.playLead(time, arp[step % 4]);
        } else {
            // Melody A
            if (this.leadLine[step]) this.playLead(time, this.leadLine[step]);
        }

        // --- Drums ---
        if (step % 4 === 0) this.playKick(time);
        if (step % 8 === 4) this.playSnare(time);

        // HiHats 16ths for section B
        if (section === 1 || step % 2 === 0) {
            this.playHiHat(time);
        }

        this.noteIndex++;
    }

    playBass(time, freqMidi) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        // Midi to Freq
        const freq = 440 * Math.pow(2, (freqMidi - 69) / 12);

        osc.type = 'sawtooth';
        osc.frequency.value = freq;

        filter.type = 'lowpass';
        filter.Q.value = 5;
        filter.frequency.setValueAtTime(100, time);
        filter.frequency.exponentialRampToValueAtTime(800, time + 0.05);
        filter.frequency.exponentialRampToValueAtTime(100, time + 0.2);

        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(time);
        osc.stop(time + 0.2);
    }

    playLead(time, freqMidi) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const freq = 440 * Math.pow(2, (freqMidi - 69) / 12);

        osc.type = 'square';
        osc.frequency.value = freq;
        // Glide?
        // osc.frequency.linearRampToValueAtTime(...)

        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(time);
        osc.stop(time + 0.3);
    }

    playKick(time) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);

        gain.gain.setValueAtTime(0.7, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.5);
    }

    playSnare(time) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, time);

        gain.gain.setValueAtTime(0.3, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.2);
    }

    playHiHat(time) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'square';
        osc.frequency.value = 10000;
        filter.type = 'highpass';
        filter.frequency.value = 8000;

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.05);
    }

    playShoot() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.1);

        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playMissile() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Swoosh sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(600, this.ctx.currentTime + 0.5);

        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
    }
}
