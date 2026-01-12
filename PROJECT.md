# MidWay

## Objectif

Trouver la salle d'escalade la plus accessible entre deux personnes à Paris.

## Flow utilisateur

### Personne A
1. Ouvre le site
2. Autorise sa géolocalisation (1 clic)
3. Reçoit un lien unique à partager

### Personne B
1. Clique sur le lien reçu
2. Autorise sa géolocalisation (1 clic)

### Résultat (visible par les deux)
- Carte avec les positions des deux personnes + salles suggérées
- Liste des salles triées par accessibilité (temps de trajet combiné)

---

## Stack technique

- **Next.js** (frontend only, déployé sur Vercel)
- **Pas de backend** : coordonnées encodées dans l'URL
- **Leaflet ou Mapbox** pour la carte
- **Données salles** : hardcodées dans le code (liste ci-dessous)

---

## Contraintes UX

- Single page (pas de navigation)
- Aucune inscription
- Mobile-first
- Résultat en moins de 5 secondes après la 2e localisation

---

## Design

**Inspiration : BUMP by AMO**
- Map-centric (la carte est l'élément principal)
- Playful, coloré, jazzy
- Animations fluides
- Mobile-first
- Clean mais expressif

---

## Salles d'escalade (Paris uniquement)

### ARKOSE
| Nom | Adresse | Lat | Lng |
|-----|---------|-----|-----|
| Arkose Montmartre | 16 bis Rue Caulaincourt, 75018 | 48.8875 | 2.3333 |
| Arkose Nation | 35 Rue des Grands Champs, 75020 | 48.8485 | 2.4058 |
| Arkose Chevaleret | 181 Rue du Chevaleret, 75013 | 48.8287 | 2.3722 |
| Arkose Didot | 83 Rue Didot, 75014 | 48.8275 | 2.3114 |
| Arkose Strasbourg Saint-Denis | 30 Rue d'Enghien, 75010 | 48.8722 | 2.3528 |
| Arkose Pont de Sèvres | 51 Quai Alphonse Le Gallo, 92100 | 48.8297 | 2.2297 |
| Arkose Montreuil | 2 Rue Robespierre, 93100 | 48.8619 | 2.4419 |
| Arkose Pantin | 13 Rue Victor Hugo, 93500 | 48.8953 | 2.4061 |
| Arkose Issy | Halle Guillaume, 92130 | 48.8203 | 2.2656 |
| Arkose Massy | 33 Av. Carnot, 91300 | 48.7258 | 2.2714 |

### CLIMBING DISTRICT
| Nom | Adresse | Lat | Lng |
|-----|---------|-----|-----|
| Climbing District Batignolles | 69 Rue Mstislav Rostropovitch, 75017 | 48.8922 | 2.3167 |
| Climbing District Canal Saint-Martin | 55 Rue de Meaux, 75019 | 48.8789 | 2.3736 |
| Climbing District Saint-Lazare | 26bis Rue de Saint-Pétersbourg, 75008 | 48.8797 | 2.3236 |
| Climbing District Sèvres-Lecourbe | 27 Rue François Bonvin, 75015 | 48.8428 | 2.3072 |
| Climbing District Bastille | 37 Av. Ledru Rollin, 75012 | 48.8508 | 2.3728 |
| Climbing District Annette K | 149 Rue de Rennes, 75006 | 48.8453 | 2.3283 |

### BLOCK'OUT
| Nom | Adresse | Lat | Lng |
|-----|---------|-----|-----|
| Block'Out Paris | 50 Rue Ardouin, 93400 Saint-Ouen | 48.9149 | 2.3232 |

### CLIMB UP
| Nom | Adresse | Lat | Lng |
|-----|---------|-----|-----|
| Climb Up Porte d'Italie | 18 Av. de la Porte d'Italie, 75013 | 48.8189 | 2.3583 |
| Climb Up Aubervilliers | 51 Rue du Port, 93300 | 48.9136 | 2.3836 |

---

## Calcul du point optimal

1. Calculer le point médian géographique entre les deux positions
2. Trier les salles par distance au point médian
3. Afficher les 5 salles les plus proches

Option future : intégrer temps de trajet réel via API (Google Directions / Mapbox)