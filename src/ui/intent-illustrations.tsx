/* Flying Papers–style cartoon mascot & intent illustrations:
   thick black ink outlines (#000000), flat paint fills, zero gradients/shadows. */

export function HeroMascot() {
  return (
    <svg
      className="hero-mascot-svg"
      viewBox="0 0 220 200"
      width="220"
      height="200"
      fill="none"
      aria-hidden="true"
    >
      {/* Confetti sparks behind mascot */}
      <path
        d="M28 46L34 32L40 46L54 52L40 58L34 72L28 58L14 52Z"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx="192"
        cy="38"
        r="11"
        fill="#f8c1ba"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <rect
        x="176"
        y="148"
        width="18"
        height="18"
        rx="4"
        transform="rotate(-14 176 148)"
        fill="#b5c995"
        stroke="#000000"
        strokeWidth="2.5"
      />

      {/* Character shadow base (flat black offset ink) */}
      <ellipse cx="110" cy="184" rx="54" ry="8" fill="#1a1a1a" />

      {/* Legs & cartoon sneakers */}
      <path
        d="M88 152V176"
        stroke="#000000"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M132 152V176"
        stroke="#000000"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M72 178C72 172 80 169 92 169C96 169 98 178 98 180H72V178Z"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M122 180C122 172 126 169 138 169C146 169 150 173 150 180H122Z"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Waving left arm */}
      <path
        d="M64 112C45 104 38 88 46 76"
        stroke="#000000"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cx="45"
        cy="74"
        r="11"
        fill="#f9f5f2"
        stroke="#000000"
        strokeWidth="2.5"
      />

      {/* Right arm holding % receipt ticket */}
      <path
        d="M156 114C174 116 184 104 182 88"
        stroke="#000000"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g transform="rotate(8 184 74)">
        <rect
          x="164"
          y="54"
          width="38"
          height="46"
          rx="5"
          fill="#f4ed36"
          stroke="#000000"
          strokeWidth="2.5"
        />
        <text
          x="183"
          y="85"
          textAnchor="middle"
          fill="#000000"
          fontSize="24"
          fontWeight="900"
          fontFamily="ui-monospace, monospace"
        >
          %
        </text>
      </g>
      <circle
        cx="178"
        cy="90"
        r="9"
        fill="#f9f5f2"
        stroke="#000000"
        strokeWidth="2.5"
      />

      {/* Coin / Card mascot body */}
      <circle
        cx="110"
        cy="108"
        r="52"
        fill="#f9f5f2"
        stroke="#000000"
        strokeWidth="3"
      />
      <circle
        cx="110"
        cy="108"
        r="43"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2"
        strokeDasharray="6 4"
      />

      {/* Blue cap / eyebrow band */}
      <path
        d="M66 80C76 58 144 58 154 80Z"
        fill="#3f31d9"
        stroke="#000000"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect
        x="82"
        y="46"
        width="56"
        height="22"
        rx="6"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <text
        x="110"
        y="62"
        textAnchor="middle"
        fill="#000000"
        fontSize="13"
        fontWeight="900"
        fontFamily="ui-monospace, monospace"
      >
        NO.01
      </text>

      {/* Big cartoon eyes */}
      <ellipse
        cx="95"
        cy="104"
        rx="10"
        ry="13"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <ellipse
        cx="125"
        cy="104"
        rx="10"
        ry="13"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <circle cx="97" cy="105" r="5" fill="#000000" />
      <circle cx="127" cy="105" r="5" fill="#000000" />
      <circle cx="99" cy="102" r="1.8" fill="#ffffff" />
      <circle cx="129" cy="102" r="1.8" fill="#ffffff" />

      {/* Cheek blush */}
      <ellipse cx="78" cy="119" rx="7" ry="4" fill="#f8c1ba" />
      <ellipse cx="142" cy="119" rx="7" ry="4" fill="#f8c1ba" />

      {/* Happy grin */}
      <path
        d="M95 123C101 134 119 134 125 123Z"
        fill="#000000"
        stroke="#000000"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M103 129C107 126 113 126 117 129"
        stroke="#f8c1ba"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function VaultIllustration() {
  return (
    <svg
      className="intent-art"
      viewBox="0 0 96 76"
      width="96"
      height="76"
      fill="none"
      aria-hidden="true"
    >
      {/* Safe box body */}
      <rect
        x="8"
        y="12"
        width="54"
        height="52"
        rx="6"
        fill="#b5c995"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <rect
        x="15"
        y="19"
        width="40"
        height="38"
        rx="4"
        fill="#f9f5f2"
        stroke="#000000"
        strokeWidth="2"
      />
      {/* Cartoon dial */}
      <circle
        cx="35"
        cy="38"
        r="13"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <circle cx="31" cy="36" r="2.2" fill="#000000" />
      <circle cx="39" cy="36" r="2.2" fill="#000000" />
      <path
        d="M31 42C33.5 45 36.5 45 39 42"
        stroke="#000000"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Coin stack buddy */}
      <ellipse
        cx="74"
        cy="58"
        rx="14"
        ry="5.5"
        fill="#f9cc73"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <path
        d="M60 47V58C60 61 66.3 63.5 74 63.5C81.7 63.5 88 61 88 58V47"
        fill="#f9cc73"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <ellipse
        cx="74"
        cy="47"
        rx="14"
        ry="5.5"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <path
        d="M60 36V47C60 50 66.3 52.5 74 52.5C81.7 52.5 88 50 88 47V36"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <ellipse
        cx="74"
        cy="36"
        rx="14"
        ry="5.5"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <text
        x="74"
        y="39"
        textAnchor="middle"
        fill="#000000"
        fontSize="10"
        fontWeight="900"
        fontFamily="ui-monospace, monospace"
      >
        %
      </text>
    </svg>
  );
}

export function DollarCardIllustration() {
  return (
    <svg
      className="intent-art"
      viewBox="0 0 96 76"
      width="96"
      height="76"
      fill="none"
      aria-hidden="true"
    >
      {/* Back tilt card */}
      <rect
        x="14"
        y="10"
        width="68"
        height="44"
        rx="6"
        transform="rotate(-7 14 10)"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
      />
      {/* Front No Blue card */}
      <rect
        x="12"
        y="22"
        width="70"
        height="44"
        rx="6"
        fill="#3f31d9"
        stroke="#000000"
        strokeWidth="2.5"
      />
      {/* EMV chip */}
      <rect
        x="21"
        y="33"
        width="14"
        height="11"
        rx="2.5"
        fill="#f9cc73"
        stroke="#000000"
        strokeWidth="2"
      />
      {/* Cartoon eyes on card */}
      <circle
        cx="54"
        cy="38"
        r="5.5"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2"
      />
      <circle
        cx="67"
        cy="38"
        r="5.5"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2"
      />
      <circle cx="55.5" cy="38.5" r="2.2" fill="#000000" />
      <circle cx="68.5" cy="38.5" r="2.2" fill="#000000" />
      {/* USD pill badge */}
      <rect
        x="21"
        y="50"
        width="32"
        height="10"
        rx="5"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2"
      />
      <text
        x="37"
        y="57.5"
        textAnchor="middle"
        fill="#000000"
        fontSize="7.5"
        fontWeight="900"
        fontFamily="ui-monospace, monospace"
      >
        USD $
      </text>
    </svg>
  );
}

export function MobileBankIllustration() {
  return (
    <svg
      className="intent-art"
      viewBox="0 0 96 76"
      width="96"
      height="76"
      fill="none"
      aria-hidden="true"
    >
      {/* Confetti bubble */}
      <circle
        cx="74"
        cy="20"
        r="13"
        fill="#f4ed36"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <text
        x="74"
        y="24"
        textAnchor="middle"
        fill="#000000"
        fontSize="12"
        fontWeight="900"
        fontFamily="ui-monospace, monospace"
      >
        QR
      </text>
      {/* Phone body */}
      <rect
        x="24"
        y="8"
        width="42"
        height="62"
        rx="6"
        fill="#f8c1ba"
        stroke="#000000"
        strokeWidth="2.5"
      />
      <rect
        x="30"
        y="15"
        width="30"
        height="42"
        rx="3"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth="2"
      />
      {/* Cartoon eyes inside phone screen */}
      <circle cx="40" cy="31" r="2.8" fill="#000000" />
      <circle cx="50" cy="31" r="2.8" fill="#000000" />
      <path
        d="M39 39C42 43 48 43 51 39"
        stroke="#000000"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="35"
        y="46"
        width="20"
        height="6"
        rx="3"
        fill="#3f31d9"
        stroke="#000000"
        strokeWidth="1.5"
      />
      <circle cx="45" cy="63" r="2.5" fill="#000000" />
    </svg>
  );
}
