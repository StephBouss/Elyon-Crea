"use client";

import { useEffect, useRef, useState } from "react";
import type { Places } from "@/lib/content/types";
import { mapPlaces } from "@/lib/content/mappers";
import type { Database } from "@/lib/supabase/types";

type LignePlaces = Database["public"]["Tables"]["places"]["Row"];

export function PlacesRestantes({ initial }: { initial: Places }) {
  const [places, setPlaces] = useState<Places | null>(initial);
  const bloc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let actif = true;
    let quitter: (() => void) | undefined;
    let observateur: IntersectionObserver | undefined;
    async function ecouter() {
      const { createSupabaseBrowserClient } = await import("@/lib/supabase/browser");
      if (!actif) return;
      const client = createSupabaseBrowserClient();
      let revision = 0;
      const canal = client.channel("places-accueil")
        .on<LignePlaces>("postgres_changes", { event: "*", schema: "public", table: "places" }, (event) => {
          if (!actif) return;
          revision++;
          setPlaces(event.eventType === "DELETE" ? null : mapPlaces(event.new));
        })
        .subscribe(async (statut) => {
          if (!actif) return;
          if (statut !== "SUBSCRIBED") {
            revision++;
            setPlaces(null);
            return;
          }
          // Rattrape les changements survenus entre le rendu serveur et l’abonnement.
          const avant = revision;
          const { data, error } = await client.from("places").select("*").eq("id", 1).maybeSingle();
          if (actif && avant === revision) setPlaces(error ? null : mapPlaces(data));
        });
      quitter = () => { void client.removeChannel(canal); };
    }
    const demarrer = () => { void ecouter().catch(() => { if (actif) setPlaces(null); }); };
    // Le client Supabase (~260 Ko) n’est chargé qu’à l’approche de la carte : il ne ralentit pas l’ouverture de la page.
    // En attendant, la valeur lue par le serveur reste affichée.
    if (bloc.current && "IntersectionObserver" in window) {
      observateur = new IntersectionObserver((entrees) => {
        if (entrees.some((e) => e.isIntersecting)) { observateur?.disconnect(); demarrer(); }
      }, { rootMargin: "600px 0px" });
      observateur.observe(bloc.current);
    } else demarrer();
    return () => { actif = false; observateur?.disconnect(); quitter?.(); };
  }, []);

  return (
    <div ref={bloc} className="mt-6 border-t border-line pt-5 text-sm text-ink" aria-live="polite">
      {places ? <>
        <p className="text-label text-magenta-text-dark">Places limitées ce mois-ci</p>
        {places.total > 0 && places.total <= 16 && (
          // Points pleins : places encore libres ; points vides : places déjà prises.
          <div className="mt-3 mb-2 flex flex-wrap justify-center gap-1.5" aria-hidden>{Array.from({ length: places.total }, (_, i) =>
            <i key={i} data-libre={i >= places.total - places.restantes}
              className="size-3.5 rounded-full border-[1.5px] border-magenta-dark data-[libre=true]:bg-magenta-dark" />)}</div>
        )}
        <p className="font-medium">{places.restantes === 0 ? "Complet ce mois-ci" : `${places.restantes} place${places.restantes > 1 ? "s disponibles" : " disponible"} sur ${places.total}`}</p>
      </> : <p className="text-ink-muted">Disponibilités sur demande</p>}
    </div>
  );
}
