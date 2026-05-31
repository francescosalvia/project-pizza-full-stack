interface PizzaOvenProps {
  size?: number;
}

export default function PizzaOvenAnimation({ size = 200 }: PizzaOvenProps) {
  const w = size;
  const h = size * 0.75;

  return (
    <div style={{ width: w, height: h, margin: "0 auto" }}>
      <style>{`
        .poa-pizza {
          animation: poa-slide 3.5s ease-in-out infinite;
        }
        @keyframes poa-slide {
          0% { transform: translateX(40px); }
          35%, 65% { transform: translateX(0px); }
          100% { transform: translateX(40px); }
        }
        .poa-flames {
          animation: poa-flicker 0.4s ease-in-out infinite alternate;
        }
        @keyframes poa-flicker {
          0% { opacity: 0.7; transform: scaleY(1); }
          100% { opacity: 1; transform: scaleY(1.15); }
        }
        .poa-glow {
          animation: poa-glow-pulse 1.5s ease-in-out infinite alternate;
        }
        @keyframes poa-glow-pulse {
          0% { opacity: 0.3; }
          100% { opacity: 0.6; }
        }
      `}</style>
      <svg viewBox="0 0 140 100" width={w} height={h} style={{ overflow: "visible" }}>
        {/* === FORNO (struttura in mattoni) === */}
        {/* Corpo forno - arco */}
        <rect x="10" y="20" width="90" height="70" rx="4" fill="#8B4513" />
        {/* Arco superiore */}
        <path d="M 15,55 L 15,30 Q 15,18 30,18 L 70,18 Q 85,18 85,30 L 85,55 Z" fill="#5c2e0a" />
        {/* Interno forno (nero/scuro con bagliore arancione) */}
        <path d="M 18,55 L 18,32 Q 18,22 32,22 L 68,22 Q 82,22 82,32 L 82,55 Z" fill="#1a0a00" />
        {/* Bagliore arancione interno */}
        <path d="M 18,55 L 18,32 Q 18,22 32,22 L 68,22 Q 82,22 82,32 L 82,55 Z" fill="#ff6600" className="poa-glow" />

        {/* Fiamme in alto dentro il forno */}
        <g className="poa-flames" style={{ transformOrigin: "50px 25px" }}>
          <ellipse cx="35" cy="26" rx="3" ry="5" fill="#ff4500" opacity="0.8" />
          <ellipse cx="45" cy="24" rx="2.5" ry="6" fill="#ff6600" opacity="0.7" />
          <ellipse cx="55" cy="25" rx="3" ry="5.5" fill="#ff4500" opacity="0.8" />
          <ellipse cx="65" cy="26" rx="2.5" ry="5" fill="#ff6600" opacity="0.7" />
          <ellipse cx="40" cy="25" rx="2" ry="4" fill="#ffcc00" opacity="0.6" />
          <ellipse cx="60" cy="24" rx="2" ry="4.5" fill="#ffcc00" opacity="0.6" />
        </g>

        {/* Piano del forno */}
        <rect x="15" y="55" width="75" height="5" rx="1" fill="#a0522d" />

        {/* Bordo apertura forno */}
        <path d="M 14,55 L 14,30 Q 14,16 30,16 L 70,16 Q 86,16 86,30 L 86,55" fill="none" stroke="#d2691e" strokeWidth="3" />
        {/* Mattoni decorativi */}
        <rect x="10" y="60" width="90" height="10" rx="2" fill="#a0522d" stroke="#8B4513" strokeWidth="0.5" />
        {/* Linee mattoni */}
        <line x1="25" y1="60" x2="25" y2="70" stroke="#8B4513" strokeWidth="0.8" />
        <line x1="40" y1="60" x2="40" y2="70" stroke="#8B4513" strokeWidth="0.8" />
        <line x1="55" y1="60" x2="55" y2="70" stroke="#8B4513" strokeWidth="0.8" />
        <line x1="70" y1="60" x2="70" y2="70" stroke="#8B4513" strokeWidth="0.8" />
        <line x1="85" y1="60" x2="85" y2="70" stroke="#8B4513" strokeWidth="0.8" />
        {/* Base forno */}
        <rect x="8" y="70" width="94" height="8" rx="2" fill="#654321" />

        {/* === PALA CON PIZZA (scivola dentro e fuori) === */}
        <g className="poa-pizza">
          {/* Manico pala */}
          <rect x="90" y="49" width="45" height="3" rx="1.5" fill="#d2a56e" stroke="#8B5E3C" strokeWidth="0.6" />
          {/* Pala (base piatta) */}
          <ellipse cx="88" cy="50.5" rx="14" ry="6" fill="#e8c87a" stroke="#c8903c" strokeWidth="0.8" />
          {/* Pizza sulla pala */}
          <ellipse cx="88" cy="50" rx="12" ry="5" fill="#e8a020" />
          <ellipse cx="88" cy="50" rx="11" ry="4.5" fill="#f5d976" />
          {/* Pomodoro */}
          <ellipse cx="88" cy="50" rx="9" ry="3.8" fill="#e74c3c" opacity="0.3" />
          {/* Mozzarella */}
          <ellipse cx="84" cy="48.5" rx="3" ry="1.2" fill="#fffde8" opacity="0.9" />
          <ellipse cx="91" cy="49" rx="2.8" ry="1.1" fill="#fffde8" opacity="0.85" />
          <ellipse cx="87" cy="52" rx="3" ry="1.1" fill="#fffde8" opacity="0.9" />
          {/* Pepperoni */}
          <ellipse cx="83" cy="49" rx="1.5" ry="0.8" fill="#c0392b" />
          <ellipse cx="90" cy="48.5" rx="1.3" ry="0.7" fill="#c0392b" />
          <ellipse cx="86" cy="51.5" rx="1.3" ry="0.7" fill="#c0392b" />
          <ellipse cx="93" cy="51" rx="1.2" ry="0.6" fill="#c0392b" />
          {/* Basilico */}
          <ellipse cx="88" cy="50" rx="1.5" ry="0.6" fill="#27ae60" transform="rotate(-15 88 50)" />
        </g>

        {/* Fumo che esce dal forno */}
        <g opacity="0.4">
          <ellipse cx="40" cy="12" rx="4" ry="2.5" fill="#ccc">
            <animate attributeName="cy" values="14;8;14" dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2.5s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="55" cy="10" rx="3.5" ry="2" fill="#ccc">
            <animate attributeName="cy" values="12;5;12" dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.3;0.05;0.3" dur="3s" repeatCount="indefinite" />
          </ellipse>
          <ellipse cx="65" cy="13" rx="3" ry="2" fill="#ccc">
            <animate attributeName="cy" values="13;7;13" dur="2.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.35;0.08;0.35" dur="2.8s" repeatCount="indefinite" />
          </ellipse>
        </g>
      </svg>
    </div>
  );
}
