const TONES = ["#dfe2c8", "#ece4d0", "#d3d8b8", "#f0e9db"];

function art(categoria: string) {
  if (categoria === "Collares") {
    return (
      <>
        <path
          d="M50 70 Q100 190 150 70"
          fill="none"
          stroke="#c4a882"
          strokeWidth="3"
        />
        <circle cx="100" cy="150" r="9" fill="#64603e" />
      </>
    );
  }
  if (categoria === "Pulseras") {
    return (
      <>
        <circle
          cx="100"
          cy="120"
          r="46"
          fill="none"
          stroke="#64603e"
          strokeWidth="7"
          strokeDasharray="2 12"
          strokeLinecap="round"
        />
        <circle
          cx="100"
          cy="120"
          r="46"
          fill="none"
          stroke="#c4a882"
          strokeWidth="1.5"
        />
      </>
    );
  }
  return (
    <>
      <circle cx="68" cy="110" r="26" fill="none" stroke="#64603e" strokeWidth="3" />
      <circle cx="132" cy="110" r="26" fill="none" stroke="#64603e" strokeWidth="3" />
      <path
        d="M94 108h12M42 108Q30 150 60 170M158 108Q170 150 140 170"
        fill="none"
        stroke="#c4a882"
        strokeWidth="2"
      />
    </>
  );
}

type Props = {
  imagen?: string | null;
  nombre?: string;
  categoria: string;
  toneIndex?: number;
  hidePlaceholderLabel?: boolean;
};

export function ProductImage({
  imagen,
  nombre,
  categoria,
  toneIndex = 0,
  hidePlaceholderLabel = false,
}: Props) {
  const tone = TONES[toneIndex % TONES.length];

  if (imagen) {
    return <img src={imagen} alt={nombre || categoria} />;
  }

  return (
    <>
      <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice">
        <rect width="200" height="250" fill={tone} />
        {art(categoria)}
      </svg>
      {!hidePlaceholderLabel && <small>Foto provisoria</small>}
    </>
  );
}
