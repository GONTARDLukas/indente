# Indente

Une plateforme de puzzles pour apprendre Python, créée pour mes élèves de seconde.
On écrit son code dans le navigateur, on le teste, on le valide et on progresse dans le classement.

## Fonctionnalités

- Puzzles classés en trois niveaux : facile, moyen, difficile
- Éditeur avec coloration syntaxique et console
- Tests visibles, à lancer un par un ou tous ensemble
- Tests cachés pour valider un puzzle
- Sauvegarde automatique du code dans la base
- Classements par points, par taille de code et général
- Comptes avec pseudo, page de profil

## Technologies

| Rôle | Outil |
|---|---|
| Interface | HTML, CSS, JavaScript |
| Exécution de Python dans le navigateur | Pyodide (Web Worker) |
| Éditeur de code | CodeMirror 5 |
| Comptes et base de données | Supabase |
| Hébergement | GitHub Pages |

## Sécurité et données

- L’authentification est gérée par Supabase : les mots de passe sont stockés hachés.
- Les règles RLS limitent l’accès : chaque élève ne modifie que ses propres données.
- Les réponses attendues des tests cachés restent dans la base.
- Les élèves apparaissent sous un pseudo. Aucun nom ni prénom n’est demandé.
- Seule la clé publique de Supabase figure dans le code.

**Limites connues :** le code Python s’exécute sur le poste de l’élève. Un utilisateur expérimenté peut donc encore tricher, notamment sur la taille du code. Les scores ne doivent pas servir à noter.

## Lancer le projet en local

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000`.

Pour utiliser votre propre base, renseignez l’URL et la clé publique dans `js/supabase.js`.
Ne publiez jamais la clé secrète, ni les fichiers SQL contenant les réponses des tests cachés.

## Auteur

Projet réalisé par Lukas Gontard, pour ses classes de seconde.
