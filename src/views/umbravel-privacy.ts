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
        <p>Umbravel Idle RPG ne collecte, ne transmet et ne partage aucune donnée personnelle.</p>

        <h2>Données enregistrées sur votre appareil</h2>
        <p>Le jeu enregistre uniquement ce qui lui est nécessaire pour fonctionner :</p>
        <ul>
          <li>votre progression (héros, objets, niveaux, statistiques de jeu) ;</li>
          <li>le nom et l'apparence que vous donnez à votre héros ;</li>
          <li>vos réglages (son, affichage) ;</li>
          <li>la date et l'heure de votre dernière partie, pour calculer les gains obtenus pendant votre absence.</li>
        </ul>
        <p>Ces informations restent dans l'espace privé du jeu sur votre appareil. Elles ne nous sont jamais envoyées et nous n'y avons pas accès.</p>

        <h2>Ce que le jeu ne fait pas</h2>
        <ul>
          <li>Aucun compte à créer.</li>
          <li>Aucun accès à Internet, à votre position, à vos contacts, à vos photos, au micro ou à l'appareil photo.</li>
          <li>Aucune publicité de régie tierce, aucun outil de mesure d'audience, aucun suivi.</li>
          <li>Aucune vente ni aucun partage de données.</li>
        </ul>

        <h2>Conservation et suppression</h2>
        <p>Vos données sont conservées tant que le jeu est installé. Pour les supprimer, effacez les données du jeu dans les réglages d'Android ou désinstallez-le.</p>

        <h2>Google Play</h2>
        <p>Le jeu est distribué par Google Play. Google peut traiter des données liées au téléchargement et à l'utilisation de son service, selon ses propres règles : <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">https://policies.google.com/privacy</a></p>

        <h2>Enfants</h2>
        <p>Le jeu s'adresse aux joueurs de 13 ans et plus. Il ne collecte de données sur personne, quel que soit l'âge.</p>

        <h2>Vos droits</h2>
        <p>Le Règlement général sur la protection des données (RGPD) vous donne un droit d'accès, de rectification et d'effacement de vos données. Comme nous n'en détenons aucune provenant du jeu, ces droits s'exercent directement sur votre appareil. Si vous nous écrivez, votre message et votre adresse e-mail ne servent qu'à vous répondre. Vous pouvez aussi adresser une réclamation à la CNIL : <a href="https://www.cnil.fr" target="_blank" rel="noopener">https://www.cnil.fr</a></p>

        <h2>Évolutions</h2>
        <p>Si une future version du jeu ajoute des publicités, des achats intégrés ou un service en ligne, cette page sera mise à jour avant sa sortie, avec la nouvelle date en haut de page.</p>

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
        <p>Umbravel Idle RPG does not collect, transmit or share any personal data.</p>

        <h2>Data stored on your device</h2>
        <p>The game only saves what it needs to work:</p>
        <ul>
          <li>your progress (hero, items, levels, game statistics);</li>
          <li>the name and appearance you give your hero;</li>
          <li>your settings (sound, display);</li>
          <li>the date and time you last played, to calculate what you earned while away.</li>
        </ul>
        <p>This information stays in the game's private storage on your device. It is never sent to us and we cannot access it.</p>

        <h2>What the game does not do</h2>
        <ul>
          <li>No account to create.</li>
          <li>No access to the Internet, your location, contacts, photos, microphone or camera.</li>
          <li>No third-party advertising, no analytics, no tracking.</li>
          <li>No sale or sharing of data.</li>
        </ul>

        <h2>Retention and deletion</h2>
        <p>Your data is kept for as long as the game is installed. To delete it, clear the game's data in Android settings or uninstall the game.</p>

        <h2>Google Play</h2>
        <p>The game is distributed through Google Play. Google may process data related to downloading and using its service under its own policy: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">https://policies.google.com/privacy</a></p>

        <h2>Children</h2>
        <p>The game is intended for players aged 13 and over. It does not collect data from anyone, whatever their age.</p>

        <h2>Your rights</h2>
        <p>The General Data Protection Regulation (GDPR) gives you the right to access, correct and erase your data. As we hold no data from the game, you can exercise these rights directly on your device. If you write to us, your message and email address are only used to reply to you. You may also lodge a complaint with your data protection authority.</p>

        <h2>Changes</h2>
        <p>If a future version of the game adds advertising, in-app purchases or an online service, this page will be updated before that version is released, with the new date at the top.</p>

        <h2>Contact</h2>
        <p>Colore Studio — <a href="mailto:myrn.dev@gmail.com">myrn.dev@gmail.com</a></p>
      </div>
    </section>`,
  });
}
