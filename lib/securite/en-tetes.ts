/**
 * En-têtes de sécurité HTTP envoyés sur toutes les routes (voir `next.config.ts`).
 * HSTS n'y figure pas : Vercel l'ajoute déjà sur les domaines en HTTPS.
 */

type Options = { production: boolean };

const SUPABASE = "https://*.supabase.co";
const SUPABASE_TEMPS_REEL = "wss://*.supabase.co";

/**
 * Politique de sécurité du contenu.
 * `'unsafe-inline'` reste nécessaire pour les scripts : Next.js injecte des scripts en ligne
 * (données d'hydratation) et un nonce obligerait à rendre chaque page à la demande, ce qui
 * supprimerait la pré-génération des pages publiques. Idem pour les styles en ligne (React, GSAP).
 * `'unsafe-eval'` n'est autorisé qu'en développement (outils de React et du rechargement à chaud).
 */
export function contentSecurityPolicy({ production }: Options): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(production ? [] : ["'unsafe-eval'"])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", SUPABASE],
    "font-src": ["'self'"],
    "connect-src": ["'self'", SUPABASE, SUPABASE_TEMPS_REEL, ...(production ? [] : ["ws:"])],
    "media-src": ["'self'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "frame-src": ["'none'"],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "object-src": ["'none'"],
  };
  return Object.entries(directives)
    .map(([nom, valeurs]) => [nom, ...valeurs].join(" "))
    .join("; ");
}

export function enTetesSecurite(options: Options): { key: string; value: string }[] {
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
  ];
}
