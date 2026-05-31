interface PizzaBoxProps {
  size?: number;
}

export default function PizzaBoxAnimation({ size = 200 }: PizzaBoxProps) {
  const w = size;
  const h = size * 0.65;

  return (
    <div style={{ width: w, height: h, margin: "0 auto" }}>
      <style>{`
        .pba-lid {
          transform-origin: 10px 40px;
          animation: pba-lid 5s ease-in-out infinite;
        }
        @keyframes pba-lid {
          0%, 55% { transform: rotate(-75deg); }
          75%, 100% { transform: rotate(0deg); }
        }
        .pba-pizza {
          animation: pba-pizza 5s ease-in-out infinite;
        }
        @keyframes pba-pizza {
          0% { transform: translateX(60px); opacity: 0; }
          10% { transform: translateX(60px); opacity: 1; }
          40%, 100% { transform: translateX(0px); opacity: 1; }
        }
        .pba-check {
          transform-origin: 105px 15px;
          animation: pba-check 5s ease-in-out infinite;
        }
        @keyframes pba-check {
          0%, 78% { opacity: 0; transform: scale(0); }
          86% { opacity: 1; transform: scale(1.2); }
          92%, 100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
      <svg viewBox="0 0 130 75" width={w} height={h} style={{ overflow: "visible" }}>
        {/* === CARTONE BASE (orizzontale, rettangolare, vista laterale/prospettiva) === */}
        {/* Bordo posteriore */}
        <rect x="8" y="38" width="100" height="4" rx="1" fill="#7a4a1e" />
        {/* Fondo cartone */}
        <rect x="6" y="42" width="104" height="28" rx="2" fill="#c8903c" stroke="#7a4a1e" strokeWidth="1.2" />
        {/* Interno bianco del cartone */}
        <rect x="10" y="42" width="96" height="24" rx="1" fill="#faf3e6" />
        {/* Macchia di unto */}
        <ellipse cx="58" cy="55" rx="25" ry="8" fill="#f0e4c8" opacity="0.5" />
        {/* Linee piegatura cartone */}
        <line x1="6" y1="56" x2="10" y2="56" stroke="#7a4a1e" strokeWidth="0.5" opacity="0.4" />
        <line x1="106" y1="56" x2="110" y2="56" stroke="#7a4a1e" strokeWidth="0.5" opacity="0.4" />

        {/* === PIZZA (scivola dentro da destra) === */}
        <g className="pba-pizza">
          {/* Crosta */}
          <ellipse cx="58" cy="55" rx="30" ry="11" fill="#e8a020" />
          {/* Bordo crosta */}
          <ellipse cx="58" cy="55" rx="28" ry="10" fill="#f5d976" />
          {/* Pomodoro */}
          <ellipse cx="58" cy="55" rx="24" ry="8.5" fill="#e74c3c" opacity="0.3" />
          {/* Mozzarella */}
          <ellipse cx="48" cy="52" rx="5.5" ry="2.2" fill="#fffde8" opacity="0.9" />
          <ellipse cx="65" cy="53" rx="5" ry="2" fill="#fffde8" opacity="0.85" />
          <ellipse cx="55" cy="59" rx="5.5" ry="2" fill="#fffde8" opacity="0.9" />
          <ellipse cx="40" cy="56" rx="4" ry="1.8" fill="#fffde8" opacity="0.8" />
          <ellipse cx="72" cy="56" rx="4" ry="1.6" fill="#fffde8" opacity="0.8" />
          {/* Salame/pepperoni */}
          <ellipse cx="46" cy="53" rx="2.5" ry="1.4" fill="#c0392b" />
          <ellipse cx="63" cy="52" rx="2.2" ry="1.3" fill="#c0392b" />
          <ellipse cx="54" cy="58" rx="2.2" ry="1.3" fill="#c0392b" />
          <ellipse cx="70" cy="57" rx="2" ry="1.1" fill="#c0392b" />
          <ellipse cx="42" cy="57" rx="2" ry="1.1" fill="#c0392b" />
          <ellipse cx="77" cy="54" rx="1.8" ry="1" fill="#c0392b" />
          {/* Basilico */}
          <ellipse cx="58" cy="55" rx="2.5" ry="1" fill="#27ae60" transform="rotate(-20 58 55)" />
          <ellipse cx="50" cy="57" rx="2" ry="0.8" fill="#2ecc71" transform="rotate(15 50 57)" />
          <ellipse cx="66" cy="56" rx="1.8" ry="0.7" fill="#2ecc71" transform="rotate(-10 66 56)" />
        </g>

        {/* === COPERCHIO CARTONE (si chiude dall'alto, cardine sul bordo superiore) === */}
        <g className="pba-lid">
          {/* Coperchio */}
          <rect x="6" y="26" width="104" height="16" rx="2" fill="#d4a050" stroke="#7a4a1e" strokeWidth="1.2" />
          {/* Dettaglio superficie */}
          <rect x="10" y="28" width="96" height="12" rx="1" fill="#e6ba6e" />
          {/* Scritta PIZZA sul coperchio */}
          <circle cx="58" cy="34" r="4.5" fill="none" stroke="#7a4a1e" strokeWidth="0.6" opacity="0.4" />
          <text x="58" y="35.5" textAnchor="middle" fontSize="3.8" fill="#7a4a1e" opacity="0.5" fontWeight="bold">PIZZA</text>
          {/* Linguetta chiusura */}
          <rect x="48" y="40" width="20" height="3" rx="1" fill="#b8863a" stroke="#7a4a1e" strokeWidth="0.5" />
        </g>

        {/* === CHECK VERDE === */}
        <g className="pba-check">
          <circle cx="105" cy="15" r="9" fill="#52c41a" />
          <polyline points="100,15 103,18 110,12" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}
