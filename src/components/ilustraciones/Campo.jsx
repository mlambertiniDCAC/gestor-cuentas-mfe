import { useId } from "react";
import PropTypes from "prop-types";

export const VACA_ANCHO = 192;
export const VACA_ALTO = 87;

const Vaca = () => (
  <g fill="#5A94B9">
    <path d="M162.785 2C176.785 1 184.785 9 185.785 23L187.785 61C187.785 67 191.785 70 191.785 75C191.785 80 188.785 83 184.785 84C182.785 80 181.785 76 183.785 71C184.785 68 183.785 64 183.785 60L181.785 26C180.785 15 175.785 9 166.785 9L162.785 2Z" />
    <path d="M53.7846 3C58.7846 0 66.7846 0 76.7846 0H159.785C172.785 0 178.785 7 178.785 20L177.785 50C176.785 59 174.785 67 174.785 76L175.785 87H163.785V69L161.785 55L155.785 56L152.785 72V87H141.785L142.785 70L140.785 58C123.785 61 104.785 61 89.7846 57L85.7846 71V87H74.7846L75.7846 67L73.7846 56L66.7846 54L63.7846 71V87H51.7846L53.7846 67L51.7846 50C45.7846 46 42.7846 46 38.7846 50L32.7846 60C30.7846 64 25.7846 66 19.7846 66L4.78461 64C0.78461 63 -1.21539 59 0.78461 54L6.78461 42C9.78461 36 14.7846 32 19.7846 30C15.7846 27 13.7846 23 13.7846 19C19.7846 17 26.7846 20 30.7846 25C37.7846 24 41.7846 19 44.7846 13C47.7846 8 49.7846 5 53.7846 3Z" />
  </g>
);

const Alambrado = ({ alambre, conVaca }) => (
  <>
    <g stroke={`url(#${alambre})`} strokeWidth="2">
      <line x1="0" y1="12" x2="720" y2="12" />
      <line x1="0" y1="28" x2="720" y2="28" />
      <line x1="0" y1="44" x2="720" y2="44" />
      <line x1="0" y1="54" x2="720" y2="54" />
    </g>
    <g stroke="#75A5C4" strokeWidth="4" strokeLinecap="round">
      <line x1="24" y1="54" x2="24" y2="0" />
      <line x1="96" y1="54" x2="96" y2="0" />
      <line x1="168" y1="54" x2="168" y2="0" />
      <line x1="552" y1="54" x2="552" y2="0" />
      <line x1="624" y1="54" x2="624" y2="0" />
      <line x1="696" y1="54" x2="696" y2="0" />
    </g>
    {conVaca && (
      <g transform="translate(569 8) scale(0.529)">
        <Vaca />
      </g>
    )}
    <g stroke="#8CC171" strokeWidth="2.5" strokeLinecap="round">
      <path d="M60 54 C59 44.0 55.5 40.0 51 37.6" />
      <path d="M60 54 C61.5 43.0 61 37.0 59.5 34" />
      <path d="M60 54 C61 44.0 64.5 40.0 69 37.6" />
      <path d="M132 54 C131 46.5 127.5 43.5 123 41.7" />
      <path d="M132 54 C133.5 45.75 133 41.25 131.5 39" />
      <path d="M132 54 C133 46.5 136.5 43.5 141 41.7" />
      <path d="M588 54 C587 45.0 583.5 41.4 579 39.24" />
      <path d="M588 54 C589.5 44.1 589 38.7 587.5 36" />
      <path d="M588 54 C589 45.0 592.5 41.4 597 39.24" />
      <path d="M660 54 C659 47.5 655.5 44.9 651 43.34" />
      <path d="M660 54 C661.5 46.85 661 42.95 659.5 41" />
      <path d="M660 54 C661 47.5 664.5 44.9 669 43.34" />
    </g>
  </>
);

Alambrado.propTypes = {
  alambre: PropTypes.string.isRequired,
  conVaca: PropTypes.bool,
};

const Panel = ({ sombra }) => (
  <>
    <g filter={`url(#${sombra})`}>
      <rect
        width="380"
        height="210"
        rx="22"
        fill="#FFFFFF"
        stroke="#BFD5E4"
        strokeWidth="1.5"
      />
    </g>
    <rect x="34" y="32" width="38" height="38" rx="11" fill="#EAF2F6" />
    <rect x="43" y="44" width="19" height="13" rx="3.5" fill="#3179A7" />
    <circle cx="58.5" cy="50.5" r="2.2" fill="#FFFFFF" />
    <rect x="84" y="38" width="106" height="9" rx="4.5" fill="#D2D2D2" />
    <rect x="84" y="55" width="66" height="7" rx="3.5" fill="#E0E0E0" />

    <rect x="34" y="100" width="94" height="9" rx="4.5" fill="#E0E0E0" />
    <rect x="34" y="120" width="206" height="24" rx="8" fill="#3179A7" />

    <g fill="#D2D2D2">
      <rect x="34" y="172" width="28" height="7" rx="3.5" />
      <rect x="70" y="172" width="28" height="7" rx="3.5" />
      <rect x="106" y="172" width="28" height="7" rx="3.5" />
      <rect x="142" y="172" width="28" height="7" rx="3.5" />
    </g>
    <rect x="270" y="164" width="76" height="24" rx="12" fill="#EEF6EA" />
    <circle cx="286" cy="176" r="4.5" fill="#54A22B" />
    <rect x="298" y="173" width="32" height="6" rx="3" fill="#B0D49D" />
  </>
);

Panel.propTypes = { sombra: PropTypes.string.isRequired };

const DegradeDelAlambre = ({ id }) => (
  <linearGradient
    id={id}
    gradientUnits="userSpaceOnUse"
    x1="0"
    y1="0"
    x2="720"
    y2="0"
  >
    <stop offset="0" stopColor="#A0C1D7" stopOpacity="0" />
    <stop offset="0.12" stopColor="#A0C1D7" stopOpacity="1" />
    <stop offset="0.88" stopColor="#A0C1D7" stopOpacity="1" />
    <stop offset="1" stopColor="#A0C1D7" stopOpacity="0" />
  </linearGradient>
);

DegradeDelAlambre.propTypes = { id: PropTypes.string.isRequired };

const SombraDelPanel = ({ id }) => (
  <filter id={id} x="-25%" y="-25%" width="150%" height="170%">
    <feDropShadow
      dx="0"
      dy="16"
      stdDeviation="20"
      floodColor="#1B435C"
      floodOpacity="0.16"
    />
  </filter>
);

SombraDelPanel.propTypes = { id: PropTypes.string.isRequired };

export const CampoConCuenta = ({ titulo = "Tu cuenta, en el campo" }) => {
  const base = useId();
  const alambre = `${base}-alambre`;
  const luz = `${base}-luz`;
  const sombra = `${base}-sombra`;

  return (
    <svg
      viewBox="0 0 720 300"
      fill="none"
      role="img"
      aria-label={titulo}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <DegradeDelAlambre id={alambre} />
        <SombraDelPanel id={sombra} />
        <radialGradient id={luz}>
          <stop offset="0" stopColor="#8ECDEC" stopOpacity="0.4" />
          <stop offset="0.55" stopColor="#B7DEF0" stopOpacity="0.18" />
          <stop offset="1" stopColor="#B7DEF0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="360" cy="150" rx="300" ry="160" fill={`url(#${luz})`} />

      <g transform="translate(0 184)">
        <Alambrado alambre={alambre} conVaca />
      </g>

      <path
        d="M44 198 C44 92 110 48 206 52"
        stroke="#94CEE9"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="1 9"
      />
      <circle cx="44" cy="198" r="7" fill="#94CEE9" />
      <circle cx="600" cy="68" r="9" fill="#94CEE9" opacity="0.85" />
      <circle cx="648" cy="128" r="5" fill="#B7DEF0" />

      <g transform="translate(170 46)">
        <Panel sombra={sombra} />
      </g>

      <g stroke="#76B555" strokeWidth="3" strokeLinecap="round">
        <path d="M236 272 C235 257.0 230.5 251.0 225 247.4" />
        <path d="M236 272 C237.5 255.5 237 246.5 235.5 242" />
        <path d="M236 272 C237 257.0 241.5 251.0 247 247.4" />
        <path d="M486 272 C485 259.0 480.5 253.8 475 250.68" />
        <path d="M486 272 C487.5 257.7 487 249.9 485.5 246" />
        <path d="M486 272 C487 259.0 491.5 253.8 497 250.68" />
      </g>
    </svg>
  );
};

CampoConCuenta.propTypes = { titulo: PropTypes.string };

export const PanelDeCuenta = ({ titulo = "Tu cuenta CVU" }) => {
  const sombra = `${useId()}-sombra`;

  return (
    <svg
      viewBox="-16 -16 412 258"
      fill="none"
      role="img"
      aria-label={titulo}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <SombraDelPanel id={sombra} />
      </defs>
      <Panel sombra={sombra} />
    </svg>
  );
};

PanelDeCuenta.propTypes = { titulo: PropTypes.string };

export const FranjaDeAlambrado = () => {
  const alambre = `${useId()}-alambre`;

  return (
    <svg
      viewBox="0 0 720 76"
      fill="none"
      role="presentation"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <DegradeDelAlambre id={alambre} />
      </defs>
      <Alambrado alambre={alambre} />
    </svg>
  );
};

export const VacaAngus = ({ titulo = "Vaca" }) => (
  <svg
    viewBox={`0 0 ${VACA_ANCHO} ${VACA_ALTO}`}
    fill="none"
    role="img"
    aria-label={titulo}
    xmlns="http://www.w3.org/2000/svg"
  >
    <Vaca />
  </svg>
);

VacaAngus.propTypes = { titulo: PropTypes.string };
