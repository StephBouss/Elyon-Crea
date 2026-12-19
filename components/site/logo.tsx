import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  priority?: boolean;
  /** Fond sur lequel le logo est posé : couleur sur fond clair, blanc sur fond sombre (charte, § 2). */
  background?: "light" | "dark";
};

/** Fichiers SVG d’origine de la charte (décembre 2026), jamais redessinés. */
export const LOGO_SRC = {
  light: "/images/logos/elyon-crea-logo.svg",
  dark: "/images/logos/elyon-crea-logo-blanc.svg",
} as const;

export function Logo({ className, priority = false, background = "light" }: Props) {
  return (
    <Image
      src={LOGO_SRC[background]}
      alt="Elyon Créa"
      width={2236}
      height={589}
      preload={priority}
      className={cn("h-10 w-auto max-w-full md:h-12", className)}
    />
  );
}
