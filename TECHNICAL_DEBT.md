# Registre de dette technique

Ce document centralise l'ensemble des dettes techniques identifiées sur le projet guyboireau.com. Il sert de référentiel unique pour prioriser, suivre et résoudre les problèmes d'architecture, de performance ou de maintenance.

## Format de chaque entrée

| ID | Priorité | Fichier:ligne | Description | Effort estimé | Statut |

## Dettes identifiées

| ID | Priorité | Fichier:ligne | Description | Effort estimé | Statut |
|---|---|---|---|---|---|
| TD-001 | HIGH | `src/pages/api/chat.ts:11` | Rate limiting en mémoire (`Map<string, ...>`) — incompatible avec le multi-instance Vercel Serverless. À remplacer par Redis / Upstash KV. | 2-3h | open |
| TD-002 | HIGH | `src/pages/api/contact.ts:15` | Même problème que TD-001 : rate limiting en mémoire sur la route `/api/contact`. Mutualiser la solution Redis/Upstash avec TD-001. | 1h | open |
| TD-003 | MEDIUM | `src/pages/api/contact.ts:83` | L'adresse d'expédition Resend est `onboarding@resend.dev`. En production, configurer un domaine vérifié (ex: `no-reply@guyboireau.com`) pour éviter les filtres spam et améliorer la délivrabilité. **Fait (2026-10-15)** : envoi par Scaleway TEM depuis `formulaire@guyboireau.com`, domaine vérifié (SPF, DKIM). | 30min | done |
| TD-004 | LOW | `src/pages/api/chat.ts:87` | Modèle Claude hardcodé en `claude-3-5-haiku-latest`. Centraliser la constante du modèle dans `src/data/ai-config.ts` pour faciliter les mises à jour lors des nouvelles releases Anthropic. | 30min | open |
| TD-005 | LOW | `src/lib/supabase.ts` | Le client Supabase est un singleton module-level. En SSR Astro (multi-requête), ce pattern est acceptable mais doit être documenté. Si le projet évolue vers du edge rendering, migrer vers une factory par requête. **Obsolète (2026-10-08)** : Supabase est retiré du site, `src/lib/supabase.ts` et `supabase.server.ts` n'existent plus (B06). | 1h | done |
| TD-006 | MEDIUM | `src/pages/index.astro`, `src/pages/projets.astro`, `src/data/system-prompt.ts`, `public/llms.txt` | Fiches projets dupliquées dans 4 sources sans référentiel commun. La divergence s'est déjà produite (statut Niido « bêta privée » resté des semaines après la mise en production). Les tarifs ne sont plus concernés : le site n'en publie plus depuis le 2026-12-09 (simulateur retiré). Centraliser dans `src/data/projects.ts` et générer le prompt système à partir de ces données. | 1h30 | open |
| TD-007 | HIGH | `vercel.json` | La CSP autorise `script-src 'self' 'unsafe-inline'` alors que `BaseLayout.astro` charge Google Tag Manager depuis `googletagmanager.com` : le script est vraisemblablement bloqué en production. Vérifier la console sur l'environnement de prod, puis ajouter le domaine à `script-src`/`connect-src` ou retirer GTM. | 1h | open |
| TD-008 | MEDIUM | `src/styles/global.css`, `src/layouts/BaseLayout.astro` | Les classes `reveal-*` et `stagger-item` posent `opacity: 0` et ne sont révélées que par IntersectionObserver : sans JavaScript, les sections sont invisibles. Le texte reste présent dans le HTML rendu (indexation préservée), mais l'exigence « site utilisable sans JS » ne l'est pas. Ajouter une règle `<noscript>` qui neutralise les classes. | 30min | open |

## Comment contribuer

Pour ajouter une nouvelle entrée dans ce registre :

1. Attribuer un identifiant unique sous la forme `TD-XXX` (incrémenter le numéro séquentiel).
2. Définir la priorité parmi les niveaux disponibles : `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.
3. Indiquer le fichier et la ligne concernée au format `chemin/vers/fichier.ext:numéro`.
4. Rédiger une description concise et actionnable.
5. Estimer l'effort de résolution (format libre : heures, jours, story points).
6. Positionner le statut initial : `open`, `in-progress`, `done` ou `watch`.

Les entrées doivent être ajoutées dans la section "Dettes identifiées" en respectant l'ordre d'insertion chronologique.

## Processus de résolution

L'ordre de traitement recommandé suit la sévérité des priorités :

1. **CRITICAL** : traitement immédiat, blocage potentiel de la production.
2. **HIGH** : planification dans le sprint en cours.
3. **MEDIUM** : intégration au backlog du sprint suivant.
4. **LOW** : résolution opportuniste ou lors d'un sprint dédié au refactoring.

Les entrées marquées `watch` ne nécessitent pas d'action immédiate mais doivent être réévaluées à chaque évolution significative de l'architecture (passage au edge rendering, changement d'hébergeur, etc.).