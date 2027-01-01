// ===== LOGIQUE DU JEU DES LETTRES (LE MOT LE PLUS LONG) =====

class JeuLettres {
    constructor() {
        this.lettres = [];           // lettres du tirage (fixe pour la manche)
        this.lettresDisponibles = []; // true/false par index — false = masquée
        this.motsTrouves = [];
        this.tempsRestant = 30;
        this.timerInterval = null;
        this.partieTerminee = false;
        this.meilleurMot = '';
    }

    demarrer(duree = 30, onFin = null) {
        this.lettres = tirerLettres(10);
        this.lettresDisponibles = this.lettres.map(() => true);
        this.motsTrouves = [];
        this.tempsRestant = duree;
        this.partieTerminee = false;
        this.onFin = onFin;
        this.meilleurMot = trouverMotPlusLong(this.lettres);
        
        this.afficherTirage();
        this.afficherMotsTrouves();
        this.viderInput();
        this.demarrerTimer();
    }

    demarrerTimer() {
        this.arreterTimer();
        const timerEl = document.getElementById('timer-lettres');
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

    afficherTirage() {
        const container = document.getElementById('tirage-container');
        container.innerHTML = '';
        
        this.lettres.forEach((lettre, index) => {
            const el = document.createElement('div');
            el.className = 'lettre';
            // Lettre masquée si utilisée par le mot en cours de saisie
            if (!this.lettresDisponibles[index]) {
                el.classList.add('lettre-utilisee');
                el.textContent = '';
            } else {
                el.textContent = lettre;
            }
            el.dataset.index = index;
            el.dataset.zone = 'lettres';
            el.addEventListener('click', () => this.cliquerLettre(index));
            container.appendChild(el);
        });
    }

    // Clic sur une carte lettre → ajoute la lettre dans l'input (readonly, pas de textpad TV)
    cliquerLettre(index) {
        if (this.partieTerminee) return;
        if (!this.lettresDisponibles[index]) return;
        const input = document.getElementById('mot-input');
        if (input.value.length >= 10) return;
        const lettre = this.lettres[index];
        input.value += lettre;
        if (typeof sons !== 'undefined') sons.bip(700 + index * 30, 0.06);
        this.onInputChange(); // met à jour les lettres masquées
    }

    // Recalculer quelles lettres du tirage sont consommées par le mot en cours
    mettreAJourLettresDisponibles(mot) {
        // Reset : toutes disponibles
        this.lettresDisponibles = this.lettres.map(() => true);
        
        if (!mot) {
            this.afficherTirage();
            return;
        }
        
        // Algorithme glouton : pour chaque lettre du mot, trouver la première dispo
        const lettresRestantes = [...this.lettres];
        for (const char of mot.toUpperCase()) {
            const idx = lettresRestantes.indexOf(char);
            if (idx !== -1) {
                lettresRestantes[idx] = null; // consommée
            }
        }
        
        // Marquer les consommées comme indisponibles
        this.lettres.forEach((lettre, index) => {
            this.lettresDisponibles[index] = lettresRestantes[index] !== null;
        });
        
        this.afficherTirage();
    }

    onInputChange() {
        const input = document.getElementById('mot-input');
        this.mettreAJourLettresDisponibles(input.value.trim().toUpperCase());
    }

    afficherMotsTrouves() {
        const container = document.getElementById('mots-trouves');
        container.innerHTML = '';
        
        this.motsTrouves.forEach(mot => {
            const el = document.createElement('div');
            el.className = 'mot-trouve';
            el.textContent = mot;
            container.appendChild(el);
        });
    }

    viderInput() {
        const input = document.getElementById('mot-input');
        input.value = '';
        // Remettre toutes les lettres visibles
        this.mettreAJourLettresDisponibles('');
    }

    validerMot() {
        if (this.partieTerminee) return;
        
        const input = document.getElementById('mot-input');
        const mot = input.value.trim().toUpperCase();
        
        if (!mot) return;
        
        // Vérifications
        if (this.motsTrouves.includes(mot)) {
            this.afficherMessage('Mot déjà trouvé !');
            if (typeof sons !== 'undefined') sons.erreur();
            return;
        }
        
        if (!peutFormerMot(mot, this.lettres)) {
            this.afficherMessage('Lettres insuffisantes !');
            if (typeof sons !== 'undefined') sons.erreur();
            return;
        }
        
        if (!estDansDictionnaire(mot)) {
            this.afficherMessage('Mot inconnu du dictionnaire !');
            if (typeof sons !== 'undefined') sons.erreur();
            return;
        }
        
        // Mot valide !
        if (typeof sons !== 'undefined') sons.valide();
        this.motsTrouves.push(mot);
        this.afficherMotsTrouves();
        this.viderInput(); // remet les lettres visibles pour le mot suivant
        this.afficherMessage(`✓ ${mot} (${mot.length} lettres)`);
    }

    afficherMessage(msg) {
        const input = document.getElementById('mot-input');
        input.placeholder = msg;
        setTimeout(() => {
            input.placeholder = 'Votre mot...';
        }, 2000);
    }

    terminerPartie() {
        this.partieTerminee = true;
        this.arreterTimer();
        
        const meilleurTrouve = this.motsTrouves.length > 0 
            ? this.motsTrouves.reduce((a, b) => a.length > b.length ? a : b)
            : '';
        
        // En mode duel : pas d'alert, on passe à la manche suivante
        if (this.onFin) {
            const points = this.motsTrouves.reduce((sum, m) => sum + m.length, 0);
            this.onFin(points);
            return;
        }
        
        let message = `Temps écoulé !\n\n`;
        message += `Vos mots : ${this.motsTrouves.join(', ') || 'Aucun'}\n\n`;
        message += `Meilleur mot possible : ${this.meilleurMot} (${this.meilleurMot.length} lettres)`;
        
        if (meilleurTrouve === this.meilleurMot) {
            message += '\n\n🏆 Mot parfait trouvé ! 🏆';
            if (typeof sons !== 'undefined') sons.victoire();
        }
        
        setTimeout(() => alert(message), 100);
    }
}

// Instance globale
const jeuLettres = new JeuLettres();
