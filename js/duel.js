// ===== MODE DUEL 2 JOUEURS — ROTATION AUTO =====
// Enchaînement par rounds : J1 Lettres → J2 Lettres → J1 Chiffres → J2 Chiffres → J1 Lettres → J2 Lettres
// Chaque manche = 60 secondes, avec un minuteur de transition de 10 s entre chaque manche

class GestionScores {
    constructor() {
        this.cle = 'dcdl_scores';
    }

    getScores() {
        try {
            return JSON.parse(localStorage.getItem(this.cle)) || { joueur1: 0, joueur2: 0, parties: [] };
        } catch (e) {
            return { joueur1: 0, joueur2: 0, parties: [] };
        }
    }

    saveScores(scores) {
        localStorage.setItem(this.cle, JSON.stringify(scores));
    }

    ajouterPartie(resultat) {
        const scores = this.getScores();
        scores.parties.unshift({
            date: new Date().toISOString(),
            ...resultat
        });
        scores.parties = scores.parties.slice(0, 20);
        this.saveScores(scores);
        return scores;
    }

    ajouterVictoire(joueur) {
        const scores = this.getScores();
        if (joueur === 1) scores.joueur1++;
        else scores.joueur2++;
        this.saveScores(scores);
        return scores;
    }

    reset() {
        localStorage.removeItem(this.cle);
    }
}

class ModeDuel {
    constructor() {
        this.dureeManche = 60;          // 60 secondes par manche
        this.totalManches = 6;           // 6 manches : 3 rounds × 2 joueurs (J1/J2 alternés, même type par round)
        this.mancheEnCours = 0;
        this.joueurActuel = 1;
        this.typeManche = 'lettres';     // 'lettres' ou 'chiffres'
        this.scoresManche = { 1: 0, 2: 0 };
        this.enCours = false;
        this.callbackFinManche = null;
        this.callbackFinDuel = null;
        this.timerTransition = null;
        this.scores = new GestionScores();
    }

    // Séquence des 6 manches : alternance J1 → J2 par round, même type de jeu
    // Round 1 : J1 lettres → J2 lettres
    // Round 2 : J1 chiffres → J2 chiffres
    // Round 3 : J1 lettres → J2 lettres
    getSequence() {
        return [
            { joueur: 1, type: 'lettres' },
            { joueur: 2, type: 'lettres' },
            { joueur: 1, type: 'chiffres' },
            { joueur: 2, type: 'chiffres' },
            { joueur: 1, type: 'lettres' },
            { joueur: 2, type: 'lettres' }
        ];
    }

    demarrer(callbackFinManche, callbackFinDuel) {
        this.mancheEnCours = 0;
        this.scoresManche = { 1: 0, 2: 0 };
        this.enCours = true;
        this.callbackFinManche = callbackFinManche;
        this.callbackFinDuel = callbackFinDuel;
        this.lancerMancheSuivante();
    }

    arreter() {
        this.enCours = false;
        if (this.timerTransition) {
            clearTimeout(this.timerTransition);
            this.timerTransition = null;
        }
    }

    lancerMancheSuivante() {
        if (!this.enCours) return;
        
        const seq = this.getSequence();
        if (this.mancheEnCours >= seq.length) {
            this.terminerDuel();
            return;
        }
        
        const manche = seq[this.mancheEnCours];
        this.joueurActuel = manche.joueur;
        this.typeManche = manche.type;
        this.mancheEnCours++;
        
        if (this.callbackFinManche) {
            this.callbackFinManche(manche, this.mancheEnCours, this.totalManches);
        }
    }

    // Appelé quand une manche est terminée (temps écoulé ou validé)
    mancheTerminee(points) {
        if (!this.enCours) return;
        this.scoresManche[this.joueurActuel] += points || 0;
        
        // Enchaîne directement : la transition de 10 s est gérée par le callback
        // au début de la manche suivante (afficherTransition dans main.js)
        this.lancerMancheSuivante();
    }

    terminerDuel() {
        this.enCours = false;
        const s = this.scoresManche;
        let gagnant = 0;
        if (s[1] > s[2]) gagnant = 1;
        else if (s[2] > s[1]) gagnant = 2;
        
        if (gagnant > 0) {
            this.scores.ajouterVictoire(gagnant);
        }
        
        this.scores.ajouterPartie({
            mode: 'duel',
            joueur1: s[1],
            joueur2: s[2],
            gagnant
        });
        
        if (this.callbackFinDuel) {
            this.callbackFinDuel({ gagnant, scores: s });
        }
    }
}

const duel = new ModeDuel();
const gestionScores = new GestionScores();
