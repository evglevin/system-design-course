function CacheChip() {
  return (
    <>
      <ellipse cx="93" cy="145" rx="54" ry="6" fill="#302b4d21" stroke="none" />
      <path d="M22 56H10m15 17H4m22 18H13" stroke="#6747d7" strokeWidth="4" />
      <g transform="rotate(-13 95 78)">
        <path
          d="M65 36V20m20 15V18m21 18V19m20 17V21M65 119v16m20-16v19m21-18v17m20-18v15M53 48H37m16 20H34m18 20H36m16 20H37m99-60h16m-16 20h18m-18 20h17m-17 20h16"
          strokeWidth="5"
        />
        <path
          fill="#8973db"
          d="M47 41Q46 33 57 33L139 34 144 41V119Q144 127 135 127L57 125Q47 125 47 115Z"
        />
        <path
          fill="#c6b7ff"
          d="M45 40Q45 30 55 30L129 29Q139 29 139 39L138 111Q138 119 130 119L55 120Q44 120 44 109Z"
        />
        <path fill="#f3edff" d="M57 45Q57 41 63 41L125 41Q128 41 127 47L126 108 56 107Z" />
        <path d="M52 48v-9q0-3 6-3h16" stroke="white" />
      </g>
      <path fill="#ffda60" d="M107 20 64 79 87 78 75 126 124 61 98 62Z" strokeWidth="3.6" />
      <path d="m93 50-16 22h8" stroke="#fff9cd" />
      <Spark x={154} y={19} />
    </>
  )
}

function Database({ fill }: { fill: string }) {
  return (
    <>
      <path fill={fill} d="M-25 -17V14Q-24 26 0 26T25 15L25 -17Z" />
      <ellipse cy="-17" rx="25" ry="9" fill={fill} />
      <ellipse cy="-18" rx="23" ry="7" stroke="none" fill="#ffffff54" />
      <path d="M-24-6C-24 6 24 6 25-6M-24 5C-24 18 24 18 25 5" />
      <path stroke="white" opacity=".8" d="M-17-1v6m0 7v5" />
    </>
  )
}

function Replicas() {
  return (
    <>
      <g fill="#302b4d21" stroke="none">
        <ellipse cx="88" cy="65" rx="25" ry="5" />
        <ellipse cx="41" cy="150" rx="30" ry="5" />
        <ellipse cx="135" cy="150" rx="30" ry="5" />
      </g>
      <path d="M73 66Q45 70 40 87l-4-10m4 10 10-5m50-16q32 1 36 22l-10-6m10 6 4-11" />
      <path d="M48 27l-10-4m9-7-6-8m81 20 12-6m-15-5 5-10" stroke="#6b4ddc" strokeWidth="3.3" />
      <Spark x={87} y={118} />
      <g transform="translate(86 34) rotate(4)">
        <Database fill="#ffda71" />
      </g>
      <g transform="translate(39 120) rotate(-7)">
        <Database fill="#a6e3ff" />
      </g>
      <g transform="translate(135 120) rotate(6)">
        <Database fill="#b9ebc6" />
      </g>
    </>
  )
}

function WorkQueue() {
  return (
    <g transform="rotate(-6 88 84)">
      <ellipse cx="88" cy="140" rx="70" ry="6" fill="#302b4d21" stroke="none" />
      <path d="M32 113v22m110-22v22" strokeWidth="7" />
      <path d="M25 94Q8 94 8 109T25 124L151 123Q168 123 167 108T150 93Z" fill="#c2b5ff" />
      {[25, 50, 75, 100, 125, 150].map((x) => (
        <circle key={x} cx={x} cy="109" r="7" fill="#fff" />
      ))}
      <path d="M22 93 21 58 34 51 66 52 66 94Z" fill="#99dfef" />
      <path d="m22 59 32 1 12-8m-12 8v33" />
      <path d="m32 60 12 0v13l-6-4-6 4Z" fill="#fff2c8" strokeWidth="2" />
      <path d="M85 93 84 47 101 37 151 38 152 81 139 93Z" fill="#edaa51" />
      <path d="M84 47 137 48 139 93 85 94Z" fill="#ffda71" />
      <path d="M84 47 101 37 151 38 137 48Z" fill="#ffe89b" />
      <path d="m103 47 16-10 14 1-15 10v17l-7-4-7 4Z" fill="#fff6d8" strokeWidth="2.4" />
      <path d="m94 83 11 0" />
      <path d="M22 31Q46 28 79 30m-10-9 10 9-10 9M9 42h19" stroke="#6b4ddc" strokeWidth="4" />
      <path d="m137 24 4-11m7 16 10-7" stroke="#6b4ddc" strokeWidth="3.5" />
    </g>
  )
}

function FilingCabinet() {
  return (
    <g transform="rotate(-8 88 82)">
      <ellipse cx="88" cy="146" rx="64" ry="7" fill="#302b4d21" stroke="none" />
      <path d="M46 30 76 16 148 18 148 124 121 141 45 140Z" fill="#6ec7b1" />
      <path d="M46 30 76 16 148 18 120 32Z" fill="#d2ffe3" />
      <path d="M45 30 121 32 121 141 44 140Z" fill="#a6ebc6" />
      <path d="M52 38 114 39 114 77 52 76Z" fill="#bdf5d6" />
      <path d="M70 48h26v12H70Z" fill="#fff" />
      <path d="M76 54h14m-17 14h21m35-25v44" />
      <path d="M52 83 114 84 113 133 52 132Z" fill="#4a4666" />
      <path d="M52 87 31 101 31 144 52 132Z" fill="#75c5aa" />
      <path d="M45 112 46 79 67 79 72 85 102 85 102 112Z" fill="#ff9695" />
      <path d="M38 115 38 91 70 91 75 85H94V115Z" fill="#b9afff" />
      <path d="M32 114 31 92 50 92 56 98 88 98 88 114Z" fill="#ffda71" />
      <path d="M93 105 114 87 113 132 94 147Z" fill="#62b49d" />
      <path d="M24 104 94 105 94 147 24 145Z" fill="#a6ebc6" />
      <path d="M45 114h28v13H45Z" fill="#fff" />
      <path d="M52 120h14m-18 16h23" />
      <path d="M18 82 8 75m19-1-4-14" stroke="#6b4ddc" strokeWidth="3.5" />
      <Spark x={26} y={35} />
    </g>
  )
}

function ApiPlug() {
  return (
    <>
      <ellipse cx="80" cy="134" rx="61" ry="6" fill="#302b4d21" stroke="none" />
      <g transform="rotate(-10 78 75)">
        <path
          d="M18 38Q18 27 29 27L122 28Q132 28 132 38L131 112Q131 121 122 121L27 120Q17 120 17 111Z"
          fill="#b7e7ff"
        />
        <path d="M18 51 132 52 131 112Q131 121 122 121L27 120Q17 120 17 111Z" fill="#f1fbff" />
        <path d="M31 40h1m11 0h1m11 0h1" strokeWidth="6" />
        <path
          d="M54 65C39 65 54 84 37 84 54 84 38 105 54 105M85 65C100 65 85 84 102 84 86 84 101 105 85 105M76 66 63 103"
          strokeWidth="4.5"
          stroke="#6646cd"
        />
      </g>
      <path d="M74 140Q105 159 131 121" strokeWidth="10" />
      <path d="M74 140Q105 159 131 121" stroke="#b7a4ff" strokeWidth="4" />
      <g transform="translate(134 101) rotate(35)">
        <path d="M-11-9V-31M11-9V-31" strokeWidth="5" />
        <path d="M-8 12H8V26H-8Z" fill="#ac96fa" />
        <path d="M-21-9Q-23 18 0 18T21-9Z" fill="#ffdc72" />
        <rect x="-25" y="-15" width="50" height="10" rx="4" fill="#ffbc5b" />
      </g>
      <path d="M147 52l5-12m4 20 12-5" stroke="#6b4ddc" strokeWidth="3.5" />
    </>
  )
}

function Shield() {
  return (
    <>
      <ellipse cx="93" cy="148" rx="46" ry="6" fill="#302b4d21" stroke="none" />
      <path
        d="M92 16Q117 36 148 34Q155 115 93 141Q36 117 37 37Q64 36 92 16Z"
        fill="#93dcc1"
        strokeWidth="3.6"
      />
      <path d="M93 28Q111 42 138 44Q141 105 93 129Q50 109 48 46Q75 43 93 28Z" fill="#c6f7d8" />
      <path d="M93 30V127Q139 101 136 46Q115 45 93 30" fill="#a0ebca" stroke="none" />
      <path d="M70 76 81 66 93 80 114 54 126 64 94 103Z" fill="white" strokeWidth="3.6" />
      <path d="M9 29 36 61 23 62 47 89 6 65 18 58Z" fill="#ffcf50" />
      <path d="m27 96-15 5m23 3-10 14m21-10-2 13" stroke="#f08c56" strokeWidth="4" />
      <Spark x={151} y={105} />
      <path d="m126 22 4-11m7 13 10-7" stroke="#6b4ddc" strokeWidth="3.5" />
    </>
  )
}

function Balance() {
  return (
    <g transform="rotate(-4 88 82)">
      <ellipse cx="88" cy="146" rx="52" ry="6" fill="#302b4d21" stroke="none" />
      <path d="M82 130 81 52 95 52 96 130Z" fill="#bda9ff" />
      <path d="M52 142Q54 128 67 127L109 127Q123 128 125 142Z" fill="#bda9ff" />
      <path d="M26 50 146 20 149 30 29 60Z" fill="#e1d6ff" />
      <circle cx="87" cy="40" r="10" fill="#ffdb6c" />
      <path d="M6 117 32 56 60 117M115 90 142 27 169 90" />
      <g transform="translate(33 97) scale(.71)">
        <Database fill="#a6e3ff" />
      </g>
      <circle cx="142" cy="71" r="18" fill="#ffa8a4" />
      <circle cx="142" cy="71" r="13" fill="#fff6ec" strokeWidth="2" />
      <path d="M142 62v9l7 4" />
      <path
        d="M6 115 60 116Q55 133 33 133T6 115ZM115 89 169 89Q163 106 142 106T115 89Z"
        fill="#ffda71"
      />
      <path d="m50 17 10 10M41 32l14 3m46-19 6-9" stroke="#6b4ddc" strokeWidth="3.5" />
    </g>
  )
}

function Spark({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d="M0-12Q0-2 10 0Q0 2 0 12Q-2 2-10 0Q-1-2 0-12Z"
      fill="#ffdc63"
      strokeWidth="2.4"
    />
  )
}

const sketches: Record<string, () => React.JSX.Element> = {
  caching: CacheChip,
  'data-at-scale': Replicas,
  'async-work': WorkQueue,
  'choosing-storage': FilingCabinet,
  'apis-at-scale': ApiPlug,
  'resilience-patterns': Shield,
  'distributed-data-trade-offs': Balance,
}

export function MarginSketch({ slug }: { slug: string }) {
  const Drawing = sketches[slug]
  if (!Drawing) return null
  return (
    <svg
      viewBox="0 0 176 163"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <Drawing />
    </svg>
  )
}
