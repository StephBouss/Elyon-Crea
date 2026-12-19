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
                <div className="flex min-w-0 items-start gap-2">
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
                    className="grid size-12 shrink-0 place-items-center rounded-sm border border-line bg-deep-2 text-ink-muted transition-colors hover:border-ink-muted/40 hover:text-magenta-text-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X aria-hidden size={18} strokeWidth={1.75} />
                  </button>
                </div>
                {erreur && <p id={`${id}-erreur`} className="mt-2 text-[0.9375rem] font-medium text-destructive">{erreur}</p>}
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
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line px-5 font-display text-[0.9375rem] font-semibold text-ink transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Link2 aria-hidden size={18} strokeWidth={1.75} className="shrink-0" /> Coller un lien web
        </button>
      )}
    </div>
  );
}
