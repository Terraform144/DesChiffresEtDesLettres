// ===== SYSTÈME DE SONS — Web Audio API (aucun fichier externe requis) =====

class Sons {
    constructor() {
        this.ctx = null;
        this.active = true;
        this.dernierTicTac = 0;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setActive(active) {
        this.active = active;
    }

    // Bip court (clic bouton, plaque sélectionnée)
    bip(frequence = 600, duree = 0.08) {
        if (!this.active) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.value = frequence;
        osc.type = 'square';
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duree);
        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + duree);
    }

    // Tic-tac du chrono (toutes les secondes, plus aigu dans les 10 dernières)
    ticTac(tempsRestant) {
        if (!this.active) return;
        const maintenant = Date.now();
        if (maintenant - this.dernierTicTac < 900) return; // éviter les doubles
        this.dernierTicTac = maintenant;
        const freq = tempsRestant <= 10 ? 880 : 440;
        this.bip(freq, tempsRestant <= 10 ? 0.12 : 0.06);
    }

    // Son "compte est bon" (petite fanfare)
    compteEstBon() {
        if (!this.active) return;
        this.init();
        const notes = [523, 659, 784, 1047]; // Do-Mi-Sol-Do
        notes.forEach((freq, i) => {
            setTimeout(() => this.bip(freq, 0.25), i * 150);
        });
    }

    // Son erreur / mot invalide
    erreur() {
        if (!this.active) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.2);
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.25);
    }

    // Son victoire (mot parfait trouvé)
    victoire() {
        if (!this.active) return;
        this.init();
        const notes = [523, 659, 784, 1047, 784, 1047, 1319];
        notes.forEach((freq, i) => {
            setTimeout(() => this.bip(freq, 0.2), i * 120);
        });
    }

    // Son de validation de mot
    valide() {
        this.bip(800, 0.1);
        setTimeout(() => this.bip(1000, 0.1), 80);
    }
}

const sons = new Sons();
