import type { SilhouetteType } from '../types/museum';

interface Props {
  type: SilhouetteType;
  view?: 'side' | 'top' | 'front' | 'three-view';
  className?: string;
}

export function AircraftSilhouette({ type, view = 'three-view', className = '' }: Props) {
  const stroke = '#CBD5E1';
  const dim = '#64748B';
  const fill = 'rgba(59,130,246,0.12)';

  const renderTop = () => {
    switch (type) {
      case 'supersonic':
        return (
          <path
            d="M120 12 L125 48 L158 106 L160 116 L126 112 L124 126 L120 128 L116 126 L114 112 L80 116 L82 106 L115 48 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'stealth':
        return (
          <path
            d="M120 14 L132 38 L166 78 L158 92 L134 88 L142 114 L126 110 L120 100 L114 110 L98 114 L106 88 L82 92 L74 78 L108 38 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'fighter':
        return (
          <path
            d="M120 12 L128 42 L162 72 L160 84 L128 80 L127 98 L146 112 L144 120 L125 114 L120 122 L115 114 L96 120 L94 112 L113 98 L112 80 L80 84 L78 72 L112 42 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'bomber':
        return (
          <path
            d="M120 26 L186 80 L176 90 L146 78 L134 88 L120 76 L106 88 L94 78 L64 90 L54 80 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'biplane':
        return (
          <g fill={fill} stroke={stroke} strokeWidth="1.2">
            <rect x="64" y="42" width="112" height="22" rx="3" />
            <rect x="114" y="64" width="12" height="44" />
            <rect x="98" y="106" width="44" height="10" rx="2" />
            <line x1="88" y1="42" x2="88" y2="64" stroke={dim} strokeDasharray="3 2" />
            <line x1="152" y1="42" x2="152" y2="64" stroke={dim} strokeDasharray="3 2" />
          </g>
        );
      case 'helicopter':
        return (
          <g fill={fill} stroke={stroke} strokeWidth="1.2">
            <ellipse cx="120" cy="64" rx="10" ry="26" />
            <rect x="117" y="88" width="6" height="32" />
            <line x1="68" y1="64" x2="172" y2="64" stroke={stroke} strokeWidth="1.6" />
            <line x1="120" y1="12" x2="120" y2="116" stroke={stroke} strokeWidth="1.6" />
            <circle cx="120" cy="64" r="4" fill="#94A3B8" />
          </g>
        );
      case 'drone':
        return (
          <path
            d="M120 18 L126 38 L125 60 L194 64 L194 70 L125 72 L124 106 L142 120 L138 124 L120 112 L102 124 L98 120 L116 106 L115 72 L46 70 L46 64 L115 60 L114 38 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'turboprop':
        return (
          <path
            d="M120 18 L128 34 L128 54 L182 54 L182 66 L128 68 L127 104 L148 110 L146 118 L124 116 L120 124 L116 116 L94 118 L92 110 L113 104 L112 68 L58 66 L58 54 L112 54 L112 34 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'future':
        return (
          <g fill={fill} stroke={stroke} strokeWidth="1.2">
            <ellipse cx="120" cy="66" rx="11" ry="26" />
            <rect x="64" y="60" width="112" height="8" rx="3" />
            <circle cx="72" cy="54" r="9" />
            <circle cx="96" cy="54" r="9" />
            <circle cx="144" cy="54" r="9" />
            <circle cx="168" cy="54" r="9" />
            <circle cx="102" cy="96" r="8" />
            <circle cx="138" cy="96" r="8" />
          </g>
        );
      default:
        return (
          <path
            d="M120 14 L129 30 L129 58 L192 88 L190 95 L129 74 L129 108 L152 122 L149 128 L126 118 L120 126 L114 118 L91 128 L88 122 L111 108 L111 74 L50 95 L48 88 L111 58 L111 30 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
    }
  };

  const renderSide = () => {
    switch (type) {
      case 'supersonic':
        return (
          <path
            d="M14 54 L56 46 L160 44 L196 18 L206 18 L200 46 L214 50 L214 56 L176 58 L54 58 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'biplane':
        return (
          <g fill={fill} stroke={stroke} strokeWidth="1.2">
            <rect x="52" y="28" width="90" height="7" rx="2" />
            <rect x="58" y="54" width="84" height="7" rx="2" />
            <line x1="68" y1="35" x2="68" y2="54" />
            <line x1="126" y1="35" x2="126" y2="54" />
            <rect x="82" y="42" width="110" height="8" rx="2" />
            <rect x="184" y="26" width="10" height="24" />
          </g>
        );
      case 'helicopter':
        return (
          <g fill={fill} stroke={stroke} strokeWidth="1.2">
            <path d="M52 46 Q68 32 108 34 L124 44 L188 46 L198 28 L206 28 L198 52 L112 58 L58 58 Z" />
            <line x1="28" y1="26" x2="162" y2="26" strokeWidth="1.8" />
            <line x1="95" y1="26" x2="95" y2="34" />
            <line x1="60" y1="68" x2="120" y2="68" />
            <line x1="74" y1="58" x2="74" y2="68" />
            <line x1="108" y1="58" x2="108" y2="68" />
          </g>
        );
      case 'stealth':
      case 'fighter':
        return (
          <path
            d="M20 50 L62 40 L84 32 L106 34 L122 42 L176 42 L192 22 L204 22 L200 44 L212 48 L210 56 L58 56 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      case 'bomber':
        return (
          <path
            d="M26 52 Q84 36 146 42 L198 48 L194 56 L108 58 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
      default:
        return (
          <path
            d="M18 52 Q36 38 66 38 L168 38 L194 12 L206 12 L196 42 L212 48 L210 56 L156 58 L40 58 Q22 58 18 52 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.2"
          />
        );
    }
  };

  const renderFront = () => (
    <g fill={fill} stroke={stroke} strokeWidth="1.2">
      <line x1="16" y1="42" x2="184" y2="42" strokeWidth="1.6" />
      <circle cx="100" cy="40" r="14" />
      <line x1="100" y1="26" x2="100" y2="4" strokeWidth="1.5" />
      <circle cx="64" cy="49" r="5.5" />
      <circle cx="136" cy="49" r="5.5" />
      <line x1="68" y1="54" x2="68" y2="62" stroke={dim} />
      <line x1="132" y1="54" x2="132" y2="62" stroke={dim} />
    </g>
  );

  if (view === 'top') {
    return (
      <svg viewBox="0 0 240 140" className={className} role="img" aria-label="Aircraft top orthographic outline">
        {renderTop()}
      </svg>
    );
  }
  if (view === 'side') {
    return (
      <svg viewBox="0 0 230 80" className={className} role="img" aria-label="Aircraft side profile outline">
        {renderSide()}
      </svg>
    );
  }
  if (view === 'front') {
    return (
      <svg viewBox="0 0 200 72" className={className} role="img" aria-label="Aircraft front orthographic outline">
        {renderFront()}
      </svg>
    );
  }

  return (
    <div className={`blueprint-grid border border-slate-700/40 p-4 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 240 140" className="w-full max-w-[220px] h-32">
            {renderTop()}
          </svg>
          <span className="text-[11px] font-mono-tech text-slate-400 mt-1">PLANFORM / علوي</span>
        </div>
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 230 80" className="w-full max-w-[230px] h-32">
            <line x1="8" y1="62" x2="222" y2="62" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />
            {renderSide()}
          </svg>
          <span className="text-[11px] font-mono-tech text-slate-400 mt-1">PROFILE / جانبي</span>
        </div>
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 200 72" className="w-full max-w-[200px] h-32">
            <line x1="12" y1="62" x2="188" y2="62" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />
            {renderFront()}
          </svg>
          <span className="text-[11px] font-mono-tech text-slate-400 mt-1">FRONT / أمامي</span>
        </div>
      </div>
    </div>
  );
}
