// ===== DONNÉES DU JEU =====

// Lettres disponibles pour le tirage (avec fréquences approximatives du français)
const LETTRE_POIDS = {
    'A': 9, 'B': 2, 'C': 3, 'D': 4, 'E': 15, 'F': 2, 'G': 2, 'H': 2, 'I': 8,
    'J': 1, 'K': 1, 'L': 5, 'M': 3, 'N': 6, 'O': 6, 'P': 3, 'Q': 1, 'R': 6,
    'S': 8, 'T': 7, 'U': 6, 'V': 2, 'W': 1, 'X': 1, 'Y': 1, 'Z': 1
};

const CONSONNES = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Z'];
const VOYELLES = ['A', 'E', 'I', 'O', 'U', 'Y'];

// Plaques chiffres pour "Le Compte est Bon"
const PETITS_CHIFFRES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const GRANDS_CHIFFRES = [25, 50, 75, 100];

// Dictionnaire français simplifié (mots courants de 2 à 10 lettres)
// Dans une vraie version, utiliser un dictionnaire complet (ex: ODS)
// Le dictionnaire complet est chargé via js/dict.js (192 541 mots, verbes conjugués inclus)

// Fonction pour tirer des lettres aléatoires
function tirerLettres(nombre = 10, minConsonnes = 3, minVoyelles = 3) {
    const lettres = [];
    const poidsTotal = Object.values(LETTRE_POIDS).reduce((a, b) => a + b, 0);
    
    let consonnes = 0;
    let voyelles = 0;
    
    while (lettres.length < nombre) {
        // S'assurer qu'on a assez de voyelles et consonnes
        const besoinVoyelle = voyelles < minVoyelles && lettres.length >= nombre - (minConsonnes - consonnes);
        const besoinConsonne = consonnes < minConsonnes && lettres.length >= nombre - (minVoyelles - voyelles);
        
        let lettre;
        if (besoinVoyelle && !besoinConsonne) {
            lettre = VOYELLES[Math.floor(Math.random() * VOYELLES.length)];
        } else if (besoinConsonne && !besoinVoyelle) {
            lettre = CONSONNES[Math.floor(Math.random() * CONSONNES.length)];
        } else {
            // Tirage pondéré
            let r = Math.random() * poidsTotal;
            for (const [l, poids] of Object.entries(LETTRE_POIDS)) {
                r -= poids;
                if (r <= 0) {
                    lettre = l;
                    break;
                }
            }
        }
        
        if (CONSONNES.includes(lettre)) consonnes++;
        else voyelles++;
        
        lettres.push(lettre);
    }
    
    // Mélanger
    for (let i = lettres.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lettres[i], lettres[j]] = [lettres[j], lettres[i]];
    }
    
    return lettres;
}

// Fonction pour tirer les plaques du compte est bon
function tirerPlaques() {
    const plaques = [];
    // 4 petits chiffres aléatoires
    for (let i = 0; i < 4; i++) {
        plaques.push(PETITS_CHIFFRES[Math.floor(Math.random() * PETITS_CHIFFRES.length)]);
    }
    // 2 grands chiffres aléatoires
    for (let i = 0; i < 2; i++) {
        plaques.push(GRANDS_CHIFFRES[Math.floor(Math.random() * GRANDS_CHIFFRES.length)]);
    }
    // Mélanger
    for (let i = plaques.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [plaques[i], plaques[j]] = [plaques[j], plaques[i]];
    }
    return plaques;
}

// Générer un nombre cible aléatoire
function genererCible(min = 100, max = 999) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Vérifier si un mot peut être formé avec les lettres disponibles
function peutFormerMot(mot, lettresDisponibles) {
    const lettres = [...lettresDisponibles];
    for (const char of mot.toUpperCase()) {
        const idx = lettres.indexOf(char);
        if (idx === -1) return false;
        lettres.splice(idx, 1);
    }
    return true;
}

// Vérifier si un mot est dans le dictionnaire
function estDansDictionnaire(mot) {
    return DICTIONNAIRE.has(mot.toUpperCase());
}

// Trouver le mot le plus long possible avec les lettres (approche simple)
function trouverMotPlusLong(lettres) {
    const lettresStr = lettres.join('');
    let meilleurMot = '';
    
    for (const mot of DICTIONNAIRE) {
        if (mot.length > meilleurMot.length && peutFormerMot(mot, lettres)) {
            meilleurMot = mot;
        }
    }
    
    return meilleurMot;
}
