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

  const bouton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-[12px] border border-line px-4 text-base text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";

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
          "flex w-full flex-col items-center gap-2 rounded-[12px] border border-dashed px-4 py-8 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          survol ? "border-accent" : "border-line hover:border-accent",
        )}
      >
        <UploadCloud aria-hidden size={28} className="text-accent" />
        <span className="text-base text-ink">Glissez-déposez vos fichiers ici</span>
        <span className="text-base text-ash">ou cliquez pour parcourir</span>
      </button>
      <p id={idAide} className="mt-2 text-sm text-ash">
        PNG, JPG, WebP ou PDF · {FICHIERS_MAX} fichiers maximum · 10 Mo par fichier
      </p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button type="button" className={bouton} disabled={desactive} onClick={() => ouvrir("image/png,image/jpeg,image/webp")}>
          <ImageIcon aria-hidden size={18} className="text-accent" /> Ajouter une image
        </button>
        <button type="button" className={bouton} disabled={desactive} onClick={() => ouvrir("application/pdf")}>
          <FileText aria-hidden size={18} className="text-accent" /> Ajouter un document
        </button>
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-destructive empty:hidden">{erreur}</p>
      {fichiers.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label="Fichiers joints">
          {fichiers.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex min-w-0 items-center gap-3 rounded-[12px] border border-line ps-4">
              <span className="min-w-0 flex-1 break-all py-2 text-base text-ink">{f.name}</span>
              <span className="shrink-0 text-sm whitespace-nowrap text-ash">{taille(f.size)}</span>
              <button
                type="button"
                disabled={desactive}
                aria-label={`Retirer ${f.name}`}
                onClick={() => { setErreur(null); onChange(fichiers.filter((_, j) => j !== i)); }}
                className="grid size-11 shrink-0 place-items-center rounded-[12px] text-ash hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <X aria-hidden size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
