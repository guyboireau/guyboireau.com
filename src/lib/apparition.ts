/**
 * Apparition douce (DESIGN.md, « Mouvement ») : la classe `visible` est posée
 * une fois, au premier passage de l'élément dans l'écran.
 *
 * Les îlots serveur (server:defer) insèrent leur HTML après l'exécution de ce
 * script. Un simple relevé au chargement les ratait : les avis clients de
 * l'accueil restaient transparents (constaté le 2026-12-24). Les ajouts au
 * document sont donc suivis aussi.
 */
const CIBLE = '.apparition:not(.visible)'

export function suivreApparitions(racine: HTMLElement): void {
  if (!('IntersectionObserver' in window)) {
    // Sans IntersectionObserver, tout s'affiche directement.
    suivre(racine, (el) => el.classList.add('visible'))
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      })
    },
    { threshold: 0.05 }
  )
  suivre(racine, (el) => observer.observe(el))
}

function suivre(racine: HTMLElement, traiter: (el: Element) => void): void {
  racine.querySelectorAll(CIBLE).forEach(traiter)

  new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((noeud) => {
        if (!(noeud instanceof Element)) return
        if (noeud.matches(CIBLE)) traiter(noeud)
        noeud.querySelectorAll(CIBLE).forEach(traiter)
      })
    })
  }).observe(racine, { childList: true, subtree: true })
}
