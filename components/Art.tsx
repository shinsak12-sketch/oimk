/** 사진이 없을 때 쓰는 물건 그림 */
const SHADOW = (rx: number, cy = 166) => <ellipse cx="100" cy={cy} rx={rx} ry="7" fill="#000" opacity=".13" />;

const ART = {
  chair: (
    <>
      {SHADOW(52)}
      <path d="M82 108L70 164M118 108l12 56" stroke="#B98F58" strokeWidth="7" strokeLinecap="round" />
      <path d="M76 108L60 164M124 108l16 56" stroke="#D2A970" strokeWidth="7" strokeLinecap="round" />
      <path d="M68 140h64" stroke="#D2A970" strokeWidth="6" strokeLinecap="round" />
      <rect x="74" y="48" width="52" height="54" rx="12" fill="#FBF8F2" />
      <path d="M112 48h2a12 12 0 0 1 12 12v42h-14z" fill="#E9E3D6" />
      <rect x="68" y="96" width="64" height="16" rx="7" fill="#F3EEE4" />
      <rect x="58" y="82" width="84" height="11" rx="5" fill="#fff" />
      <rect x="58" y="89" width="84" height="4" rx="2" fill="#DCD5C6" />
    </>
  ),
  plant: (
    <>
      {SHADOW(40, 170)}
      <path d="M76 120h48l-6 46H82z" fill="#C8744F" />
      <rect x="72" y="112" width="56" height="12" rx="3" fill="#D98A63" />
      <path d="M100 112C100 80 70 70 62 44c26 4 40 24 38 68z" fill="#4F9A6B" />
      <path d="M100 112c0-36 28-44 40-66-28 2-44 26-40 66z" fill="#6DB488" />
      <path d="M100 112c-4-30-2-50 2-74 10 22 8 48-2 74z" fill="#3E8459" />
    </>
  ),
  book: (
    <>
      {SHADOW(64, 164)}
      <rect x="46" y="140" width="108" height="20" rx="3" fill="#D8574F" />
      <rect x="54" y="120" width="96" height="20" rx="3" fill="#F0BE47" />
      <rect x="44" y="100" width="100" height="20" rx="3" fill="#4D8DC4" />
      <rect x="58" y="80" width="88" height="20" rx="3" fill="#63AE86" />
      <rect x="66" y="62" width="70" height="18" rx="3" fill="#8D6FC2" />
    </>
  ),
} as const;

export function Art({ name, bg }: { name: keyof typeof ART; bg: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"
      style={{ display: "block" }}>
      <rect width="200" height="200" fill={bg} />
      <ellipse cx="90" cy="50" rx="140" ry="90" fill="#fff" opacity=".3" />
      {ART[name]}
    </svg>
  );
}
