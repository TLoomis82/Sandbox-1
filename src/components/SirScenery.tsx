/**
 * Scenery from Sir Talks a Lot, redrawn as flat shapes in the book's colors:
 * a string of royal pennants, and the far-off kingdom in three layers (castle
 * hills, village, meadow) that slide at different speeds for parallax.
 */
const PENNANTS = ["#7a4a8c", "#e9b33d", "#c6402d", "#f6e2c2", "#7a4a8c", "#c6402d", "#e9b33d", "#7a4a8c", "#f6e2c2", "#c6402d", "#e9b33d", "#7a4a8c", "#c6402d", "#f6e2c2", "#e9b33d", "#7a4a8c"];

/** Height of the sagging string at x (0..1600), two swags. */
const sag = (x: number) => 14 + 46 * Math.sin((Math.PI * (x % 800)) / 800);

export function Bunting() {
  return (
    <svg className="sir-bunting" viewBox="0 0 1600 130" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path
        d={`M0 ${sag(0)} ${Array.from({ length: 41 }, (_, i) => `L${i * 40} ${sag(i * 40)}`).join(" ")}`}
        fill="none"
        stroke="#702e36"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {PENNANTS.map((c, i) => {
        const x = 50 + i * 100;
        const y = sag(x) + 1;
        return (
          <g key={i} className="sir-pennant" style={{ "--i": i } as React.CSSProperties}>
            <path d={`M${x - 26} ${y - 2} L${x + 26} ${y + 2} L${x} ${y + 58} Z`} fill={c} stroke="#352334" strokeOpacity="0.35" strokeWidth="1.5" strokeLinejoin="round" />
            {c === "#7a4a8c" && (
              // The little gold crown from the banners behind the throne.
              <path d={`M${x - 9} ${y + 22} l0 -11 l5 6 l4 -8 l4 8 l5 -6 l0 11 Z`} fill="#e9b33d" />
            )}
            {c === "#f6e2c2" && <path d={`M${x - 14} ${y + 14} L${x + 14} ${y + 16} M${x - 8} ${y + 30} L${x + 8} ${y + 31}`} stroke="#c6402d" strokeWidth="5" />}
          </g>
        );
      })}
    </svg>
  );
}

const tower = (x: number, y: number, w: number, h: number) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={w} height={h} fill="#e9cfae" />
    <path d={`M${x - 4} ${y} L${x + w / 2} ${y - w * 1.3} L${x + w + 4} ${y} Z`} fill="#cf6d4f" />
    <path d={`M${x + w / 2} ${y - w * 1.3} l0 -14 l12 4 l-12 5`} fill="#c6402d" stroke="#c6402d" strokeWidth="1.5" />
  </g>
);

const house = (x: number, y: number, s: number, roof: string) => (
  <g key={`${x}-${y}`}>
    <rect x={x} y={y} width={34 * s} height={24 * s} fill="#f8e6cb" />
    <path d={`M${x - 5 * s} ${y} L${x + 17 * s} ${y - 20 * s} L${x + 39 * s} ${y} Z`} fill={roof} />
    <rect x={x + 13 * s} y={y + 10 * s} width={8 * s} height={14 * s} fill="#b98a5e" />
  </g>
);

export function Kingdom() {
  return (
    <div className="sir-kingdom" aria-hidden>
      <svg className="sir-kingdom__far" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax meet">
        <path d="M0 300 L0 190 Q150 120 320 180 T640 150 T960 170 Q1100 90 1260 150 T1600 140 L1600 300 Z" fill="#dccbe6" />
        {[tower(1088, 78, 20, 60), tower(1118, 58, 24, 80), tower(1152, 86, 20, 52)]}
        <rect x="1078" y="112" width="104" height="34" fill="#e9cfae" />
        <path d="M1122 146 l0 -16 a8 8 0 0 1 16 0 l0 16 Z" fill="#b98a5e" />
        {[tower(300, 150, 14, 34), tower(322, 140, 16, 44)]}
      </svg>
      <svg className="sir-kingdom__mid" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax meet">
        <path d="M0 300 L0 230 Q200 170 420 220 T820 200 T1220 225 T1600 190 L1600 300 Z" fill="#cfdca4" />
        {[house(180, 186, 1, "#cf6d4f"), house(236, 196, 0.8, "#b9562f"), house(700, 182, 1.1, "#cf6d4f"), house(770, 190, 0.8, "#d98a4a"), house(1340, 186, 1, "#b9562f"), house(1400, 178, 0.9, "#cf6d4f")]}
        <path d="M860 300 Q900 240 1010 222 T1130 150" fill="none" stroke="#f3e2c3" strokeWidth="16" strokeLinecap="round" />
      </svg>
      <svg className="sir-kingdom__near" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax meet">
        <path d="M0 300 L0 262 Q260 214 520 256 T1040 250 T1600 236 L1600 300 Z" fill="#a9c26a" />
        {Array.from({ length: 34 }, (_, i) => {
          const x = 20 + ((i * 197) % 1560);
          const y = 262 + ((i * 53) % 30);
          const c = ["#ffffff", "#f3a6b4", "#f6d04f", "#b79ad6"][i % 4];
          return <circle key={i} cx={x} cy={y} r={3.2 + (i % 3)} fill={c} />;
        })}
      </svg>
    </div>
  );
}

/** The red plume from the knight's helmet. */
export function Feather({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 120" aria-hidden>
      <path d="M30 118 C28 80 26 50 34 6" fill="none" stroke="#8f2a22" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M34 6 C6 20 2 60 26 92 C30 70 30 40 34 6 Z" fill="#c6402d" />
      <path d="M34 6 C58 26 56 64 30 96 C30 70 32 40 34 6 Z" fill="#dd5a3c" />
      <path d="M27 80 L12 62 M28 62 L10 42 M30 44 L16 26 M32 74 L48 58 M32 54 L50 38" stroke="#8f2a22" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
