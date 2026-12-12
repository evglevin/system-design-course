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

function LoadBalancer() {
  return (
    <>
      <ellipse cx="88" cy="146" rx="74" ry="6" fill="#302b4d21" stroke="none" />
      <path
        d="M73 66Q41 67 37 88l-6-12m6 12 12-6M101 64Q134 65 139 87l-12-6m12 6 5-12"
        stroke="#6b4ddc"
        strokeWidth="4"
      />
      <g transform="rotate(-5 88 37)">
        <path d="M47 25 61 14 128 15 128 46 116 57 47 56Z" fill="#8973db" />
        <path d="M47 25 61 14 128 15 116 26Z" fill="#e1d6ff" />
        <path d="M47 25 116 26 116 57 46 56Z" fill="#c6b7ff" />
        <path d="M60 40h10q9 0 10-7h17m-27 7q9 0 10 8h17m-5-19 5 4-5 4m0 7 5 4-5 4" />
      </g>
      {['translate(40 119) rotate(-6)', 'translate(135 118) rotate(5)'].map((transform) => (
        <g key={transform} transform={transform}>
          <path d="M-30-14 -20-23 29-22 30 14 20 23 -30 22Z" fill="#99dfef" />
          <path d="M20-13 29-22" />
          <path d="M-30-14 20-13 20 23 -30 22Z" fill="#b7e7ff" />
          <path d="M-30 4 20 5 30-4M-5-5H9M-5 14H8" />
          <path d="M-19-5h.5M-19 13h.5" strokeWidth="6" />
        </g>
      ))}
      <Spark x={88} y={109} />
    </>
  )
}

function PulseMonitor() {
  return (
    <>
      <ellipse cx="86" cy="146" rx="53" ry="6" fill="#302b4d21" stroke="none" />
      <g transform="rotate(-6 88 79)">
        <path d="M73 105 70 132 108 132 102 104Z" fill="#8973db" />
        <path d="M53 140Q54 129 63 129L111 128Q121 128 122 140Z" fill="#c6b7ff" />
        <path
          d="M24 37Q24 26 35 26L146 28Q157 28 157 39L156 106Q156 117 146 117L34 116Q24 116 24 106Z"
          fill="#8973db"
        />
        <path
          d="M19 32Q19 22 30 22L141 23Q152 23 151 35L150 101Q150 112 139 112L29 111Q18 111 18 100Z"
          fill="#c6b7ff"
        />
        <path d="M30 33 140 34 139 93 29 92Z" fill="#c6f7d8" />
        <path d="M37 50V40h17" stroke="white" />
        <path d="M40 67 57 66 66 53 77 82 90 44 100 72 109 60 115 66 130 66" strokeWidth="4.5" />
        <path d="M117 102h11" />
        <circle cx="139" cy="102" r="4" fill="#ffda71" strokeWidth="2" />
      </g>
      <path d="m18 22-7-8m19 4-2-11" stroke="#6b4ddc" strokeWidth="3.5" />
      <Spark x={155} y={126} />
    </>
  )
}

function IndexTree() {
  return (
    <>
      <ellipse cx="86" cy="141" rx="72" ry="7" fill="#302b4d21" stroke="none" />
      <g transform="translate(0 1) scale(.8 1) rotate(-6 63 76)">
        <path d="M17 40 16 111C16 138 107 138 108 111L109 40Z" fill="#a6e3ff" />
        <path d="M17 40C17 17 109 18 109 40S17 64 17 40Z" fill="#b7e7ff" />
        <path d="M17 63C18 87 108 86 109 62M16 87C17 112 107 111 108 87" />
        <path d="M31 38q6-6 28-7M26 57v7m0 17v7m0 17v7" stroke="white" strokeWidth="4" />
      </g>
      <g transform="rotate(5 125 100)">
        <path d="M123 79v20m-26 19V99Q123 98 151 100l1 18" strokeWidth="4" />
        <path d="M103 61 143 60 144 84 102 85Z" fill="#ffda71" />
        <path d="M80 114 114 113 115 137 80 136Z" fill="#b9ebc6" />
        <path d="M135 114 168 115 167 138 134 137Z" fill="#c6b7ff" />
        <path d="M116 62v21m14-21v21M97 115v20m54-19v20" />
      </g>
      <Spark x={137} y={30} />
    </>
  )
}

function LeaderElection() {
  return (
    <>
      <ellipse cx="89" cy="146" rx="69" ry="6" fill="#302b4d21" stroke="none" />
      <path d="M36 116 86 65 139 116Q88 120 36 116Z" strokeWidth="4" />
      <circle cx="36" cy="117" r="24" fill="#a6e3ff" />
      <circle cx="139" cy="116" r="24" fill="#b9ebc6" />
      <circle cx="86" cy="66" r="29" fill="#c6b7ff" />
      <path d="M22 114q1-9 12-12m91 11q2-9 12-11M68 68q0-9 7-14" stroke="white" strokeWidth="4" />
      <g transform="rotate(-10 86 41)">
        <path d="M56 19 74 31 86 9 99 30 117 17 110 49 63 50Z" fill="#ffda71" />
        <path d="M61 42 112 41 110 50 63 51Z" fill="#edaa51" />
        <path d="M86 24 92 31 86 38 80 31Z" fill="#ff9695" strokeWidth="2" />
      </g>
      <path d="m40 47-12-4m17-7-7-10" stroke="#6b4ddc" strokeWidth="3.5" />
      <Spark x={139} y={54} />
    </>
  )
}

function EventScroll() {
  return (
    <>
      <ellipse cx="85" cy="145" rx="59" ry="6" fill="#302b4d21" stroke="none" />
      <g transform="rotate(7 88 81)">
        <path d="M123 18Q151 15 150 44L119 45Z" fill="#edaa51" />
        <path
          d="M33 140Q44 138 44 120L43 36Q43 18 58 18L134 17Q120 20 121 37L123 123Q123 140 107 140Z"
          fill="#fff6d8"
        />
        <path d="M43 40 122 39" />
        <path d="M57 29h25" stroke="#6b4ddc" strokeWidth="5" />
        <path d="m57 55 5-4v12m-5 14q2-6 7-3t-7 11h9m-9 13q10-4 6 3l-3 1q8 0 5 5-2 3-8 1" />
        <path d="M78 56 107 55M78 79h22M78 102l30 1" strokeWidth="4" />
        <path d="M17 117 96 118Q95 139 108 140L35 141Q18 141 17 117Z" fill="#ffda71" />
        <path d="M26 124h37" stroke="#fff9cd" />
      </g>
      <path d="M138 85h21m-9-9 10 9-10 10" stroke="#6b4ddc" strokeWidth="4" />
      <Spark x={24} y={38} />
    </>
  )
}

function DataFunnel() {
  return (
    <>
      <ellipse cx="95" cy="145" rx="62" ry="6" fill="#302b4d21" stroke="none" />
      <g transform="rotate(-8 64 68)">
        <path d="M12 47 52 95 52 119 74 111 75 95 116 47Z" fill="#c6b7ff" />
        <path d="M52 95 75 95M13 47C12 28 116 29 116 47S13 65 13 47Z" fill="#8973db" />
        <path d="M34 65 52 86" stroke="white" strokeWidth="4" />
        <circle cx="40" cy="38" r="8" fill="#b9ebc6" />
        <circle cx="61" cy="16" r="9" fill="#ffda71" />
        <circle cx="69" cy="48" r="7" fill="#ff9695" />
        <circle cx="91" cy="31" r="8" fill="#a6e3ff" />
      </g>
      <path d="M63 125q5 9 18 7l-7-6m7 6-7 6" stroke="#6b4ddc" strokeWidth="3.5" />
      <path d="M94 137 93 111 109 110 110 137Z" fill="#b9ebc6" />
      <path d="M117 137 116 90 132 91 133 137Z" fill="#a6e3ff" />
      <path d="M140 137 139 69 155 68 156 136Z" fill="#ffda71" />
      <path d="M89 137 162 136" />
      <Spark x={144} y={35} />
    </>
  )
}

function FoldedMap() {
  return (
    <>
      <ellipse cx="86" cy="143" rx="68" ry="7" fill="#302b4d21" stroke="none" />
      <g transform="rotate(-6 88 85)">
        <path d="M12 126 27 47 70 34 110 52 150 40 164 122 116 139 62 119Z" fill="#b9ebc6" />
        <path d="M70 34 110 52 116 139 62 119Z" fill="#93dcc1" />
        <path
          d="M22 71 68 58 112 90 157 76 159 88 113 103 67 70 20 84Z"
          fill="#fff6d8"
          strokeWidth="2"
        />
        <path
          d="M48 41 45 64 57 61 60 37ZM38 123 47 76 35 80 25 125ZM77 124 86 84 96 91 89 129Z"
          fill="#fff6d8"
          strokeWidth="2"
        />
        <path d="M70 34 62 119M110 52 116 139" />
        <path
          d="M52 106Q54 83 77 103T119 105"
          strokeDasharray="5 7"
          stroke="#6747d7"
          strokeWidth="4"
        />
      </g>
      <path
        d="M120 100C111 88 87 61 87 43C87 1 152 0 152 42Q152 62 120 100Z"
        fill="#ff9695"
        strokeWidth="3.6"
      />
      <circle cx="120" cy="43" r="13" fill="#fff6ec" />
      <path d="M96 40q1-12 14-17" stroke="white" />
      <Spark x={28} y={26} />
    </>
  )
}

function ChatBell() {
  return (
    <>
      <ellipse cx="93" cy="145" rx="59" ry="6" fill="#302b4d21" stroke="none" />
      <g transform="rotate(-7 66 64)">
        <path
          d="M13 47Q13 24 37 24L94 25Q116 25 116 48L115 69Q115 89 94 89L56 88 30 106 33 87Q12 86 12 67Z"
          fill="#a6e3ff"
        />
        <path d="M22 46Q22 32 39 32" stroke="white" strokeWidth="4" />
        <path d="M37 52h1m17 0h1m17 0h1" strokeWidth="9" />
      </g>
      <g transform="rotate(5 111 101)">
        <path
          d="M62 88Q62 67 84 67L139 66Q160 66 160 87L159 106Q159 124 141 126L145 143 119 127 82 128Q61 128 61 107Z"
          fill="#c6b7ff"
        />
        <path d="M81 91 126 90M81 105h31" strokeWidth="4" />
      </g>
      <g transform="translate(128 54) rotate(17)">
        <circle cy="-24" r="6" fill="#ffda71" />
        <circle cy="20" r="8" fill="#edaa51" />
        <path d="M-25 16Q-17 9-18-3C-18-30 18-31 18-3Q18 10 25 15L25 20-25 21Z" fill="#ffda71" />
        <path d="M-10-4q0-8 6-10" stroke="#fff9cd" />
      </g>
      <path d="m157 27 6-9m-1 19 10-3" stroke="#6b4ddc" strokeWidth="3.5" />
      <Spark x={29} y={131} />
    </>
  )
}

function VideoUpload() {
  return (
    <>
      <ellipse cx="86" cy="147" rx="57" ry="6" fill="#302b4d21" stroke="none" />
      <g transform="rotate(-9 83 78)">
        <path
          d="M30 25Q30 16 39 16L102 17 132 47 131 129Q131 139 121 139L38 138Q29 138 29 128Z"
          fill="#f3edff"
        />
        <path d="M102 17 103 40Q103 47 110 47H132Z" fill="#c6b7ff" />
        <path d="M42 54 118 55 117 115 41 114Z" fill="#8973db" />
        <path d="M42 67 118 68 117 102 41 101Z" fill="#c6b7ff" />
        <path d="M50 61h60M49 108l60 1" stroke="white" strokeDasharray="5 9" strokeWidth="4" />
        <path d="M70 73 91 85 70 96Z" fill="#ffda71" />
      </g>
      <path
        d="M116 139 115 105 99 106 126 72 158 104 141 104 142 138Z"
        fill="#b9ebc6"
        strokeWidth="3.6"
      />
      <path d="M118 95 127 85 134 92" stroke="white" strokeWidth="4" />
      <path d="m143 55 9-10m-3 20 14-4" stroke="#6b4ddc" strokeWidth="3.5" />
      <Spark x={30} y={16} />
    </>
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
  'traffic-and-services': LoadBalancer,
  'running-in-production': PulseMonitor,
  'inside-the-database': IndexTree,
  coordination: LeaderElection,
  'event-logs': EventScroll,
  'data-processing': DataFunnel,
  location: FoldedMap,
  'real-time-features': ChatBell,
  'files-and-media': VideoUpload,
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
