type AvaliaLogoSize = "md" | "lg";

interface AvaliaLogoProps {
  size?: AvaliaLogoSize;
  className?: string;
}

interface AvaliaMarkProps {
  size?: number;
  className?: string;
}

/**
 * Símbolo oficial do Avalia (/avalia.png sem fundo) renderizado como máscara CSS,
 * herdando automaticamente a cor base do tema atual (claro ou escuro) via `currentColor`.
 */
export function AvaliaMark({ size = 24, className = "" }: AvaliaMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`.trim()}
      style={{
        width: size,
        height: size,
        WebkitMaskImage: "url('/avalia.png')",
        maskImage: "url('/avalia.png')",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}

const SIZE_STYLES: Record<AvaliaLogoSize, { wrapper: string }> = {
  md: {
    wrapper: "w-40 h-[60px] sm:w-44 sm:h-16",
  },
  lg: {
    wrapper: "w-44 h-16 sm:w-52 sm:h-[76px]",
  },
};

export function AvaliaLogo({ size = "md", className = "" }: AvaliaLogoProps) {
  const styles = SIZE_STYLES[size];

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${styles.wrapper} ${className}`.trim()}
    >
      <span
        role="img"
        aria-label="Logo Avalia"
        className="inline-block w-full h-full bg-primary"
        style={{
          WebkitMaskImage: "url('/logo_avalia.png')",
          maskImage: "url('/logo_avalia.png')",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
          WebkitMaskSize: "contain",
          maskSize: "contain",
        }}
      />
    </div>
  );
}
