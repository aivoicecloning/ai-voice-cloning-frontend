# Clonage de voix par IA : cloner une voix, étape par étape

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · **Français** · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Un guide pratique du clonage vocal par IA : enregistrer un échantillon, préparer le texte, vérifier le résultat, choisir un outil et respecter les règles. Ces conseils s'appliquent à tous les outils de clonage vocal.

Écrit par les créateurs de [AI Voice Cloning](https://aivoicecloning.dev/fr), un service de clonage vocal open source. Ce qui ne concerne que notre service est signalé.

**Sommaire:** [Réponse courte](#réponse-courte) · [Comment fonctionne le clonage vocal par IA ?](#comment-fonctionne-le-clonage-vocal-par-ia-) · [Étape 1. Obtenir l'autorisation](#étape-1-obtenir-lautorisation) · [Étape 2. Enregistrer l'échantillon de voix](#étape-2-enregistrer-léchantillon-de-voix) · [Étape 3. Préparer le texte](#étape-3-préparer-le-texte) · [Étape 4. Générer et vérifier](#étape-4-générer-et-vérifier) · [Étape 5. Parler une autre langue](#étape-5-parler-une-autre-langue) · [Problèmes courants et solutions](#problèmes-courants-et-solutions) · [Comment choisir un outil de clonage vocal](#comment-choisir-un-outil-de-clonage-vocal) · [Questions fréquentes](#questions-fréquentes)

## Réponse courte

Pour cloner une voix, enregistrez 10 à 30 secondes de parole d'une seule personne dans une pièce calme, envoyez l'enregistrement à un générateur de voix clonée, saisissez un texte et lancez la synthèse. Ne clonez que votre propre voix ou celle d'une personne qui a donné son accord.

## Comment fonctionne le clonage vocal par IA ?

Un modèle vocal reçoit un échantillon de voix et un texte, puis lit ce texte avec une voix semblable. Il existe deux approches :

| | Clonage à partir d'un court échantillon | Entraînement sur une voix |
|---|---|---|
| Autres noms | Zero-shot, clonage instantané | Ajustement fin, clonage professionnel |
| Enregistrement nécessaire | Quelques secondes | En général, d'une demi-heure à plusieurs heures |
| Disponible | Tout de suite | Après l'entraînement |
| Convient à | La plupart des tâches, les essais et les projets à plusieurs voix | L'utilisation fréquente d'une même voix lorsque les nuances comptent |

Ce guide porte sur la première approche.

## Étape 1. Obtenir l'autorisation

- Vous n'avez pas besoin d'autorisation pour cloner votre propre voix. Pour celle d'une autre personne, obtenez son accord explicite, de préférence par écrit.
- Convenez avec la personne des contextes dans lesquels sa voix sera utilisée, de la durée d'utilisation et de la marche à suivre si elle change d'avis.
- N'utilisez jamais un clone pour tromper quelqu'un, vous faire passer pour une autre personne ou contourner un système d'authentification vocale.
- Indiquez que la voix est synthétique lorsque la loi ou la plateforme l'exige. Les règles varient selon les pays.

## Étape 2. Enregistrer l'échantillon de voix

L'échantillon compte plus que n'importe quel réglage : le modèle peut reproduire le bruit, l'écho et le ton de la personne en plus de sa voix.

- [ ] Une seule personne, sans musique ni autres voix
- [ ] Une pièce calme avec des meubles rembourrés, pas une cuisine ni un bureau vide
- [ ] Toujours la même distance au micro
- [ ] 10 à 30 secondes de parole continue
- [ ] Le ton que vous souhaitez reproduire : si vous parlez calmement dans l'échantillon, la voix clonée sera calme elle aussi
- [ ] Pas de saturation : si le son grésille quand vous parlez plus fort, éloignez-vous du micro
- [ ] Des phrases entières, sans début ni fin coupés

Un texte à lire à voix haute, avec un récit, une énumération et une question :

> Ce matin, je suis allé à pied au marché près de la rivière. Les marchands installaient déjà les pommes, le pain et les fleurs. Vous connaissez cette impression, quand une ville se réveille à peine ? J’ai pris un café, je me suis assis sur un banc et j’ai simplement écouté.

Si vous avez déjà un enregistrement, extrayez-en un passage propre avec [ffmpeg](https://ffmpeg.org). Cette commande extrait 20 secondes à partir de 00:05 et enregistre l'extrait en WAV mono :

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Si l'outil demande la transcription de l'échantillon, écrivez les mots exacts : avec beaucoup de modèles, la copie est plus fidèle.

## Étape 3. Préparer le texte

- Écrivez les nombres, les dates et les abréviations en toutes lettres si leur prononciation est importante : « vingt-cinq pour cent », et non « 25 % ».
- Marquez les pauses par la ponctuation. Coupez les phrases très longues.
- Si un nom rare est mal lu, écrivez-le comme il se prononce.
- Générez les textes longs paragraphe par paragraphe. En cas d'erreur, vous n'aurez à refaire que le paragraphe concerné.

## Étape 4. Générer et vérifier

1. Commencez par deux ou trois phrases, pas par le texte entier.
2. Écoutez au casque. Reconnaissez-vous la voix de la personne ? Tous les mots sont-ils là ? L'accentuation est-elle naturelle ?
3. Si la voix ne va pas, changez l'échantillon. Si la lecture ne va pas, changez le texte.
4. Générez le reste et écoutez tout avant de publier. Les modèles sautent ou répètent parfois des mots.

## Étape 5. Parler une autre langue

Beaucoup de modèles peuvent parler une langue absente de l'échantillon. Le texte doit être dans la langue cible : traduisez-le d'abord vous-même ou laissez l'outil le faire.

- Un léger accent de la langue d'origine peut rester.
- La traduction automatique fait des erreurs. Faites relire les textes importants par un locuteur natif.
- La qualité varie selon les langues : faites un essai dans la vôtre avant de planifier votre projet.

## Problèmes courants et solutions

| Problème | Cause probable | Que faire |
|---|---|---|
| La voix ne ressemble pas à l'originale | Échantillon court, bruité ou peu représentatif | Enregistrer 20 à 30 secondes sans bruit de fond en parlant comme d'habitude |
| Souffle ou écho dans le résultat | Déjà présents dans l'échantillon | Enregistrer dans une pièce plus calme et plus feutrée |
| Lecture monotone | L'échantillon est monotone | Enregistrer un échantillon plus vivant |
| Mots sautés ou répétés | Phrases ou paragraphes longs | Les raccourcir et régénérer ce passage |
| Nombres mal lus | Chiffres et abréviations | Les écrire en lettres |
| La voix change d'une partie à l'autre | Échantillons ou modèles différents | Garder un seul échantillon et un seul outil pour tout le projet |

## Comment choisir un outil de clonage vocal

Posez ces questions pour chaque outil que vous comparez :

1. **Langues.** Parle-t-il la vôtre, et pouvez-vous écouter un exemple ?
2. **Échantillon.** Quelle durée faut-il, et un entraînement est-il nécessaire ?
3. **Confidentialité.** Qui reçoit l'échantillon ? Sert-il à entraîner des modèles ? Pouvez-vous le supprimer ?
4. **Droits.** Pouvez-vous utiliser le résultat à des fins commerciales ?
5. **Prix.** Abonnement ou paiement à l'usage ? Les crédits inutilisés expirent-ils ?
6. **Consentement.** L'outil le demande-t-il ? Sinon, c'est mauvais signe.
7. **Hébergement.** Pouvez-vous héberger l'outil sur vos propres serveurs si les enregistrements ne doivent pas en sortir ?

### Les réponses de notre service

[AI Voice Cloning](https://aivoicecloning.dev/fr) parle 30 langues et accepte des échantillons de 5 à 30 secondes sans les utiliser pour entraîner des modèles. Vous pouvez supprimer une voix à tout moment. L'échantillon n'est transmis à un service vocal partenaire qu'avec l'autorisation de l'utilisateur. Les [conditions](https://aivoicecloning.dev/fr/terms) permettent l'usage commercial. La facturation se fait au caractère, par abonnement ou en une fois, et chaque nouveau compte reçoit 300 jetons gratuits. Le site et le backend sont open source. Le moteur vocal n'est pas inclus.

## Questions fréquentes

### Quelle doit être la durée d'un échantillon de voix ?

Pour un clonage à partir d'un court échantillon, 10 à 30 secondes de parole nette suffisent. Mieux vaut un enregistrement court et propre qu'un long enregistrement bruité.

### Peut-on cloner une voix gratuitement ?

Oui. Des modèles ouverts fonctionnent sur votre propre ordinateur, en général avec une bonne carte graphique, et beaucoup de services en ligne offrent un quota gratuit. Vérifiez la licence du modèle avant tout usage commercial.

### Le clonage vocal est-il légal ?

Cela dépend du pays et de l'usage. Le plus prudent est de cloner votre propre voix ou celle d'une personne qui vous y autorise. L'usurpation d'identité et la fraude peuvent avoir des conséquences juridiques. Ce guide ne constitue pas un avis juridique.

### Quelle différence avec la synthèse vocale classique ?

La synthèse vocale classique utilise des voix prédéfinies pour lire un texte. Le clonage permet de le faire lire avec la voix d'une personne précise.

### À quoi sert une voix clonée ?

- [Livres audio](https://aivoicecloning.dev/fr/use-cases/audiobooks)
- [Service client](https://aivoicecloning.dev/fr/use-cases/customer-support)
- [Vidéos et jeux](https://aivoicecloning.dev/fr/use-cases/video-and-games)
- [Assistants personnels](https://aivoicecloning.dev/fr/use-cases/assistants)
- [Blogs et podcasts](https://aivoicecloning.dev/fr/use-cases/content-creators)
- [Publicité](https://aivoicecloning.dev/fr/use-cases/advertising)

## Corrections

Une erreur ou une meilleure méthode ? Ouvrez une issue.
