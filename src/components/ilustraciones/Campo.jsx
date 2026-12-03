import { useId } from "react";
import PropTypes from "prop-types";

const Alambrado = ({ alambre }) => (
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

Alambrado.propTypes = { alambre: PropTypes.string.isRequired };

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
        <Alambrado alambre={alambre} />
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
