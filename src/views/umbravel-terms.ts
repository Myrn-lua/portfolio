/**
 * umbravel-terms.ts — Les conditions de vente de l'achat « Sans pubs » du jeu « Umbravel Idle RPG »
 * (GET /umbravel/conditions).
 *
 * Page publique sans lien depuis le reste du site : on y accède par la politique de confidentialité du jeu.
 * Si le texte change, mettre aussi à jour la date en haut de chaque version (français et anglais).
 */
import { html } from "./html.js";
import { renderPage } from "./layout.js";

export function renderUmbravelTerms({ siteUrl, chatEnabled }: { siteUrl: string; chatEnabled: boolean }): string {
  return renderPage({
    title: "Conditions de vente – Umbravel Idle RPG",
    description: "Conditions de vente de l'achat intégré du jeu mobile Umbravel Idle RPG, édité par Colore Studio.",
    siteUrl,
    path: "/umbravel/conditions",
    chatEnabled,
    noindex: true,
    content: html`
    <section class="section legal">
      <div class="container legal-inner">
        <h1>Conditions de vente — Umbravel Idle RPG</h1>
        <p>Dernière mise à jour : 16 décembre 2026</p>
        <p>Ces conditions concernent l'achat intégré proposé dans le jeu mobile <strong>Umbravel Idle RPG</strong>, édité par <strong>Colore Studio</strong> (Guillaume MENDEZ, CO-LORE, entrepreneur individuel, SIRET 533 282 596 00030, 1 rue Edouard Przybylski, 05200 Embrun).</p>

        <h2>Le jeu</h2>
        <p>Le jeu est gratuit. Il propose des publicités facultatives : vous choisissez d'en regarder une pour recevoir une récompense dans le jeu.</p>

        <h2>L'achat « Sans pubs »</h2>
        <ul>
          <li>C'est un achat unique, sans abonnement ni renouvellement.</li>
          <li>Il donne les récompenses de la boutique et le doublement des gains d'absence sans regarder de publicité. Les temps de recharge des offres restent les mêmes.</li>
          <li>Il est lié au compte Google utilisé pour l'achat. Le bouton « Déjà acheté ? Retrouver mon achat » de la Boutique le rétablit sur un autre appareil Android relié à ce compte.</li>
        </ul>

        <h2>Prix et paiement</h2>
        <p>Le prix est affiché toutes taxes comprises dans le jeu et par Google Play avant la validation. Le paiement est traité par Google Play : nous ne recevons jamais vos coordonnées bancaires.</p>

        <h2>Livraison</h2>
        <p>L'achat est actif dans le jeu dès que Google Play confirme le paiement.</p>

        <h2>Rétractation et remboursement</h2>
        <p>La loi vous donne en principe 14 jours pour vous rétracter d'un achat à distance. Ce droit prend fin pour un contenu numérique fourni immédiatement, si vous avez donné votre accord à cette fourniture immédiate et reconnu perdre ce droit (article L221-28 du Code de la consommation).</p>
        <p>Les demandes de remboursement se font auprès de Google Play, selon ses règles : <a href="https://support.google.com/googleplay/answer/2479637" target="_blank" rel="noopener">https://support.google.com/googleplay/answer/2479637</a>. Vous pouvez aussi nous écrire.</p>

        <h2>Garantie légale</h2>
        <p>Vous bénéficiez de la garantie légale de conformité des contenus numériques (articles L224-25-12 et suivants du Code de la consommation). Si l'achat ne fonctionne pas comme prévu, écrivez-nous : nous le corrigerons ou, à défaut, vous pourrez obtenir une réduction du prix ou un remboursement dans les conditions prévues par la loi.</p>

        <h2>Réclamations</h2>
        <p>Écrivez-nous d'abord à l'adresse ci-dessous. Ces conditions sont soumises au droit français ; si vous vivez dans un autre pays, vous gardez la protection des règles impératives de ce pays.</p>

        <h2>Contact</h2>
        <p>Colore Studio — <a href="mailto:myrn.dev@gmail.com">myrn.dev@gmail.com</a></p>
      </div>
    </section>

    <section class="section legal" lang="en">
      <div class="container legal-inner">
        <h1>Terms of Sale — Umbravel Idle RPG</h1>
        <p>Last updated: December 16, 2026</p>
        <p>These terms cover the in-app purchase offered in the mobile game <strong>Umbravel Idle RPG</strong>, published by <strong>Colore Studio</strong> (Guillaume MENDEZ, CO-LORE, sole trader, SIRET 533 282 596 00030, 1 rue Edouard Przybylski, 05200 Embrun, France).</p>

        <h2>The game</h2>
        <p>The game is free. It offers optional ads: you choose to watch one to receive an in-game reward.</p>

        <h2>The "Sans pubs" (no ads) purchase</h2>
        <ul>
          <li>It is a one-time purchase, with no subscription and no renewal.</li>
          <li>It gives the shop rewards and doubled offline gains without watching an ad. The cooldowns of the offers stay the same.</li>
          <li>It is tied to the Google account used for the purchase. The "Already purchased? Restore it" button in the Shop brings it back on another Android device using that account.</li>
        </ul>

        <h2>Price and payment</h2>
        <p>The price is shown, taxes included where applicable, in the game and by Google Play before you confirm. Google Play processes the payment: we never receive your bank details.</p>

        <h2>Delivery</h2>
        <p>The purchase is active in the game as soon as Google Play confirms the payment.</p>

        <h2>Withdrawal and refunds</h2>
        <p>In the European Union, you normally have 14 days to withdraw from a distance purchase. This right ends for digital content supplied immediately, if you agreed to the immediate supply and acknowledged losing this right.</p>
        <p>Refund requests are made to Google Play, under its own policy: <a href="https://support.google.com/googleplay/answer/2479637" target="_blank" rel="noopener">https://support.google.com/googleplay/answer/2479637</a>. You can also write to us.</p>

        <h2>Legal guarantee</h2>
        <p>You benefit from the legal guarantee of conformity for digital content. If the purchase does not work as described, write to us: we will fix it or, failing that, you may obtain a price reduction or a refund as provided by law.</p>

        <h2>Complaints</h2>
        <p>Please write to us first at the address below. These terms are governed by French law; if you live in another country, you keep the protection of that country's mandatory rules.</p>

        <h2>Contact</h2>
        <p>Colore Studio — <a href="mailto:myrn.dev@gmail.com">myrn.dev@gmail.com</a></p>
      </div>
    </section>`,
  });
}
