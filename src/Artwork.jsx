import React from "react";
// Original illustrations built from reusable shapes, with a limited print palette.
function Cocoa({ x, y, r = 0, s = 1 }) {
  return (
    <g
      transform={
        "translate(" + x + " " + y + ") rotate(" + r + ") scale(" + s + ")"
      }
      stroke="#37201a"
      strokeWidth="1.4"
    >
      <path fill="#91412e" d="M-25 0Q-9-25 23-3Q22 8 9 10Q-16 15-25 0Z" />
      <path fill="#ce7554" d="M-23 0Q-6-11 19-5Q-10-2-14 6Z" />
      <path fill="none" d="M-20 0Q-4 6 19-4M-8 8L-5 4M1 9L3 4M9 7L11 2" />
    </g>
  );
}
function Sweet({ x, y, r = 0, s = 1 }) {
  return (
    <g
      transform={
        "translate(" + x + " " + y + ") rotate(" + r + ") scale(" + s + ")"
      }
      stroke="#331a16"
      strokeWidth="1.5"
    >
      <ellipse
        cy="13"
        rx="32"
        ry="10"
        fill="#41201d"
        opacity=".14"
        stroke="none"
      />
      <path fill="#45231e" d="M-28 8L-24-15L7-21L28-10L28 10L-6 20Z" />
      <path fill="#7a392d" d="M-28 8L-24-15L-5-5L-6 20Z" />
      <path fill="#ac5640" d="M-24-15L6-23L28-11L-5-2Z" />
      <path fill="#87402d" d="M-16-14L6-19L19-12L-4-6Z" />
      <path
        stroke="#f8b686"
        strokeWidth="2"
        fill="none"
        d="M-20-18L-1-6L-3 7M-10-20L8-8L6 5M1-22L18-11L17 1"
      />
    </g>
  );
}
function Hamper() {
  return (
    <g stroke="#44251d" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M59 121L246 92L359 162L162 205Z" fill="#b6323b" />
      <path d="M64 95L105 22L280 40L246 133Z" fill="#a92937" />
      <path d="M65 94L107 13L288 30L247 116Z" fill="#fa5b5d" />
      <path d="M79 86L111 22L274 37L243 105Z" fill="#ffd3a8" />
      <g
        transform="translate(174 49) rotate(6) skewX(-17)"
        fill="#341e19"
        stroke="none"
      >
        <text
          textAnchor="middle"
          fontFamily="Georgia,serif"
          fontSize="18"
          fontWeight="bold"
        >
          Adler’s Den
        </text>
        <text
          y="9"
          textAnchor="middle"
          fontFamily="Arial"
          fontSize="6"
          letterSpacing="2"
        >
          CHOCOLATES
        </text>
      </g>
      <path fill="#fef1cb" d="M55 127L253 87L352 144L157 190Z" />
      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            (90 + (i % 4) * 47 + Math.floor(i / 4) * 42) +
            " " +
            (103 - (i % 4) * 8 + Math.floor(i / 4) * 37) +
            ")"
          }
        >
          <rect
            x="-21"
            y="-19"
            width="42"
            height="55"
            rx="10"
            fill={["#642e23", "#8f4933", "#512520"][i % 3]}
          />
          <path d="M-16-6V26" stroke="#d89975" strokeWidth="3" />
          <rect
            x="-21"
            y="-6"
            width="42"
            height="28"
            rx="4"
            fill={["#ffb989", "#f55456", "#ffe4b4"][i % 3]}
          />
          <path d="M-6 8L0 1L6 8L0 15Z" fill="#4a281f" />
          <rect x="-22" y="-27" width="44" height="15" rx="6" fill="#321f1d" />
          <ellipse cy="-23" rx="22" ry="8" fill="#4c3027" />
          <ellipse
            cy="-23"
            rx="17"
            ry="5"
            fill="none"
            stroke="#daab7f"
            strokeWidth="1"
          />
        </g>
      ))}
      <path fill="#ae303d" d="M49 120L158 168L158 237L53 183Z" />
      <path fill="#f75358" d="M158 168L349 128L342 192L158 237Z" />
      <path
        fill="#ffd691"
        d="M49 120L158 168L349 128L349 136L158 177L49 128Z"
      />
      <path
        fill="#ffd691"
        d="M90 97L120 107L119 217L92 203ZM225 155L256 148L255 215L224 222Z"
      />
      <path
        fill="#ffca79"
        d="M240 172C210 120 164 149 182 182Q194 197 240 172C275 119 305 146 291 163Q277 181 240 172Z"
      />
      <path
        fill="#a74e29"
        d="M234 171Q192 151 189 175Q196 186 234 171ZM245 169Q277 142 287 155Q287 168 245 169Z"
      />
      <path
        fill="#ffe6a4"
        d="M239 169Q205 179 198 218L213 207L221 216Q222 189 243 178Q262 212 297 205L288 194L302 185Q269 193 249 167Z"
      />
      <rect x="231" y="161" width="20" height="20" rx="5" fill="#fff0be" />
      <path
        stroke="#ffe0a6"
        fill="none"
        d="M64 148L76 154L76 175L65 169ZM312 158L334 154M312 165L330 162M312 172L325 170"
      />
    </g>
  );
}
function Bar() {
  return (
    <g
      transform="translate(128 44) rotate(-14 90 90)"
      stroke="#39241c"
      strokeWidth="2"
    >
      <rect width="164" height="196" rx="6" fill="#4e2820" />
      {Array.from({ length: 12 }, (_, i) => (
        <g
          key={i}
          transform={
            "translate(" +
            ((i % 4) * 40 + 4) +
            " " +
            (Math.floor(i / 4) * 40 + 4) +
            ")"
          }
        >
          <rect width="36" height="36" rx="4" fill="#99503b" />
          <path fill="#613123" d="M2 33L8 24H28V9L36 2V35Z" />
          <rect x="7" y="6" width="21" height="21" rx="3" fill="#773525" />
        </g>
      ))}
      <path
        fill="#ffe8bb"
        d="M-5 82L18 74L48 80L95 69L140 84L169 78L166 113L-4 124Z"
      />
      <path fill="#ed4754" d="M-4 90L170 88V202H-4Z" />
      <rect
        x="8"
        y="101"
        width="150"
        height="89"
        rx="4"
        fill="none"
        stroke="#ffd5a4"
      />
      <text
        x="82"
        y="143"
        textAnchor="middle"
        fontSize="22"
        fontFamily="Georgia"
        fontWeight="bold"
        stroke="none"
      >
        Adler’s Den
      </text>
      <text
        x="82"
        y="161"
        textAnchor="middle"
        fontSize="9"
        letterSpacing="2"
        stroke="none"
      >
        70% DARK
      </text>
    </g>
  );
}
function Jar() {
  return (
    <g transform="translate(208 55)" stroke="#301d1a" strokeWidth="2">
      <rect x="-81" y="10" width="162" height="176" rx="28" fill="#f4c594" />
      {Array.from({ length: 12 }, (_, i) => (
        <Sweet
          key={i}
          x={(i % 3) * 49 - 49}
          y={38 + Math.floor(i / 3) * 40}
          r={i * 34}
          s={0.87}
        />
      ))}
      <rect x="-77" y="-18" width="154" height="34" rx="9" fill="#432721" />
      <ellipse cy="-13" rx="75" ry="11" fill="#6c3c32" />
      <rect x="-81" y="63" width="162" height="74" fill="#f0495a" />
      <text
        y="99"
        textAnchor="middle"
        fontSize="24"
        fontFamily="Georgia"
        fontWeight="bold"
        stroke="none"
      >
        Adler’s Den
      </text>
      <text
        y="116"
        textAnchor="middle"
        fontSize="10"
        letterSpacing="2"
        stroke="none"
      >
        ALMOND ROCHERS
      </text>
    </g>
  );
}
export default function Artwork({ id }) {
  return (
    <svg viewBox="0 0 426 270" aria-hidden="true" className="illustration">
      <ellipse
        cx="213"
        cy="234"
        rx="160"
        ry="16"
        fill="#972f22"
        opacity=".12"
      />
      {[
        [42, 51, 1],
        [352, 72, 1.4],
        [384, 119, 0.65],
        [35, 163, 0.6],
        [280, 244, 0.45],
        [85, 30, 0.5],
      ].map(([x, y, s]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
          fill="#b82d40"
          d="M0-12Q1-1 11 0Q1 1 0 12Q-1 1-11 0Q-1-1 0-12Z"
        />
      ))}
      {id === "diwali" ? <Hamper /> : id === "rochers" ? <Jar /> : <Bar />}
      <Cocoa x={69} y={226} r={30} />
      <Cocoa x={105} y={245} r={-20} s={0.75} />
      <Sweet x={336} y={222} r={-8} s={1.12} />
      <Sweet x={379} y={232} r={24} s={0.85} />
      <Cocoa x={382} y={184} r={-56} s={0.69} />
    </svg>
  );
}
