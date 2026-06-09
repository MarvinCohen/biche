// ============================================================
// Controller Stimulus — Bouton "Installer l'app"
// ------------------------------------------------------------
// Gère l'affichage et l'action du bouton qui propose à la cliente
// d'installer Biche. sur son téléphone (PWA).
//
// Logique :
//   1. Si l'app est déjà installée (display-mode: standalone)
//      → on cache le bouton pour toujours.
//   2. Sur Chrome / Android / Edge : on écoute l'événement natif
//      "beforeinstallprompt" → on stocke l'event et on affiche le
//      bouton. Au clic, on déclenche le prompt natif d'install.
//   3. Sur iOS Safari : pas d'événement natif, mais l'install est
//      possible via "Ajouter à l'écran d'accueil". On affiche le
//      bouton avec un message d'instructions au clic.
//   4. Quand l'app est installée → événement "appinstalled" qui
//      cache définitivement le bouton.
// ============================================================

import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  // Cycle de vie : appelé quand le controller s'attache au DOM
  connect() {
    // Référence vers l'event "beforeinstallprompt" différé (Chrome/Android).
    // Conservé pour pouvoir déclencher prompt() au clic utilisateur.
    this.deferredPrompt = null

    // Si l'app tourne déjà en mode standalone (lancée depuis l'icône
    // installée sur l'écran d'accueil), pas besoin du bouton.
    if (this.isStandalone()) {
      this.hide()
      return
    }

    // Cas iOS Safari : pas d'API beforeinstallprompt, mais on peut
    // proposer le bouton avec des instructions manuelles.
    if (this.isIOS()) {
      this.iosMode = true
      this.show()
      return
    }

    // Cas Chrome / Android / Edge desktop : on attend l'événement
    // natif. Tant qu'il n'est pas reçu, le bouton reste caché
    // (attribut [hidden] sur l'élément HTML).
    this.beforeInstallHandler = (e) => {
      // On bloque le mini-banner par défaut pour gérer nous-mêmes l'UI
      e.preventDefault()
      this.deferredPrompt = e
      this.show()
    }
    window.addEventListener("beforeinstallprompt", this.beforeInstallHandler)

    // Une fois l'app installée, on cache le bouton définitivement.
    this.appInstalledHandler = () => this.hide()
    window.addEventListener("appinstalled", this.appInstalledHandler)
  }

  // Nettoyage : retire les listeners quand le controller se détache
  // (changement de page Turbo, par exemple).
  disconnect() {
    if (this.beforeInstallHandler) {
      window.removeEventListener("beforeinstallprompt", this.beforeInstallHandler)
    }
    if (this.appInstalledHandler) {
      window.removeEventListener("appinstalled", this.appInstalledHandler)
    }
  }

  // Action déclenchée par data-action="click->pwa-install#install"
  install(event) {
    event.preventDefault()

    // iOS Safari : pas de prompt natif → on affiche les instructions
    if (this.iosMode) {
      alert(
        "Pour installer Biche. sur votre écran d'accueil :\n\n" +
        "1. Appuyez sur le bouton Partager (en bas de Safari)\n" +
        "2. Sélectionnez « Sur l'écran d'accueil »\n" +
        "3. Confirmez avec « Ajouter »"
      )
      return
    }

    // Chrome / Android : si on n'a pas (encore) reçu beforeinstallprompt
    // on ne peut rien faire — sécurité au cas où le bouton serait
    // affiché sans event disponible.
    if (!this.deferredPrompt) return

    // Affiche le prompt natif du navigateur (modale "Installer ?")
    this.deferredPrompt.prompt()

    // Attend la réponse de la cliente (accepte / refuse)
    this.deferredPrompt.userChoice.then(() => {
      // Le prompt ne peut être utilisé qu'une fois → on le vide
      this.deferredPrompt = null
      // Quel que soit le choix, on cache le bouton (en cas d'install
      // l'event "appinstalled" le fera aussi, mais on anticipe).
      this.hide()
    })
  }

  // -------- Helpers de détection --------

  // App lancée depuis l'écran d'accueil ?
  isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS Safari expose un flag legacy navigator.standalone
      window.navigator.standalone === true
    )
  }

  // Détection iOS (iPhone, iPad, iPod) — pas de prompt natif sur Safari iOS
  isIOS() {
    const ua = window.navigator.userAgent
    // /iPhone|iPad|iPod/ couvre tous les devices iOS modernes
    // !window.MSStream exclut les vieux Windows Phone qui faisaient
    // semblant d'être iOS (sécurité héritée)
    return /iPhone|iPad|iPod/.test(ua) && !window.MSStream
  }

  // -------- Affichage --------

  // Affiche le bouton en retirant l'attribut HTML [hidden]
  show() {
    this.element.hidden = false
  }

  // Masque le bouton en posant l'attribut HTML [hidden]
  hide() {
    this.element.hidden = true
  }
}
