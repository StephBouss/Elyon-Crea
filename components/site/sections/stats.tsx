import { Counter } from "@/components/site/motion/counter";
import { Reveal } from "@/components/site/motion/reveal";
import { CHIFFRES } from "@/lib/content/static";
import { A_CONFIRMER } from "@/lib/site-config";

/** Chiffres clés : quatre nombres géants, sans carte ni séparateur. */
export function Stats() {
  return (
    <section aria-label="Chiffres clés" className="bg-canvas py-24 md:py-32 lg:py-40">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <Reveal
          as="ul"
          stagger={0.12}
          className="grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4"
        >
          {CHIFFRES.map((chiffre) => (
            <li key={chiffre.label} className="min-w-0">
              {chiffre.valeur === null ? (
                // Valeur non fournie : jamais de chiffre inventé.
                // Plus petit sur mobile : la mention tient sur une ligne dans une demi-colonne de 360 px.
                <span className="block font-display text-lg whitespace-nowrap text-ash md:text-subheading">{A_CONFIRMER}</span>
              ) : (
                <Counter
                  to={chiffre.valeur}
                  prefixe={chiffre.prefixe}
                  suffixe={chiffre.suffixe}
                  className="text-heading-lg block text-ink"
                />
              )}
              <p className="text-label mt-3 text-accent">{chiffre.label}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
