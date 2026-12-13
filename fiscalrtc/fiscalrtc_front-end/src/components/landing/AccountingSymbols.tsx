import React from 'react';

/**
 * Símbolo Oficial fiscalRTC — Monograma de Trave Contínua (Ligadura Superior Arquitetônica)
 */
export function CaduceusMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 13H58L54.5 17.2H34.25V49H29.75V17.2H6V13Z" fill="#D4A843" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 20H19.5L24 24.5V31.5L19.8 35.5L25 49H20L15.4 36.2H10.5V49H6V20ZM10.5 24V32.4H17.8L19.6 30.6V25.8L17.8 24H10.5Z"
        fill="#F4F1EA"
      />
      <path
        d="M43.5 20H53.5L58 24.5V29.5H53.5V25.8L51.5 24H45.8L43.8 25.8V43.2L45.8 45H51.5L53.5 43.2V39.5H58V44.5L53.5 49H43.5L39 44.5V24.5L43.5 20Z"
        fill="#F4F1EA"
      />
      <rect x="6" y="52" width="52" height="2" fill="#D4A843" fillOpacity="0.45" />
    </svg>
  );
}

/**
 * Grafia Vetorial Oficial "RTC" (a mesma fonte chanfrada e o mesmo T de trave contínua da logo)
 */
export function RTCWordmarkGlyph({
  className = 'w-[26px] h-[18px]',
  letterColor = '#F4F1EA',
  beamColor = '#D4A843',
}: {
  className?: string;
  letterColor?: string;
  beamColor?: string;
}) {
  return (
    <svg
      viewBox="6 13 52 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RTC"
    >
      <path d="M6 13H58L54.5 17.2H34.25V49H29.75V17.2H6V13Z" fill={beamColor} />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 20H19.5L24 24.5V31.5L19.8 35.5L25 49H20L15.4 36.2H10.5V49H6V20ZM10.5 24V32.4H17.8L19.6 30.6V25.8L17.8 24H10.5Z"
        fill={letterColor}
      />
      <path
        d="M43.5 20H53.5L58 24.5V29.5H53.5V25.8L51.5 24H45.8L43.8 25.8V43.2L45.8 45H51.5L53.5 43.2V39.5H58V44.5L53.5 49H43.5L39 44.5V24.5L43.5 20Z"
        fill={letterColor}
      />
    </svg>
  );
}

/**
 * Selo notarial geométrico de 8 pontas (referência a registro contábil / autenticação fiscal)
 */
export function NotarySealMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2L14.8 4.8L18.8 4.8L18.8 8.8L21.6 11.6L18.8 14.4L18.8 18.4L14.8 18.4L12 21.2L9.2 18.4L5.2 18.4L5.2 14.4L2.4 11.6L5.2 8.8L5.2 4.8L9.2 4.8L12 2Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11.6" r="3.4" stroke="#0ECB81" strokeWidth="1.3" />
    </svg>
  );
}

/**
 * Cantoneira técnica de blueprint / livro-razão para enquadramento de cards editoriais
 */
export function BlueprintCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t border-l border-[#C8B282]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t border-r border-[#C8B282]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#C8B282]/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#C8B282]/45"
      />
    </>
  );
}
