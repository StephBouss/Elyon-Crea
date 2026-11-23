import { Link2, X } from "lucide-react";
import { LIENS_MAX } from "@/lib/audit/schema";

type Props = {
  liens: string[];
  erreurs?: (string | undefined)[];
  onChange: (liens: string[]) => void;
  onBlur?: () => void;
  desactive?: boolean;
  classeChamp: string;
};

export function LinksInput({ liens, erreurs = [], onChange, onBlur, desactive, classeChamp }: Props) {
  return (
    <div>
      {liens.length > 0 && (
        <ul className="mb-3 space-y-3">
          {liens.map((lien, i) => {
            const id = `lien-${i}`;
            const erreur = erreurs[i];
            return (
              <li key={i}>
                <label htmlFor={id} className="sr-only">Lien web {i + 1}</label>
                <div className="flex items-start gap-2">
                  <input
                    id={id}
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="https://"
                    value={lien}
                    disabled={desactive}
                    aria-invalid={erreur ? true : undefined}
                    aria-describedby={erreur ? `${id}-erreur` : undefined}
                    onChange={(e) => onChange(liens.map((l, j) => (j === i ? e.target.value : l)))}
                    onBlur={onBlur}
                    className={classeChamp}
                  />
                  <button
                    type="button"
                    disabled={desactive}
                    aria-label={`Retirer le lien ${i + 1}`}
                    onClick={() => onChange(liens.filter((_, j) => j !== i))}
                    className="grid size-12 shrink-0 place-items-center rounded-[12px] border border-line text-ash hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <X aria-hidden size={18} />
                  </button>
                </div>
                {erreur && <p id={`${id}-erreur`} className="mt-1 text-sm text-destructive">{erreur}</p>}
              </li>
            );
          })}
        </ul>
      )}
      {liens.length < LIENS_MAX && (
        <button
          type="button"
          disabled={desactive}
          onClick={() => onChange([...liens, ""])}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[12px] border border-line px-4 text-base text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
        >
          <Link2 aria-hidden size={18} className="text-accent" /> Coller un lien web
        </button>
      )}
    </div>
  );
}
