// Source unique de ce que le site affirme sur la souveraineté de l'infrastructure :
// la page /souverainete, le prompt de l'assistant et llms.txt en dérivent.
// Ne rien ajouter ici qui ne soit vérifiable sur le serveur (vps-ovh/SOUVERAINETE.md).
// Mise à jour du 2026-12-17.

export type Brique = { quoi: string; chez: string; ou: string }

/** Ce qui tourne chez des acteurs européens, ou sur le serveur de Guy, en France. */
export const BRIQUES_EUROPEENNES: Brique[] = [
  { quoi: 'Sites et applications des clients', chez: "OVHcloud (serveur privé virtuel de Guy)", ou: 'France' },
  { quoi: 'Bases de données des applications', chez: 'Supabase auto-hébergé sur ce serveur', ou: 'France' },
  { quoi: 'Sauvegardes chiffrées hors site', chez: 'OVHcloud Object Storage', ou: 'Strasbourg, France' },
  { quoi: 'E-mails envoyés par les sites (formulaires, signatures)', chez: 'Scaleway Transactional Email', ou: 'France' },
  { quoi: "Assistant IA du site et outils internes", chez: 'Mistral AI', ou: 'France, traitement dans l’Union européenne' },
  { quoi: 'Mesure d’audience, sans cookie', chez: 'Umami auto-hébergé sur ce serveur', ou: 'France' },
  { quoi: 'Signature électronique des devis et contrats', chez: 'DocuSeal auto-hébergé sur ce serveur', ou: 'France' },
  { quoi: 'Surveillance externe du serveur', chez: 'Scaleway (fonction serverless)', ou: 'Paris, France' },
]

/** Ce qui ne l'est pas encore : dit franchement, avec le cap. */
export const PAS_ENCORE: Brique[] = [
  { quoi: 'Hébergement du code source', chez: 'GitHub (Microsoft)', ou: 'États-Unis' },
  { quoi: 'Assistant de développement', chez: 'Claude (Anthropic)', ou: 'États-Unis' },
  { quoi: 'Messagerie de Guy (réception et envoi)', chez: 'Gmail, ImprovMX et Resend', ou: 'États-Unis, migration vers OVHcloud en cours' },
  { quoi: 'Nom de domaine guyboireau.com', chez: 'Vercel', ou: 'États-Unis, transfert vers OVHcloud en cours' },
]

/** Résumé en texte, pour le prompt de l'assistant. */
export function resumeSouverainete(): string {
  const ligne = (b: Brique) => `- ${b.quoi} : ${b.chez} (${b.ou})`
  return [
    "Guy privilégie autant que possible des outils européens et l'auto-hébergement en France, et migre progressivement le reste. Page détaillée : https://guyboireau.com/souverainete.",
    'Déjà en Europe ou sur son serveur en France :',
    ...BRIQUES_EUROPEENNES.map(ligne),
    'Pas encore européen (dit franchement) :',
    ...PAS_ENCORE.map(ligne),
    "Usage de l'IA, modèle par modèle : https://guyboireau.com/ia.",
  ].join('\n')
}
