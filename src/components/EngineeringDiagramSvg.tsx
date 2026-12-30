import type { EngineeringDiagram } from '../types/museum';

export function EngineeringDiagramSvg({ type }: { type: EngineeringDiagram['diagramType'] }) {
  const s = '#CBD5E1';
  const a = '#60A5FA';
  const d = 'rgba(148,163,184,0.38)';

  switch (type) {
    case 'turbofan':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Turbofan engine schematic">
          <path d="M40 30 Q120 20 280 34 L300 44 L300 106 L280 116 Q120 130 40 120 Z" fill="rgba(15,23,42,0.7)" stroke={s} strokeWidth="1.2" />
          <path d="M88 52 L255 56 L290 66 L290 84 L255 94 L88 98 Z" fill="rgba(59,130,246,0.12)" stroke={a} strokeWidth="1.1" />
          {[56, 62, 68].map((x) => (
            <line key={x} x1={x} y1="34" x2={x} y2="116" stroke={s} strokeWidth="1.2" />
          ))}
          {[104, 114, 124, 134, 144, 154, 164].map((x) => (
            <line key={x} x1={x} y1="54" x2={x} y2="96" stroke={s} strokeWidth="1" />
          ))}
          <rect x="176" y="57" width="38" height="36" fill="rgba(248,113,113,0.16)" stroke="#94A3B8" strokeWidth="1" />
          {[226, 236, 246].map((x) => (
            <line key={x} x1={x} y1="56" x2={x} y2="94" stroke={a} strokeWidth="1.2" />
          ))}
          <line x1="20" y1="75" x2="338" y2="75" stroke={d} strokeDasharray="4 4" />
          <text x="54" y="138" fill="#94A3B8" fontSize="9" fontFamily="monospace">FAN</text>
          <text x="120" y="138" fill="#94A3B8" fontSize="9" fontFamily="monospace">COMPRESSOR</text>
          <text x="182" y="138" fill="#94A3B8" fontSize="9" fontFamily="monospace">CORE</text>
          <text x="236" y="138" fill="#94A3B8" fontSize="9" fontFamily="monospace">TURBINE</text>
        </svg>
      );
    case 'airfoil':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Supercritical airfoil schematic">
          <path d="M50 86 Q120 42 230 62 T318 82 Q240 94 140 96 Q70 98 50 86 Z" fill="rgba(59,130,246,0.18)" stroke={s} strokeWidth="1.4" />
          <line x1="42" y1="86" x2="326" y2="82" stroke={d} strokeDasharray="5 3" />
          <path d="M22 68 Q130 22 330 62" fill="none" stroke={a} strokeWidth="1" />
          <path d="M22 104 Q130 118 330 98" fill="none" stroke={s} strokeOpacity="0.45" strokeWidth="1" />
          <line x1="170" y1="54" x2="170" y2="20" stroke={a} strokeWidth="1.5" />
          <polygon points="170,15 166,24 174,24" fill={a} />
          <text x="180" y="25" fill="#CBD5E1" fontSize="9" fontFamily="monospace">LIFT</text>
          <text x="255" y="128" fill="#94A3B8" fontSize="9" fontFamily="monospace">CHORD LINE</text>
        </svg>
      );
    case 'fuselage':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Semi-monocoque fuselage cross-section">
          <circle cx="180" cy="75" r="52" fill="rgba(15,23,42,0.65)" stroke={s} strokeWidth="1.4" />
          <circle cx="180" cy="75" r="44" fill="none" stroke={d} strokeWidth="1" strokeDasharray="4 3" />
          <line x1="130" y1="86" x2="230" y2="86" stroke={a} strokeWidth="1.6" />
          <rect x="150" y="92" width="60" height="24" fill="rgba(59,130,246,0.12)" stroke={s} strokeWidth="1" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle key={deg} cx={180 + Math.cos(rad) * 48} cy={75 + Math.sin(rad) * 48} r="2" fill={s} />
            );
          })}
          <text x="150" y="70" fill="#CBD5E1" fontSize="9" fontFamily="monospace">CABIN DECK</text>
          <text x="154" y="108" fill="#94A3B8" fontSize="8" fontFamily="monospace">CARGO LD3</text>
        </svg>
      );
    case 'empennage':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Three-axis control surfaces">
          <path d="M55 82 L180 78 L280 28 L296 28 L282 78 L305 84 L300 94 L55 92 Z" fill="rgba(59,130,246,0.12)" stroke={s} strokeWidth="1.3" />
          <rect x="278" y="34" width="12" height="36" fill="rgba(96,165,250,0.3)" stroke={a} strokeWidth="1" />
          <rect x="210" y="88" width="52" height="8" fill="rgba(96,165,250,0.3)" stroke={a} strokeWidth="1" />
          <text x="206" y="26" fill="#CBD5E1" fontSize="9" fontFamily="monospace">RUDDER (YAW)</text>
          <text x="180" y="122" fill="#94A3B8" fontSize="9" fontFamily="monospace">ELEVATOR (PITCH)</text>
        </svg>
      );
    case 'cockpit':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Glass cockpit display layout">
          <rect x="34" y="28" width="292" height="94" rx="8" fill="rgba(15,23,42,0.8)" stroke={s} strokeWidth="1.2" />
          {[50, 108, 166, 224, 270].map((x, idx) => (
            <rect key={x} x={x} y={idx === 4 ? 46 : 44} width={idx === 4 ? 42 : 48} height="62" rx="3" fill="rgba(59,130,246,0.16)" stroke={a} strokeWidth="1" />
          ))}
          <text x="61" y="79" fill="#CBD5E1" fontSize="8" fontFamily="monospace">PFD</text>
          <text x="122" y="79" fill="#CBD5E1" fontSize="8" fontFamily="monospace">ND</text>
          <text x="174" y="79" fill="#CBD5E1" fontSize="8" fontFamily="monospace">EICAS</text>
          <text x="238" y="79" fill="#CBD5E1" fontSize="8" fontFamily="monospace">ND</text>
          <text x="281" y="79" fill="#CBD5E1" fontSize="8" fontFamily="monospace">PFD</text>
        </svg>
      );
    case 'landing-gear':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Oleo landing gear assembly">
          <rect x="168" y="18" width="24" height="58" fill="rgba(148,163,184,0.22)" stroke={s} strokeWidth="1.2" />
          <rect x="173" y="64" width="14" height="44" fill="rgba(59,130,246,0.2)" stroke={a} strokeWidth="1.2" />
          <line x1="126" y1="108" x2="234" y2="108" stroke={s} strokeWidth="2" />
          <circle cx="136" cy="108" r="22" fill="rgba(15,23,42,0.9)" stroke={s} strokeWidth="1.5" />
          <circle cx="224" cy="108" r="22" fill="rgba(15,23,42,0.9)" stroke={s} strokeWidth="1.5" />
          <text x="210" y="54" fill="#94A3B8" fontSize="9" fontFamily="monospace">OLEO STRUT</text>
        </svg>
      );
    case 'cabin':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Wide-body cabin cross-section">
          <ellipse cx="180" cy="76" rx="74" ry="56" fill="rgba(15,23,42,0.65)" stroke={s} strokeWidth="1.4" />
          <line x1="110" y1="88" x2="250" y2="88" stroke={s} strokeWidth="1.3" />
          {[126, 138, 162, 174, 186, 198, 222, 234].map((x) => (
            <rect key={x} x={x} y="70" width="8" height="16" rx="1" fill="rgba(59,130,246,0.28)" stroke={a} strokeWidth="0.9" />
          ))}
          <text x="148" y="54" fill="#CBD5E1" fontSize="8" fontFamily="monospace">2 – 4 – 2 CABIN</text>
          <text x="148" y="110" fill="#94A3B8" fontSize="8" fontFamily="monospace">DUAL LD3 HOLD</text>
        </svg>
      );
    case 'supersonic-inlet':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Supersonic shockwave inlet">
          <polygon points="44,75 110,56 110,94" fill="rgba(59,130,246,0.2)" stroke={s} strokeWidth="1.3" />
          <path d="M90 36 L300 44 L300 106 L90 114 Z" fill="none" stroke={s} strokeWidth="1.2" />
          <line x1="44" y1="75" x2="128" y2="30" stroke={a} strokeDasharray="4 3" />
          <line x1="44" y1="75" x2="128" y2="120" stroke={a} strokeDasharray="4 3" />
          <text x="150" y="79" fill="#CBD5E1" fontSize="9" fontFamily="monospace">SUBSONIC DIFFUSER</text>
        </svg>
      );
    case 'electric-propulsion':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Distributed electric propulsion">
          <rect x="44" y="64" width="272" height="22" rx="4" fill="rgba(59,130,246,0.14)" stroke={s} strokeWidth="1.2" />
          <rect x="146" y="42" width="68" height="66" rx="10" fill="rgba(15,23,42,0.85)" stroke={s} strokeWidth="1.2" />
          {[68, 98, 128, 232, 262, 292].map((x) => (
            <g key={x}>
              <rect x={x - 8} y="52" width="16" height="12" fill="rgba(96,165,250,0.28)" stroke={a} strokeWidth="1" />
              <line x1={x - 12} y1="48" x2={x + 12} y2="48" stroke={s} strokeWidth="1.4" />
            </g>
          ))}
          <text x="156" y="79" fill="#CBD5E1" fontSize="8" fontFamily="monospace">LH2 / BATT</text>
        </svg>
      );
    case 'biplane-structure':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="1903 biplane wire truss">
          <rect x="48" y="34" width="264" height="10" fill="rgba(148,163,184,0.2)" stroke={s} strokeWidth="1.2" />
          <rect x="48" y="104" width="264" height="10" fill="rgba(148,163,184,0.2)" stroke={s} strokeWidth="1.2" />
          {[76, 138, 222, 284].map((x) => (
            <line key={x} x1={x} y1="44" x2={x} y2="104" stroke={s} strokeWidth="1.6" />
          ))}
          <line x1="76" y1="44" x2="138" y2="104" stroke={a} strokeWidth="0.9" strokeDasharray="3 2" />
          <line x1="138" y1="44" x2="76" y2="104" stroke={a} strokeWidth="0.9" strokeDasharray="3 2" />
          <line x1="222" y1="44" x2="284" y2="104" stroke={a} strokeWidth="0.9" strokeDasharray="3 2" />
          <line x1="284" y1="44" x2="222" y2="104" stroke={a} strokeWidth="0.9" strokeDasharray="3 2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 360 150" className="w-full h-44" role="img" aria-label="Wing planform evolution">
          <g fill="rgba(59,130,246,0.14)" stroke={s} strokeWidth="1.1">
            <rect x="26" y="42" width="60" height="58" rx="2" />
            <polygon points="130,28 164,86 130,80 96,86" />
            <polygon points="218,32 248,108 188,108" />
            <polygon points="304,52 342,90 304,80 266,90" />
          </g>
          <text x="34" y="126" fill="#94A3B8" fontSize="8" fontFamily="monospace">1903</text>
          <text x="116" y="126" fill="#94A3B8" fontSize="8" fontFamily="monospace">SWEPT</text>
          <text x="206" y="126" fill="#94A3B8" fontSize="8" fontFamily="monospace">DELTA</text>
          <text x="292" y="126" fill="#94A3B8" fontSize="8" fontFamily="monospace">BWB</text>
        </svg>
      );
  }
}
