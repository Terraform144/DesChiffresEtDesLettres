// ===== LOGIQUE DU JEU DES CHIFFRES (LE COMPTE EST BON) =====

class JeuChiffres {
    constructor() {
        this.plaques = [];
        this.plaquesInitiales = [];
        this.cible = 0;
        this.calcul = '';
        this.resultat = null;
        this.historiquePlaques = []; // index des plaques utilisées, dans l'ordre
        this.tempsRestant = 45;
        this.timerInterval = null;
        this.partieTerminee = false;
    }

    demarrer(duree = 45, onFin = null) {
        this.plaques = tirerPlaques();
        this.plaquesInitiales = [...this.plaques];
        this.cible = genererCible();
        this.calcul = '';
        this.resultat = null;
        this.historiquePlaques = [];
        this.tempsRestant = duree;
        this.partieTerminee = false;
        this.onFin = onFin;
        
        this.afficherPlaques();
        this.afficherCible();
        this.afficherCalcul();
        this.afficherResultat();
        this.demarrerTimer();
    }

    demarrerTimer() {
        this.arreterTimer();
        const timerEl = document.getElementById('timer-chiffres');
        timerEl.textContent = this.tempsRestant;
        timerEl.classList.remove('warning');
        
        this.timerInterval = setInterval(() => {
            this.tempsRestant--;
            timerEl.textContent = this.tempsRestant;
            
            if (this.tempsRestant <= 10) {
                timerEl.classList.add('warning');
            }
            
            if (typeof sons !== 'undefined') sons.ticTac(this.tempsRestant);
            
            if (this.tempsRestant <= 0) {
                this.terminerPartie();
            }
        }, 1000);
    }

    arreterTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    afficherPlaques() {
        const container = document.getElementById('plaques-container');
        container.innerHTML = '';
        
        this.plaques.forEach((valeur, index) => {
            const plaque = document.createElement('div');
            plaque.className = 'plaque';
            if (valeur === null) plaque.classList.add('used');
            plaque.textContent = valeur !== null ? valeur : '';
            plaque.dataset.index = index;
            plaque.dataset.zone = 'plaques'; // zone de navigation D-pad
            plaque.addEventListener('click', () => this.cliquerPlaque(index));
            container.appendChild(plaque);
        });
    }

    afficherCible() {
        document.getElementById('target-number').textContent = this.cible;
    }

    afficherCalcul() {
        document.getElementById('calcul-display').textContent = this.calcul || '...';
    }

    afficherResultat() {
        const el = document.getElementById('result-value');
        if (this.resultat !== null) {
            el.textContent = this.resultat;
            el.classList.toggle('exact', this.resultat === this.cible);
        } else {
            el.textContent = '0';
            el.classList.remove('exact');
        }
    }

    cliquerPlaque(index) {
        if (this.partieTerminee) return;
        if (this.plaques[index] === null) return;
        
        const valeur = this.plaques[index];
        if (typeof sons !== 'undefined') sons.bip(500 + valeur * 10, 0.06);
        
        // Si on a déjà un résultat, recommencer le calcul avec ce nombre
        if (this.resultat !== null && this.calcul === '') {
            this.resultat = null;
        }
        
        this.calcul += valeur;
        this.plaques[index] = null;
        this.historiquePlaques.push(index);
        this.evaluerCalcul();
        this.afficherPlaques();
        this.afficherCalcul();
        this.afficherResultat();
    }

    cliquerOperateur(op) {
        if (this.partieTerminee) return;
        
        if (op === 'reset') {
            // Restaurer l'état initial complet
            this.calcul = '';
            this.resultat = null;
            this.plaques = [...this.plaquesInitiales];
            this.historiquePlaques = [];
            this.afficherPlaques();
        } else if (op === 'back') {
            // Annuler le dernier token : si c'est un chiffre, remettre sa plaque
            if (this.historiquePlaques.length > 0) {
                const dernierIndex = this.historiquePlaques.pop();
                const valeur = this.plaquesInitiales[dernierIndex];
                this.plaques[dernierIndex] = valeur;
                // Supprimer le nombre correspondant de la fin du calcul
                const regex = new RegExp(valeur + '$');
                this.calcul = this.calcul.replace(regex, '');
                this.afficherPlaques();
            } else {
                // Pas de plaque utilisée, supprimer le dernier caractère (opérateur)
                this.calcul = this.calcul.slice(0, -1);
            }
            this.evaluerCalcul();
        } else {
            // Ajouter l'opérateur si le calcul se termine par un nombre
            const dernierChar = this.calcul.slice(-1);
            if (/\d/.test(dernierChar)) {
                this.calcul += op;
            }
        }
        
        this.afficherCalcul();
        this.afficherResultat();
    }

    evaluerCalcul() {
        if (!this.calcul) {
            this.resultat = null;
            return;
        }
        
        // Vérifier que le calcul est valide (ne se termine pas par un opérateur)
        const dernierChar = this.calcul.slice(-1);
        if (!/\d/.test(dernierChar)) {
            this.resultat = null;
            return;
        }
        
        try {
            // Remplacer les symboles pour eval
            const expr = this.calcul.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
            // Sécurité: vérifier que l'expression ne contient que des chiffres et opérateurs
            if (!/^[\d+\-*/(). ]+$/.test(expr)) {
                this.resultat = null;
                return;
            }
            const resultat = eval(expr);
            if (typeof resultat === 'number' && isFinite(resultat)) {
                this.resultat = Math.round(resultat * 100) / 100;
            } else {
                this.resultat = null;
            }
        } catch (e) {
            this.resultat = null;
        }
    }

    verifierCompteEstBon() {
        return this.resultat === this.cible;
    }

    terminerPartie() {
        this.partieTerminee = true;
        this.arreterTimer();
        
        const estBon = this.verifierCompteEstBon();
        const diff = this.resultat !== null ? Math.abs(this.cible - this.resultat) : this.cible;
        
        // En mode duel : pas d'alert, on passe à la manche suivante
        if (this.onFin) {
            const points = estBon ? 10 : Math.max(0, 10 - diff);
            this.onFin(points);
            return;
        }
        
        let message = '';
        if (estBon) {
            message = '🎉 COMPTE EST BON ! 🎉';
            if (typeof sons !== 'undefined') sons.compteEstBon();
        } else if (diff <= 10) {
            message = `Presque ! Écart de ${diff}`;
        } else {
            message = `Dommage... Écart de ${diff}`;
        }
        
        setTimeout(() => alert(message), 100);
    }
}

// Instance globale
const jeuChiffres = new JeuChiffres();
