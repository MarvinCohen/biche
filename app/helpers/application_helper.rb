module ApplicationHelper
  # Génère un QR code SVG inline pour un texte donné (code de carte cadeau, URL…)
  # Utilisable dans les vues ET les emails (SVG inline, pas besoin d'image externe)
  def qr_code_svg(texte, taille: 3)
    qr = RQRCode::QRCode.new(texte)
    # as_svg retourne un SVG inline — couleur noire sur fond transparent
    qr.as_svg(
      offset:          0,
      color:           '2e2926',   # Brun foncé de la charte Biche.
      shape_rendering: 'crispEdges',
      module_size:     taille,
      standalone:      true
    ).html_safe
  end

  # ============================================================
  # optimized_image_url
  # ------------------------------------------------------------
  # Construit l'URL d'une image Active Storage en :
  #   - PROD (service Cloudinary) : URL DIRECTE vers le CDN Cloudinary, avec
  #     transformations à la volée (auto-format WebP/AVIF, auto-qualité,
  #     resize). On évite ainsi le détour par Rails (/rails/active_storage/
  #     blobs/redirect/...) qui ajoute un 302 = ~300ms par image.
  #   - DEV (service Disk) : on retombe sur url_for() classique d'Active
  #     Storage, qui sert le fichier local.
  #
  # Pourquoi ce helper :
  #   Sur la galerie, chaque <img> faisait 2 round-trips (Rails → Cloudinary).
  #   Les photos s'affichaient une à une au hard-refresh. En passant par les
  #   URLs Cloudinary directes, le navigateur les télécharge en parallèle
  #   sur HTTP/2 et le CDN renvoie une version optimisée (WebP/AVIF) bien
  #   plus légère que le JPG d'origine.
  #
  # Paramètres :
  #   - attachment : un ActiveStorage::Attached (ex: photo.image)
  #   - width / height : taille cible en pixels (resize côté Cloudinary)
  #   - crop : "fill" (par défaut) recadre, "limit" garde les proportions
  # ============================================================
  def optimized_image_url(attachment, width: nil, height: nil, crop: "fill")
    return nil unless attachment&.attached?

    blob = attachment.blob

    # En dev (service :local) ou si la gem Cloudinary n'est pas chargée,
    # on utilise l'URL Active Storage standard (sert le fichier disque).
    return url_for(attachment) unless blob.service_name.to_s == "cloudinary" && defined?(Cloudinary)

    # Construction de l'URL directe Cloudinary.
    # - fetch_format: "auto" → WebP/AVIF selon le navigateur, fallback JPG
    # - quality:      "auto" → Cloudinary choisit la meilleure compression
    # - secure:       true   → URL en https
    options = {
      resource_type: "image",
      fetch_format: "auto",
      quality:      "auto",
      secure:       true
    }
    options[:width]  = width  if width
    options[:height] = height if height
    options[:crop]   = crop   if width || height

    # blob.key = identifiant unique du fichier dans Cloudinary (public_id)
    Cloudinary::Utils.cloudinary_url(blob.key, options)
  end
end
