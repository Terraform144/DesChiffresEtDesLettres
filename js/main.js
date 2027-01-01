// ===== POINT D'ENTRÉE PRINCIPAL =====

document.addEventListener('DOMContentLoaded', () => {
    // Navigation entre les écrans
    const screens = {
        home: document.getElementById('screen-home'),
        chiffres: document.getElementById('screen-chiffres'),
        lettres: document.getElementById('screen-lettres'),
        transition: document.getElementById('screen-transition'),
        duel: document.getElementById('screen-duel'),
        scores: document.getElementById('screen-scores'),
        options: document.getElementById('screen-options'),
        victoire: document.getElementById('screen-victoire')
    };

    function showScreen(screenName) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[screenName].classList.add('active');
        
        // Arrêter les timers si on quitte un écran de jeu
        if (screenName !== 'chiffres') jeuChiffres.arreterTimer();
        if (screenName !== 'lettres') jeuLettres.arreterTimer();
        
        // Si on quitte l'écran duel manuellement, arrêter le duel auto
        // (mais PAS vers l'écran transition : il fait partie du déroulement auto du duel)
        if (screenName !== 'duel' && screenName !== 'chiffres' && screenName !== 'lettres' && screenName !== 'transition' && screenName !== 'victoire') {
            if (typeof duel !== 'undefined' && duel.enCours) duel.arreter();
        }
        
        // Reset du focus télécommande
        if (typeof navTV !== 'undefined') navTV.clearFocus();
        
        // Rafraîchir l'écran scores si ouvert
        if (screenName === 'scores') afficherScores();
    }

    // Boutons du menu principal
    document.getElementById('btn-chiffres').addEventListener('click', () => {
        document.getElementById('duel-banner-chiffres').style.display = 'none';
        showScreen('chiffres');
        jeuChiffres.demarrer();
        // Focus auto sur la première plaque
        setTimeout(() => {
            const premiere = document.querySelector('#plaques-container .plaque:not(.used)');
            if (premiere && typeof navTV !== 'undefined') navTV.setFocus(premiere);
        }, 100);
    });

    // Focus D-pad sur la première lettre disponible (l'input est readonly : pas de textpad TV)
    function focusPremiereLettre() {
        setTimeout(() => {
            const premiere = document.querySelector('#tirage-container .lettre:not(.lettre-utilisee)');
            if (premiere && typeof navTV !== 'undefined') navTV.setFocus(premiere);
        }, 100);
    }

    document.getElementById('btn-lettres').addEventListener('click', () => {
        document.getElementById('duel-banner-lettres').style.display = 'none';
        showScreen('lettres');
        jeuLettres.demarrer();
        focusPremiereLettre();
    });

    document.getElementById('btn-duel').addEventListener('click', () => {
        demarrerDuel();
    });

    document.getElementById('btn-scores').addEventListener('click', () => {
        showScreen('scores');
    });

    document.getElementById('btn-options').addEventListener('click', () => {
        showScreen('options');
    });

    // Boutons retour
    document.getElementById('btn-back-chiffres').addEventListener('click', () => showScreen('home'));
    document.getElementById('btn-back-lettres').addEventListener('click', () => showScreen('home'));
    document.getElementById('btn-back-duel').addEventListener('click', () => showScreen('home'));
    document.getElementById('btn-back-scores').addEventListener('click', () => showScreen('home'));
    document.getElementById('btn-back-options').addEventListener('click', () => showScreen('home'));

    // Boutons duel manuel (désormais le duel est auto, on garde pour compatibilité)
    document.getElementById('btn-duel-chiffres').addEventListener('click', () => {
        showScreen('chiffres');
        jeuChiffres.demarrer();
        setTimeout(() => {
            const premiere = document.querySelector('#plaques-container .plaque:not(.used)');
            if (premiere && typeof navTV !== 'undefined') navTV.setFocus(premiere);
        }, 100);
    });
    document.getElementById('btn-duel-lettres').addEventListener('click', () => {
        showScreen('lettres');
        jeuLettres.demarrer();
        focusPremiereLettre();
    });

    // Reset scores
    document.getElementById('btn-reset-scores').addEventListener('click', () => {
        if (confirm('Effacer tout l\'historique ?')) {
            gestionScores.reset();
            afficherScores();
        }
    });

    // Contrôles du jeu des chiffres
    document.querySelectorAll('.btn-op').forEach(btn => {
        btn.addEventListener('click', () => {
            jeuChiffres.cliquerOperateur(btn.dataset.op);
        });
    });

    // Validation du mot (bouton + touche Entrée)
    document.getElementById('btn-validate-mot').addEventListener('click', () => {
        jeuLettres.validerMot();
    });

    document.getElementById('mot-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            jeuLettres.validerMot();
        }
    });

    // Mise à jour des lettres disponibles à chaque frappe / suppression
    document.getElementById('mot-input').addEventListener('input', () => {
        jeuLettres.onInputChange();
    });

    // Toggle son
    const toggleSon = document.getElementById('toggle-son');
    if (toggleSon) {
        toggleSon.addEventListener('change', () => {
            sons.setActive(toggleSon.checked);
        });
    }

    // ===== FONCTIONS DUEL & SCORES =====
    function mettreAJourDuel() {
        document.getElementById('duel-info').textContent = `Manche ${duel.mancheEnCours}/${duel.totalManches}`;
        document.getElementById('score-j1').textContent = duel.scoresManche[1] || 0;
        document.getElementById('score-j2').textContent = duel.scoresManche[2] || 0;
        document.getElementById('joueur1-card').classList.toggle('actif', duel.joueurActuel === 1);
        document.getElementById('joueur2-card').classList.toggle('actif', duel.joueurActuel === 2);
    }

    function afficherScores() {
        const s = gestionScores.getScores();
        document.getElementById('global-j1').textContent = s.joueur1;
        document.getElementById('global-j2').textContent = s.joueur2;
        
        const hist = document.getElementById('historique-parties');
        hist.innerHTML = '';
        if (s.parties.length === 0) {
            hist.innerHTML = '<div class="partie-item">Aucune partie enregistrée</div>';
            return;
        }
        s.parties.forEach(p => {
            const date = new Date(p.date).toLocaleDateString('fr-FR');
            const div = document.createElement('div');
            div.className = 'partie-item';
            div.innerHTML = `<span>${date}</span><span>J1: ${p.joueur1 || 0} — J2: ${p.joueur2 || 0} ${p.gagnant ? '🏆 J' + p.gagnant : '🤝'}</span>`;
            hist.appendChild(div);
        });
    }

    // ===== ORCHESTRATION DUEL AUTO =====
    let transitionTimer = null;

    function demarrerDuel() {
        // Cacher les bandeaux duel sur les écrans solo
        document.getElementById('duel-banner-chiffres').style.display = 'none';
        document.getElementById('duel-banner-lettres').style.display = 'none';

        duel.demarrer(
            // callback début de manche → affiche transition 10s puis lance le jeu
            (manche, num, total) => {
                afficherTransition(manche, num, total, () => {
                    lancerMancheDuel(manche, num, total);
                });
            },
            // callback fin de duel
            (resultat) => {
                const gagnantTxt = resultat.gagnant > 0
                    ? `JOUEUR ${resultat.gagnant} GAGNE !`
                    : 'MATCH NUL !';
                document.getElementById('victoire-gagnant').textContent = gagnantTxt;
                document.getElementById('victoire-score').textContent = `J1: ${resultat.scores[1]} — J2: ${resultat.scores[2]}`;
                setTimeout(() => showScreen('victoire'), 100);
            }
        );
    }

    // Bouton CONTINUER sur la modale de victoire → retour accueil
    document.getElementById('btn-victoire-ok').addEventListener('click', () => {
        showScreen('home');
    });

    function afficherTransition(manche, num, total, onFin) {
        showScreen('transition');
        document.getElementById('transition-manche').textContent = `Manche ${num}/${total}`;
        document.getElementById('transition-joueur').textContent = `JOUEUR ${manche.joueur}`;
        document.getElementById('transition-type').textContent = manche.type === 'lettres' ? '🔤 LETTRES' : '🔢 CHIFFRES';
        document.getElementById('transition-score').textContent = `J1: ${duel.scoresManche[1]} — J2: ${duel.scoresManche[2]}`;
        
        let countdown = 10;
        const cdEl = document.getElementById('transition-countdown');
        cdEl.textContent = countdown;
        
        if (transitionTimer) clearInterval(transitionTimer);
        transitionTimer = setInterval(() => {
            countdown--;
            if (countdown <= 0) {
                clearInterval(transitionTimer);
                transitionTimer = null;
                onFin();
            } else {
                cdEl.textContent = countdown;
            }
        }, 1000);
    }

    function lancerMancheDuel(manche, num, total) {
        // Bandeau duel visible sur l'écran de jeu
        const bannerId = manche.type === 'lettres' ? 'duel-banner-lettres' : 'duel-banner-chiffres';
        const bannerTextId = manche.type === 'lettres' ? 'duel-banner-text-lettres' : 'duel-banner-text-chiffres';
        const banner = document.getElementById(bannerId);
        const bannerText = document.getElementById(bannerTextId);
        banner.style.display = 'flex';
        bannerText.textContent = `⚔️ DUEL — Manche ${num}/${total} — J${manche.joueur} ${manche.type === 'lettres' ? '🔤' : '🔢'} — J1: ${duel.scoresManche[1]} | J2: ${duel.scoresManche[2]}`;

        if (manche.type === 'lettres') {
            showScreen('lettres');
            jeuLettres.demarrer(duel.dureeManche, (points) => {
                document.getElementById('duel-banner-lettres').style.display = 'none';
                duel.mancheTerminee(points);
            });
            focusPremiereLettre();
        } else {
            showScreen('chiffres');
            jeuChiffres.demarrer(duel.dureeManche, (points) => {
                document.getElementById('duel-banner-chiffres').style.display = 'none';
                duel.mancheTerminee(points);
            });
            setTimeout(() => {
                const premiere = document.querySelector('#plaques-container .plaque:not(.used)');
                if (premiere && typeof navTV !== 'undefined') navTV.setFocus(premiere);
            }, 100);
        }
    }

    console.log('Des Chiffres et des Lettres - Prêt !');
});
