export function Escudo() {
  return (
    <svg viewBox="0 0 200 185" aria-hidden="true" fill="currentColor">
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          stroke="#183566"
          strokeWidth="7"
          key={a}
          transform={"rotate(" + a + " 100 99)"}
          d="M100 5 147 38 113 80 100 71 87 80 53 38Z"
        />
      ))}
    </svg>
  );
}
export function Ilustracao({ arma }: { arma: string }) {
  const direto = arma === "Chute Direto";
  return (
    <svg className="voleio" viewBox="0 0 320 164" aria-hidden="true">
      <defs>
        <path
          id="peca"
          d="M0 0H10C14 0 6-9 15-9S16 0 20 0H30V10C30 14 21 6 21 15S30 16 30 20V30H20C16 30 24 21 15 21S14 30 10 30H0V20C0 16-9 24-9 15S0 14 0 10Z"
        />
      </defs>
      <path fill="#2765ff" d="M70 164 264 0H320V98L214 164Z" />
      <path
        fill="#77bcff"
        d="M111 145 289 0H302ZM191 161 320 60V69ZM247 164 320 112V119Z"
      />
      <path
        stroke="#9deaff"
        strokeWidth="1"
        d="M69 115 251 4M156 154 310 61M220 152 320 87"
      />
      {direto ? (
        <g fill="#8bdaff">
          <use
            href="#peca"
            transform="translate(167 45) rotate(-26) scale(.7)"
          />
          <use
            href="#peca"
            transform="translate(270 3) rotate(24) scale(1.2)"
          />
          <use
            href="#peca"
            transform="translate(252 118) rotate(-19) scale(.56)"
          />
          <use
            href="#peca"
            transform="translate(132 62) rotate(-31) scale(.32)"
          />
          <use
            href="#peca"
            transform="translate(302 126) rotate(20) scale(.88)"
            fill="#336cff"
          />
        </g>
      ) : (
        <g fill="none" stroke="#98dbff">
          {[35, 57, 78].map((n) => (
            <circle key={n} cx="224" cy="83" r={n} />
          ))}
        </g>
      )}
      {/* Silhueta em voleio */}
      <g fill="#07102a" stroke="#07102a" strokeLinejoin="round">
        <path d="M201 40 197 31 200 22 197 19 205 20 204 16 211 18 217 15 216 18 224 20 222 23 225 30 222 39 219 41 217 48 208 49 205 44 201 45Z" />
        <path d="M208 39 222 42 236 46 245 53 261 50 275 42 285 43 275 49 268 50 253 59 235 64 228 77 226 87 219 91 194 79 196 71 202 59 190 66 178 80 169 83 173 75 178 73 185 59 201 47Z" />
        <path d="M198 76 225 85 232 103 217 111 213 100 198 99 178 89 186 73Z" />
        <path d="M183 76 167 67 157 66 141 61 130 57 126 44 122 47 121 60 127 65 143 74 155 79 180 91Z" />
        <path d="M218 105 230 99 235 115 255 139 269 141 278 146 273 149 251 148 248 141 224 121Z" />
        <circle cx="105" cy="49" r="13" />
      </g>
      <path
        fill="#4174e7"
        d="m198 73 14 6-14-2 10 3-13-1Zm27-14 5-9 8 5Zm-20-12 6-4 6 5-6-2Zm14 56 11-5 1 2Zm-42-17 8-11 2 1Zm-48-25 20 8-7-4Zm99 55 20 20-15-18ZM98 43l8-3 5 6-4 6-8-2Zm12 11 6-4-3 6-5 3Z"
      />
    </svg>
  );
}
