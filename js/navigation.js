// ===== NAVIGATION TÉLÉCOMMANDE (D-PAD) POUR GOOGLE TV =====
// Gère la navigation au clavier/flèches avec focus visuel

class NavigationTV {
    constructor() {
        // L'input texte est volontairement exclu : sur Android TV, le focus dessus ouvre le textpad.
        // Dans Lettres, on clique sur les lettres du tirage pour composer le mot.
        this.focusableSelectors = '.btn, .plaque:not(.used), .lettre:not(.lettre-utilisee)';
        this.currentFocus = null;
        this.init();
    }

    init() {
        document.addEventListener('keydown', (e) => this.handleKey(e));
        // Observer les changements de DOM pour mettre à jour le focus
        this.observer = new MutationObserver(() => this.refreshFocusables());
        this.observer.observe(document.getElementById('app'), { childList: true, subtree: true });
    }

    getFocusables() {
        const activeScreen = document.querySelector('.screen.active');
        if (!activeScreen) return [];
        return Array.from(activeScreen.querySelectorAll(this.focusableSelectors))
            .filter(el => el.offsetParent !== null); // visible
    }

    refreshFocusables() {
        // Rafraîchir la liste quand le DOM change
    }

    handleKey(e) {
        const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '];
        if (!keys.includes(e.key)) return;

        const focusables = this.getFocusables();
        if (focusables.length === 0) return;

        const activeEl = document.activeElement;
        const isInInput = activeEl && activeEl.id === 'mot-input';
        const isArrow = e.key.startsWith('Arrow');

        if (isInInput && isArrow) return; // l'input est readonly, on n'y navigue pas

        e.preventDefault();

        if (e.key === 'Enter' || e.key === ' ') {
            // Valider l'élément focalisé
            if (this.currentFocus) {
                this.currentFocus.click();
            } else {
                focusables[0].focus();
                this.setFocus(focusables[0]);
            }
            return;
        }

        // Si aucun focus, prendre le premier
        if (!this.currentFocus || !focusables.includes(this.currentFocus)) {
            this.setFocus(focusables[0]);
            return;
        }

        // Navigation horizontale (gauche/droite) : rester dans la même zone (data-zone)
        // pour ne pas sauter des plaques aux opérateurs et inversement.
        const zone = this.currentFocus.dataset.zone;
        let candidates = focusables;
        if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && zone) {
            candidates = focusables.filter(el => el.dataset.zone === zone);
            if (candidates.length === 0) candidates = focusables;
        }

        const idx = candidates.indexOf(this.currentFocus);
        const rect = this.currentFocus.getBoundingClientRect();
        let next = null;

        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            next = this.findNext(candidates, idx, e.key, rect);
        } else {
            next = this.findPrev(candidates, idx, e.key, rect);
        }

        if (next) this.setFocus(next);
    }

    findNext(focusables, currentIdx, direction, currentRect) {
        const isDown = direction === 'ArrowDown';
        let best = null;
        let bestScore = Infinity;

        for (let i = 0; i < focusables.length; i++) {
            if (i === currentIdx) continue;
            const el = focusables[i];
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const ccx = currentRect.left + currentRect.width / 2;
            const ccy = currentRect.top + currentRect.height / 2;

            if (isDown && cy <= ccy) continue;
            if (!isDown && cx <= ccx) continue;

            const dx = Math.abs(cx - ccx);
            const dy = Math.abs(cy - ccy);
            const score = isDown ? dy * 10 + dx : dx * 10 + dy;
            if (score < bestScore) {
                bestScore = score;
                best = el;
            }
        }
        return best || focusables[(currentIdx + 1) % focusables.length];
    }

    findPrev(focusables, currentIdx, direction, currentRect) {
        const isUp = direction === 'ArrowUp';
        let best = null;
        let bestScore = Infinity;

        for (let i = 0; i < focusables.length; i++) {
            if (i === currentIdx) continue;
            const el = focusables[i];
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const ccx = currentRect.left + currentRect.width / 2;
            const ccy = currentRect.top + currentRect.height / 2;

            if (isUp && cy >= ccy) continue;
            if (!isUp && cx >= ccx) continue;

            const dx = Math.abs(cx - ccx);
            const dy = Math.abs(cy - ccy);
            const score = isUp ? dy * 10 + dx : dx * 10 + dy;
            if (score < bestScore) {
                bestScore = score;
                best = el;
            }
        }
        return best || focusables[(currentIdx - 1 + focusables.length) % focusables.length];
    }

    setFocus(el) {
        // Retirer l'ancien focus
        if (this.currentFocus) {
            this.currentFocus.classList.remove('tv-focus');
        }
        this.currentFocus = el;
        el.classList.add('tv-focus');
        el.focus();
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    clearFocus() {
        if (this.currentFocus) {
            this.currentFocus.classList.remove('tv-focus');
            this.currentFocus = null;
        }
    }
}

// Instance globale
const navTV = new NavigationTV();
