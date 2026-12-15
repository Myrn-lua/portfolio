/**
 * umbravel-privacy.ts — La politique de confidentialité du jeu « Umbravel Idle RPG »
 * (GET /umbravel/confidentialite), demandée par Google Play.
 *
 * Page publique mais volontairement sans lien depuis le reste du site (ni menu, ni pied de page,
 * ni sitemap) : on y accède par son adresse, donnée dans la Google Play Console.
 * Si le texte change, mettre aussi à jour la date en haut de chaque version (français et anglais).
 */
import { html } from "./html.js";
import { renderPage } from "./layout.js";

export function renderUmbravelPrivacy({ siteUrl, chatEnabled }: { siteUrl: string; chatEnabled: boolean }): string {
  return renderPage({
    title: "Politique de confidentialité – Umbravel Idle RPG",
    description: "Politique de confidentialité du jeu mobile Umbravel Idle RPG, édité par Colore Studio.",
    siteUrl,
    path: "/umbravel/confidentialite",
    chatEnabled,
    noindex: true,
    content: html`
    <section class="section legal">
      <div class="container legal-inner">
        <h1>Politique de confidentialité — Umbravel Idle RPG</h1>
        <p>Dernière mise à jour : 15 décembre 2026</p>
        <p>Cette politique concerne le jeu mobile <strong>Umbravel Idle RPG</strong> (<code>com.colorestudio.umbravel</code>), édité par <strong>Colore Studio</strong> (Guillaume MENDEZ, CO-LORE).</p>

        <h2>En bref</h2>
        <ul>
          <li>Nous n'avons pas de serveur de jeu et nous ne recevons aucune donnée sur votre partie.</li>
          <li>Le jeu affiche des publicités de Google AdMob, seulement quand vous choisissez d'en regarder une. AdMob traite pour cela des données sur votre appareil.</li>
          <li>L'achat « Sans pubs » et la sauvegarde en ligne, tous deux facultatifs, passent par votre compte Google.</li>
        </ul>

        <h2>Données enregistrées sur votre appareil</h2>
        <p>Le jeu enregistre ce qui lui est nécessaire pour fonctionner :</p>
        <ul>
          <li>votre progression (héros, objets, niveaux, statistiques de jeu) ;</li>
          <li>le nom et l'apparence que vous donnez à votre héros ;</li>
          <li>vos réglages (son, affichage) ;</li>
          <li>la date et l'heure de votre dernière partie, pour calculer les gains obtenus pendant votre absence.</li>
        </ul>
        <p>Ces informations restent dans l'espace privé du jeu sur votre appareil, sauf si vous utilisez la sauvegarde Google décrite plus bas.</p>

        <h2>Publicités (Google AdMob)</h2>
        <p>Le jeu propose des publicités avec récompense. Pour les charger, les afficher, mesurer leur résultat et éviter la fraude, Google AdMob peut collecter et partager :</p>
        <ul>
          <li>l'adresse IP, qui permet d'estimer une position approximative ;</li>
          <li>l'identifiant publicitaire et d'autres identifiants de l'appareil ;</li>
          <li>vos interactions avec les publicités et avec l'application ;</li>
          <li>des informations techniques et de diagnostic (modèle, version d'Android, erreurs, performances).</li>
        </ul>
        <p>Dans l'Espace économique européen, au Royaume-Uni et en Suisse, votre choix est demandé avant toute publicité. Vous pouvez le changer dans les Paramètres du jeu avec « Choix des pubs ». Vous pouvez aussi supprimer l'identifiant publicitaire dans les réglages d'Android. L'accès à Internet sert à ces services.</p>
        <p>Utilisation des données par Google : <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">https://policies.google.com/technologies/partner-sites</a></p>

        <h2>Achat « Sans pubs » (Google Play)</h2>
        <p>Le paiement est traité par Google Play. Le jeu reçoit seulement la confirmation de l'achat, pour l'activer et le restaurer. Nous n'avons jamais accès à vos coordonnées bancaires. Conditions de vente : <a href="/umbravel/conditions">https://colore-studio.fr/umbravel/conditions</a></p>

        <h2>Sauvegarde Google (Google Play Jeux)</h2>
        <p>Si vous utilisez la sauvegarde Google, Google Play Jeux vous identifie avec votre profil de joueur et une copie de votre partie (progression, nom du héros) est enregistrée sur votre compte Google. Elle sert à la retrouver sur un autre appareil. Nous n'y avons pas accès.</p>

        <h2>Ce que le jeu ne fait pas</h2>
        <ul>
          <li>Aucun accès à votre position précise, à vos contacts, à vos photos, au micro ou à l'appareil photo.</li>
          <li>Aucun outil de mesure d'audience en dehors de celui des publicités.</li>
          <li>Nous ne vendons pas vos données.</li>
        </ul>

        <h2>Conservation et suppression</h2>
        <p>Les données sur votre appareil sont conservées tant que le jeu est installé. Pour les supprimer, effacez les données du jeu dans les réglages d'Android ou désinstallez-le. La sauvegarde en ligne se supprime depuis les réglages de votre profil Google Play Jeux. Les données traitées par AdMob et Google Play sont conservées par Google selon ses propres règles : <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">https://policies.google.com/privacy</a></p>

        <h2>Enfants</h2>
        <p>Le jeu s'adresse aux joueurs de 13 ans et plus. Il n'est pas destiné aux enfants.</p>

        <h2>Vos droits</h2>
        <p>Le Règlement général sur la protection des données (RGPD) vous donne un droit d'accès, de rectification, d'effacement et d'opposition, et le droit de retirer votre consentement à tout moment. Les publicités personnalisées reposent sur votre consentement ; l'achat et la sauvegarde, sur le service que vous demandez. Pour les données détenues par Google, ces droits s'exercent depuis votre compte Google. Si vous nous écrivez, votre message et votre adresse e-mail ne servent qu'à vous répondre. Vous pouvez aussi adresser une réclamation à la CNIL : <a href="https://www.cnil.fr" target="_blank" rel="noopener">https://www.cnil.fr</a></p>

        <h2>Évolutions</h2>
        <p>Si le jeu change sa façon de traiter des données, cette page sera mise à jour avec la nouvelle date en haut de page.</p>

        <h2>Contact</h2>
        <p>Colore Studio — <a href="mailto:myrn.dev@gmail.com">myrn.dev@gmail.com</a></p>
      </div>
    </section>

    <section class="section legal" lang="en">
      <div class="container legal-inner">
        <h1>Privacy Policy — Umbravel Idle RPG</h1>
        <p>Last updated: December 15, 2026</p>
        <p>This policy covers the mobile game <strong>Umbravel Idle RPG</strong> (<code>com.colorestudio.umbravel</code>), published by <strong>Colore Studio</strong> (Guillaume MENDEZ, CO-LORE).</p>

        <h2>Summary</h2>
        <ul>
          <li>We have no game server and we receive no data about your game.</li>
          <li>The game shows Google AdMob ads, only when you choose to watch one. AdMob processes data about your device to do this.</li>
          <li>The "Sans pubs" (no ads) purchase and the online save, both optional, go through your Google account.</li>
        </ul>

        <h2>Data stored on your device</h2>
        <p>The game saves what it needs to work:</p>
        <ul>
          <li>your progress (hero, items, levels, game statistics);</li>
          <li>the name and appearance you give your hero;</li>
          <li>your settings (sound, display);</li>
          <li>the date and time you last played, to calculate what you earned while away.</li>
        </ul>
        <p>This information stays in the game's private storage on your device, unless you use the Google save described below.</p>

        <h2>Ads (Google AdMob)</h2>
        <p>The game offers rewarded ads. To load, show and measure them and to prevent fraud, Google AdMob may collect and share:</p>
        <ul>
          <li>your IP address, which can be used to estimate an approximate location;</li>
          <li>the advertising ID and other device identifiers;</li>
          <li>your interactions with ads and with the app;</li>
          <li>technical and diagnostic information (model, Android version, errors, performance).</li>
        </ul>
        <p>In the European Economic Area, the United Kingdom and Switzerland, you are asked for your choice before any ad. You can change it in the game's settings with "Choix des pubs" (ad choices). You can also delete the advertising ID in Android settings. Internet access is used for these services.</p>
        <p>How Google uses data: <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">https://policies.google.com/technologies/partner-sites</a></p>

        <h2>"Sans pubs" purchase (Google Play)</h2>
        <p>Google Play processes the payment. The game only receives the confirmation of the purchase, to activate and restore it. We never have access to your bank details. Terms of sale: <a href="/umbravel/conditions">https://colore-studio.fr/umbravel/conditions</a></p>

        <h2>Google save (Google Play Games)</h2>
        <p>If you use the Google save, Google Play Games identifies you with your player profile and a copy of your game (progress, hero name) is stored on your Google account, so you can recover it on another device. We cannot access it.</p>

        <h2>What the game does not do</h2>
        <ul>
          <li>No access to your precise location, contacts, photos, microphone or camera.</li>
          <li>No analytics other than ad measurement.</li>
          <li>We do not sell your data.</li>
        </ul>

        <h2>Retention and deletion</h2>
        <p>Data on your device is kept for as long as the game is installed. To delete it, clear the game's data in Android settings or uninstall the game. The online save can be deleted from your Google Play Games profile settings. Data processed by AdMob and Google Play is kept by Google under its own policy: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">https://policies.google.com/privacy</a></p>

        <h2>Children</h2>
        <p>The game is intended for players aged 13 and over. It is not directed at children.</p>

        <h2>Your rights</h2>
        <p>The General Data Protection Regulation (GDPR) gives you the right to access, correct, erase and object, and to withdraw your consent at any time. Personalised ads rely on your consent; the purchase and the save rely on the service you request. For data held by Google, you can exercise these rights from your Google account. If you write to us, your message and email address are only used to reply to you. You may also lodge a complaint with your data protection authority.</p>

        <h2>Changes</h2>
        <p>If the game changes how it handles data, this page will be updated with the new date at the top.</p>

        <h2>Contact</h2>
        <p>Colore Studio — <a href="mailto:myrn.dev@gmail.com">myrn.dev@gmail.com</a></p>
      </div>
    </section>`,
  });
}
