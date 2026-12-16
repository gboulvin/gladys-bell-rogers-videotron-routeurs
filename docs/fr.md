# Bell

Surveillance locale des routeurs Bell, Rogers et Vidéotron (Hitron CODA).

## Installation

Ouvrez **Intégrations**, puis le store des intégrations externes, cherchez **Bell** et cliquez sur **Installer**.

## Configuration

Renseignez l'adresse du routeur (souvent `192.168.0.1`), l'utilisateur administrateur (souvent `cusadmin`) et le mot de passe, puis cliquez sur **Tester la connexion**. Tout reste sur votre réseau local ; le mot de passe n'est jamais journalisé. Disponible au Canada uniquement.

## Appareils

L'appareil **Routeur** indique si le routeur est joignable et combien d'appareils sont connectés. Il est actualisé à l'intervalle choisi (une minute minimum).

## Scènes et tableaux de bord

- Déclencheurs **Appareil connecté** et **Appareil déconnecté** (filtre par adresse MAC ; variables `name`, `mac`, `ip`). Rien n'est émis à la première lecture après le démarrage.
- Action **Actualiser les appareils connectés** : lit le routeur tout de suite ; sorties `online` et `connected_count` ; n'émet aucun déclencheur.
- Widget **État du routeur** : état, nombre d'appareils, liste des appareils connectés et bouton d'actualisation.

## Aide

Si le test échoue, vérifiez l'adresse, les identifiants et que Gladys joint le routeur. Protocole des modems Hitron CODA ; les autres modèles ne sont pas pris en charge.
