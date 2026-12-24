import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { suivreApparitions } from './apparition'

/**
 * Un élément `.apparition` jamais suivi reste transparent. C'est arrivé aux
 * avis clients, insérés par un îlot serveur après le chargement de la page.
 */
describe('apparition douce', () => {
  let suivis: Element[]
  let signaler: (el: Element, isIntersecting: boolean) => void

  beforeEach(() => {
    suivis = []
    document.body.innerHTML = '<p id="initial" class="apparition"></p>'
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(rappel: (entrees: { target: Element; isIntersecting: boolean }[]) => void) {
          signaler = (target, isIntersecting) => rappel([{ target, isIntersecting }])
        }
        observe(el: Element) {
          suivis.push(el)
        }
        unobserve(el: Element) {
          suivis = suivis.filter((suivi) => suivi !== el)
        }
      }
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const ajouter = (html: string) => {
    const racine = document.createElement('div')
    document.body.append(racine)
    racine.innerHTML = html
  }

  it('affiche un élément à son entrée dans l’écran, puis cesse de le suivre', () => {
    suivreApparitions(document.body)
    const [initial] = suivis

    signaler(initial, false)
    expect(initial.classList.contains('visible')).toBe(false)

    signaler(initial, true)
    expect(initial.classList.contains('visible')).toBe(true)
    expect(suivis).toEqual([])
  })

  it('suit les éléments insérés après coup, à la racine de l’ajout ou plus bas', async () => {
    suivreApparitions(document.body)
    ajouter('texte<section id="a" class="apparition"><p id="b" class="apparition"></p></section>')

    await vi.waitFor(() => {
      expect(suivis.map((el) => el.id)).toEqual(expect.arrayContaining(['initial', 'a', 'b']))
    })
  })

  it('sans IntersectionObserver, tout s’affiche, ajouts compris', async () => {
    vi.unstubAllGlobals()
    const natif = Object.getOwnPropertyDescriptor(window, 'IntersectionObserver')
    Reflect.deleteProperty(window, 'IntersectionObserver')
    try {
      suivreApparitions(document.body)
      expect(document.querySelector('#initial')?.classList.contains('visible')).toBe(true)

      ajouter('<p id="tardif" class="apparition"></p>')
      await vi.waitFor(() => {
        expect(document.querySelector('#tardif')?.classList.contains('visible')).toBe(true)
      })
    } finally {
      if (natif) Object.defineProperty(window, 'IntersectionObserver', natif)
    }
  })
})
