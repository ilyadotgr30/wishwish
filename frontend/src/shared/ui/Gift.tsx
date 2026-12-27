export function Gift() {
  return (
    <svg className="gift" viewBox="0 0 320 226" aria-hidden="true">
      <defs>
        <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#d5e5ff" />
          <path d="M18 0H0V18" fill="none" stroke="#aac7f1" />
        </pattern>
      </defs>
      <g transform="rotate(-8 160 120)">
        <path
          fill="white"
          stroke="white"
          strokeWidth="14"
          strokeLinejoin="round"
          d="M70 86H115C52 26 132 7 162 67C200 12 266 35 211 86H250V120H239V199H81V120H70Z"
        />
        <path fill="url(#grid)" d="M81 108H239V199H81Z" />
        <path fill="#101d3d" opacity=".14" d="M81 116H239V130L81 121Z" />
        <path fill="url(#grid)" d="M70 86H250V120H70Z" />
        <path fill="#ed302d" d="M144 86H176V199H144Z" />
        <path fill="#ae2226" d="M144 120H176V126L144 124Z" />
        <path
          d="M161 84C92 79 90 26 124 43Q146 54 161 84C183 29 240 30 216 61Q201 81 161 84Z"
          fill="none"
          stroke="#ed302d"
          strokeWidth="14"
          strokeLinejoin="round"
        />
        <path
          fill="#ed302d"
          d="M162 78Q116 76 90 133L108 127L113 145Q123 107 162 88Q197 100 206 151L216 132L232 138Q214 87 162 78Z"
        />
        <rect x="144" y="69" width="34" height="22" rx="8" fill="#d22120" />
      </g>
      <g stroke="#101d3d" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#ffe473" d="M60 26L66 48L89 53L67 60L61 83L54 61L32 55L53 48Z" />
        <path fill="none" d="M257 52l9-19m3 31 19-9M51 148l-21 4m28 10-12 15" />
      </g>
      <path
        d="M257 204C246 189 215 174 228 154Q242 137 257 160C274 137 297 152 283 174Z"
        fill="#ed302d"
        stroke="white"
        strokeWidth="5"
        transform="rotate(13 257 170)"
      />
    </svg>
  );
}
