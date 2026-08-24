export default function HeroIllustration() {
  return (
    <svg viewBox="0 0 520 460" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="skyGlow" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#1c2b4d" />
          <stop offset="100%" stopColor="#070b16" />
        </radialGradient>
        <linearGradient id="houseBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1f18" />
          <stop offset="100%" stopColor="#15100c" />
        </linearGradient>
        <linearGradient id="windowGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4cd82" />
          <stop offset="100%" stopColor="#eab654" />
        </linearGradient>
      </defs>

      <rect width="520" height="460" fill="url(#skyGlow)" rx="20" />

      {/* stars */}
      {Array.from({ length: 26 }).map((_, i) => {
        const x = (i * 53) % 500;
        const y = (i * 97) % 180;
        return <circle key={i} cx={20 + x} cy={20 + y} r={i % 4 === 0 ? 1.6 : 1} fill="#fff" opacity={0.5} />;
      })}

      {/* trees */}
      <path d="M60 380 90 300 120 380Z" fill="#0e3d22" />
      <path d="M60 355 90 285 120 355Z" fill="#12492a" />
      <path d="M420 390 455 295 490 390Z" fill="#0e3d22" />
      <path d="M420 360 455 280 490 360Z" fill="#12492a" />

      {/* roof */}
      <path d="M120 210 260 120 400 210Z" fill="#3a2416" stroke="#eab654" strokeWidth="2" />
      {/* house body */}
      <rect x="150" y="210" width="220" height="170" fill="url(#houseBody)" stroke="#4a3120" strokeWidth="2" />
      {/* door */}
      <rect x="240" y="300" width="40" height="80" rx="4" fill="#4a2f1c" stroke="#eab654" strokeWidth="1.5" />
      {/* windows */}
      <rect x="175" y="245" width="42" height="42" rx="3" fill="url(#windowGlow)" opacity="0.9" />
      <rect x="303" y="245" width="42" height="42" rx="3" fill="url(#windowGlow)" opacity="0.9" />

      {/* roofline lights */}
      {Array.from({ length: 6 }).map((_, i) => {
        const t = i / 5;
        const x = 120 + t * 140;
        const y = 210 - t * 90;
        return (
          <circle key={`l${i}`} cx={x} cy={y} r={3} fill="#f5b942" className="twinkle" style={{ animationDelay: `${i * 0.12}s` }} />
        );
      })}
      {Array.from({ length: 6 }).map((_, i) => {
        const t = i / 5;
        const x = 260 + t * 140;
        const y = 120 + t * 90;
        return (
          <circle key={`r${i}`} cx={x} cy={y} r={3} fill="#f5b942" className="twinkle" style={{ animationDelay: `${0.6 + i * 0.12}s` }} />
        );
      })}

      {/* christmas tree beside house */}
      <g transform="translate(400,250)">
        <path d="M20 140 40 90 60 140Z" fill="#0f4b2a" />
        <path d="M12 110 40 55 68 110Z" fill="#12592f" />
        <path d="M6 75 40 15 74 75Z" fill="#156638" />
        <rect x="34" y="140" width="12" height="16" fill="#4a3120" />
        <circle cx="40" cy="15" r="4" fill="#f5b942" className="twinkle" />
        <circle cx="25" cy="55" r="3" fill="#dc2626" />
        <circle cx="55" cy="60" r="3" fill="#16a34a" />
        <circle cx="30" cy="95" r="3" fill="#eab654" />
        <circle cx="52" cy="100" r="3" fill="#dc2626" />
      </g>

      {/* snow ground */}
      <path d="M0 400 C 120 380 180 410 260 395 C 340 380 420 400 520 385 L520 460 L0 460 Z" fill="#0c1424" />
    </svg>
  );
}
