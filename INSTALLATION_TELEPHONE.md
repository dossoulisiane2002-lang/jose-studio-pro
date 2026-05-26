# JOSE sur telephone

## Reponse courte

| Situation | PC allume ? | Meme WiFi ? |
|-----------|-------------|-------------|
| App installee + deja ouverte une fois | Non | Non |
| Premiere installation depuis le PC | Oui | Oui |
| Generation du son | Non | Non |

Le son est cree directement dans le navigateur du telephone avec Web Audio. Le PC sert seulement a envoyer les fichiers la premiere fois.

## Installer depuis le PC

1. Lance `LANCER_JOSE.bat`.
2. Note l'adresse `Mobile` affichee.
3. Sur le telephone, ouvre cette adresse dans Chrome ou Safari avec le meme WiFi.
4. Utilise l'app une fois pour charger le cache.
5. Ajoute l'app a l'ecran d'accueil depuis le menu du navigateur.

## Publier pour ne plus dependre du PC

Heberge le dossier en ligne, puis installe depuis une URL `https://`.

Options simples :

- Netlify Drop : https://app.netlify.com/drop
- GitHub Pages
- Tout hebergeur statique

Apres publication, ouvre le lien sur telephone, installe l'app, puis utilise-la comme une application classique.
