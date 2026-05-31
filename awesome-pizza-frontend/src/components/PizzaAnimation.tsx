import { useMemo } from "react";

const NUM_SLICES = 8;
const RADIUS = 46;
const CENTER = 50;
const ANGLE = 360 / NUM_SLICES;
const ANGLE_RAD = (ANGLE * Math.PI) / 180;

const END_X = CENTER + RADIUS * Math.cos(ANGLE_RAD - Math.PI / 2);
const END_Y = CENTER + RADIUS * Math.sin(ANGLE_RAD - Math.PI / 2);

interface PizzaAnimationProps {
  size?: number;
}

export default function PizzaAnimation({ size = 200 }: PizzaAnimationProps) {
  const { slices, css } = useMemo(() => {
    const slicesArr: { index: number; rotation: number }[] = [];
    let cssStr = "";

    for (let i = 0; i < NUM_SLICES; i++) {
      const rotation = i * ANGLE;
      slicesArr.push({ index: i, rotation });

      const appearStart = 5 + i * (75 / NUM_SLICES);
      const popTime = appearStart + 2;

      cssStr += `
        .pizza-slice-${i} {
          transform-origin: ${CENTER}px ${CENTER}px;
          opacity: 0;
          animation: pizza-anim-${i} 3.5s infinite cubic-bezier(0.25, 0.1, 0.25, 1);
        }
        @keyframes pizza-anim-${i} {
          0%, ${(appearStart - 0.01).toFixed(2)}% { opacity: 0; transform: rotate(${rotation}deg) scale(0); }
          ${appearStart}% { opacity: 1; transform: rotate(${rotation}deg) scale(0.3); }
          ${popTime}% { opacity: 1; transform: rotate(${rotation}deg) scale(1.08); }
          ${popTime + 3}% { opacity: 1; transform: rotate(${rotation}deg) scale(1); }
          82% { opacity: 1; transform: rotate(${rotation}deg) scale(1); }
          87% { opacity: 1; transform: rotate(${rotation}deg) scale(1.12); }
          93%, 100% { opacity: 0; transform: rotate(${rotation}deg) scale(0); }
        }
      `;
    }

    return { slices: slicesArr, css: cssStr };
  }, []);

  return (
    <div style={{ width: size, height: size, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.12))", margin: "0 auto" }}>
      <style>{css}</style>
      <svg viewBox="0 0 100 100" width="100%" height="100%" overflow="visible">
        {slices.map(({ index }) => (
          <g key={index} className={`pizza-slice-${index}`}>
            {/* Base */}
            <path
              d={`M ${CENTER} ${CENTER} L ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${END_X} ${END_Y} Z`}
              fill="#FFC836"
              stroke="#DA8044"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Crosta esterna */}
            <path
              d={`M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${END_X} ${END_Y}`}
              fill="none"
              stroke="#E08B46"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d={`M ${CENTER + 0.5} ${CENTER - RADIUS + 0.5} A ${RADIUS - 0.5} ${RADIUS - 0.5} 0 0 1 ${END_X - 0.5} ${END_Y + 0.5}`}
              fill="none"
              stroke="#B85D19"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Salame piccante */}
            <circle cx="62" cy="22" r="3.5" fill="#D32F2F" />
            <circle cx="56" cy="35" r="4.5" fill="#D32F2F" />
            <circle cx="72" cy="31" r="2.5" fill="#D32F2F" />
            {/* Formaggio fuso */}
            <circle cx="58" cy="18" r="1.5" fill="#FFE27A" />
            <circle cx="68" cy="22" r="1.5" fill="#FFE27A" />
            <circle cx="64" cy="30" r="1.2" fill="#FFE27A" />
          </g>
        ))}
      </svg>
    </div>
  );
}
