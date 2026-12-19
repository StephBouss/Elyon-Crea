import { FileText, Image as ImageIcon, UploadCloud, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { FICHIER_TAILLE_MAX, FICHIERS_MAX, TYPES_FICHIERS } from "@/lib/audit/schema";
import { cn } from "@/lib/utils";

const TOUS = TYPES_FICHIERS.join(",");
const taille = (octets: number) =>
  octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;

type Props = { fichiers: File[]; onChange: (fichiers: File[]) => void; desactive?: boolean };

/** Glisser-déposer + boutons. Chaque fichier est contrôlé avant d'être ajouté (type, taille, nombre). */
export function FilePicker({ fichiers, onChange, desactive }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [survol, setSurvol] = useState(false);
  const idAide = useId();

  const ajouter = (liste: FileList | null) => {
    if (!liste) return;
    const nouveaux: File[] = [];
    let message: string | null = null;
    for (const f of Array.from(liste)) {
      if (!(TYPES_FICHIERS as readonly string[]).includes(f.type)) message = "Formats acceptés : PNG, JPG, WebP ou PDF.";
      else if (f.size > FICHIER_TAILLE_MAX) message = "10 Mo maximum par fichier.";
      else if (fichiers.length + nouveaux.length >= FICHIERS_MAX) message = `${FICHIERS_MAX} fichiers maximum.`;
      else nouveaux.push(f);
    }
    setErreur(message);
    if (nouveaux.length) onChange([...fichiers, ...nouveaux]);
  };

  const ouvrir = (accept: string) => {
    if (!input.current) return;
    input.current.accept = accept;
    input.current.click();
  };

  const bouton = "inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-full border border-line px-5 font-display text-[0.9375rem] font-semibold text-ink transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div>
      <input
        ref={input}
        type="file"
        multiple
        accept={TOUS}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        disabled={desactive}
        onChange={(e) => { ajouter(e.target.files); e.target.value = ""; }}
      />
      <button
        type="button"
        disabled={desactive}
        aria-describedby={idAide}
        onClick={() => ouvrir(TOUS)}
        onDragOver={(e) => { e.preventDefault(); setSurvol(true); }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => { e.preventDefault(); setSurvol(false); ajouter(e.dataTransfer.files); }}
        className={cn(
          "group flex w-full flex-col items-center gap-1 rounded-md border border-dashed px-4 py-8 text-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 md:py-10",
          survol ? "border-accent bg-accent/10" : "border-ink-muted/30 bg-deep-2/60 hover:border-accent hover:bg-accent/5",
        )}
      >
        <span aria-hidden className="mb-2 grid size-12 place-items-center rounded-full border border-accent/40 bg-raised text-accent shadow-[0_0_24px_-6px_var(--color-cyan)] transition-transform duration-300 group-hover:-translate-y-0.5">
          <UploadCloud size={22} strokeWidth={1.75} />
        </span>
        <span className="font-display text-base font-semibold text-ink">Glissez-déposez vos fichiers ici</span>
        <span className="text-base text-ink-muted">ou cliquez pour parcourir</span>
      </button>
      <p id={idAide} className="mt-2 text-sm text-ink-muted">
        PNG, JPG, WebP ou PDF · {FICHIERS_MAX} fichiers maximum · 10 Mo par fichier
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button type="button" className={bouton} disabled={desactive} onClick={() => ouvrir("image/png,image/jpeg,image/webp")}>
          <ImageIcon aria-hidden size={18} strokeWidth={1.75} className="shrink-0" /> Ajouter une image
        </button>
        <button type="button" className={bouton} disabled={desactive} onClick={() => ouvrir("application/pdf")}>
          <FileText aria-hidden size={18} strokeWidth={1.75} className="shrink-0" /> Ajouter un document
        </button>
      </div>
      <p aria-live="polite" className="mt-2 text-[0.9375rem] font-medium text-destructive empty:hidden">{erreur}</p>
      {fichiers.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Fichiers joints">
          {fichiers.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex max-w-full min-w-0 items-center gap-2 rounded-md border border-line bg-deep-2 ps-3">
              {f.type === "application/pdf"
                ? <FileText aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-accent" />
                : <ImageIcon aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-accent" />}
              <span className="min-w-0 flex-1 break-all py-2 text-base text-ink">{f.name}</span>
              <span className="shrink-0 text-sm whitespace-nowrap text-ink-muted">{taille(f.size)}</span>
              <button
                type="button"
                disabled={desactive}
                aria-label={`Retirer ${f.name}`}
                onClick={() => { setErreur(null); onChange(fichiers.filter((_, j) => j !== i)); }}
                className="grid size-11 shrink-0 place-items-center rounded-md text-ink-muted transition-colors hover:text-magenta-text-dark focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <X aria-hidden size={18} strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
