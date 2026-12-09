type AvaliaLogoSize = "md" | "lg";

interface AvaliaLogoProps {
  size?: AvaliaLogoSize;
  className?: string;
}

interface AvaliaMarkProps {
  size?: number;
  className?: string;
}

const BRAND = "var(--avalia-brand)";
const LIGHT = "var(--avalia-on-brand)";

/**
 * Símbolo do Avalia: a caixa d'água em meio corte (logo B3 do canvas), em vetor.
 * Já vem com o quadrado azul e os cantos arredondados: use direto, sem caixa em volta.
 * O viewBox corta o desenho pelo eixo da caixa d'água, então não precisa de clipPath.
 */
export function AvaliaMark({ size = 24, className = "" }: AvaliaMarkProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      className={`block shrink-0 ${className}`.trim()}
      style={{ borderRadius: "22%", overflow: "hidden" }}
    >
      <rect width="512" height="512" fill={BRAND} />
      <g transform="translate(-460.8,-18) scale(1.8)">
        <polygon points="164,27 348,27 469,124 43,124" fill={LIGHT} />
        <polygon points="48,131 464,131 316,254 196,254" fill={LIGHT} />
        <rect x="196" y="248" width="120" height="224" fill={LIGHT} />
        <ellipse cx="256" cy="472" rx="60" ry="12" fill={LIGHT} />
        <rect x="229" y="258" width="54" height="226" fill="#BFD3F5" />
        <rect x="205" y="258" width="5" height="222" fill={BRAND} />
        <rect x="215" y="258" width="5" height="222" fill={BRAND} />
        <rect x="297" y="258" width="5" height="222" fill={BRAND} />
        <rect x="307" y="258" width="5" height="222" fill={BRAND} />
        <polygon points="241.5,70 256,70 256,20 247.7,20" fill={BRAND} />
        <polygon points="256,70 270.5,70 264.3,20 256,20" fill={BRAND} />
        <polygon points="285.1,70 299.6,70 280.8,20 272.6,20" fill={BRAND} />
        <polygon points="314.2,70 328.7,70 297.4,20 289.1,20" fill={BRAND} />
        <polygon points="343.2,70 357.8,70 314,20 305.7,20" fill={BRAND} />
        <g stroke={BRAND} strokeWidth="6">
          <line x1="256" y1="125" x2="256" y2="22" />
          <line x1="298.9" y1="125" x2="273.1" y2="22" />
          <line x1="341.7" y1="125" x2="290.1" y2="22" />
          <line x1="384.6" y1="125" x2="307.2" y2="22" />
          <line x1="427.4" y1="125" x2="324.3" y2="22" />
          <line x1="256" y1="130" x2="256" y2="255" />
          <line x1="290.7" y1="130" x2="266" y2="255" />
          <line x1="325.3" y1="130" x2="276" y2="255" />
          <line x1="360" y1="130" x2="286" y2="255" />
          <line x1="394.7" y1="130" x2="296" y2="255" />
          <line x1="429.3" y1="130" x2="306" y2="255" />
        </g>
      </g>
    </svg>
  );
}

// Logo completo: símbolo B3 + nome "Avalia"
const SIZE_STYLES: Record<AvaliaLogoSize, { mark: number; text: string }> = {
  md: { mark: 48, text: "text-3xl" },
  lg: { mark: 56, text: "text-4xl" },
};

export function AvaliaLogo({ size = "md", className = "" }: AvaliaLogoProps) {
  const styles = SIZE_STYLES[size];

  return (
    <div role="img" aria-label="Logo Avalia" className={`flex items-center gap-3 ${className}`.trim()}>
      <AvaliaMark size={styles.mark} />
      <span className={`${styles.text} font-bold leading-none tracking-tight text-on-surface`}>Avalia</span>
    </div>
  );
}
