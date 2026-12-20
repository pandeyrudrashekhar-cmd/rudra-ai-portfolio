import { useId } from "react";

// Original, scalable cover illustrations. Each symbol has a different silhouette.
export function Art({ id }: { id: string }) {
  const prefix = "art" + useId().replace(/[^a-z0-9]/gi, "");
  const url = (n: string) => "url(#" + prefix + n + ")";
  const [hi, mid, base] =
    id === "career"
      ? ["#87eaff", "#297dff", "#0c2293"]
      : id === "craft"
        ? ["#ffbcfe", "#ae5eff", "#3e1197"]
        : ["#96ffdb", "#08bfaa", "#004a5e"];
  return (
    <svg
      className={"art " + id}
      viewBox="0 0 400 218"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={prefix + "bg"} r=".68">
          <stop stopColor={mid} stopOpacity=".65" />
          <stop offset="1" stopColor={base} stopOpacity=".12" />
        </radialGradient>
        <linearGradient id={prefix + "a"} x1=".2" x2=".7" y2="1">
          <stop stopColor="white" />
          <stop offset=".26" stopColor={hi} />
          <stop offset=".69" stopColor={mid} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={prefix + "b"} x2="1" y2=".33">
          <stop stopColor={base} />
          <stop offset=".34" stopColor={mid} />
          <stop offset=".64" stopColor={hi} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <pattern
          id={prefix + "grid"}
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
          patternTransform={
            id === "craft" ? "matrix(1 .5 -1 .5 0 0)" : "rotate(-18)"
          }
        >
          <path d="M32 0H0V32" fill="none" stroke={hi} opacity=".13" />
        </pattern>
      </defs>
      <path fill={url("bg")} d="M0 0h400v218H0z" />
      <path fill={url("grid")} d="M0 0h400v218H0z" />
      <g fill="none" stroke={hi} opacity=".22">
        {id === "career" &&
          [94, 121, 162].map((r) => <circle key={r} cx="200" cy="109" r={r} />)}
        {id === "price" &&
          [0, 1, 2].map((i) => (
            <path
              key={i}
              transform={"translate(0 " + i * 18 + ")"}
              d="M-5 159L60 116 105 136 150 98 252 112 291 58 330 69 410 10"
            />
          ))}
      </g>
      <g className="symbol" strokeLinejoin="round">
        {id === "career" ? (
          <g transform="translate(200 109) rotate(8)">
            <circle
              r="65"
              cy="6"
              fill={url("b")}
              stroke={base}
              strokeWidth="3"
            />
            <circle r="64" fill={url("a")} stroke={hi} strokeWidth="2" />
            <circle r="56" fill={base} stroke={mid} />
            <circle
              r="51"
              fill={url("bg")}
              stroke={hi}
              strokeDasharray="1 5.4"
              strokeWidth="5"
            />
            <path d="M34-42L6 16-36 41-10-15Z" fill={url("b")} />
            <path d="M34-42L6 16 0 0-10-15Z" fill="white" />
            <path d="M34-42L0 0 6 16Z" fill={hi} />
            <circle r="5" fill="white" stroke={mid} strokeWidth="2" />
          </g>
        ) : id === "craft" ? (
          <g transform="translate(200 70)">
            {[78, 39, 0].map((y) => (
              <g key={y} transform={"translate(0 " + y + ")"}>
                <path
                  d="M-77-1v10Q-77 13-70 17L-8 48Q0 52 8 48L70 17Q77 13 77 9V0"
                  fill={url("b")}
                  stroke={mid}
                />
                <path
                  d="M-70-8L-8-39Q0-43 8-39L70-8Q84-1 70 6L8 37Q0 41-8 37L-70 6Q-84-1-70-8Z"
                  fill={url("a")}
                  stroke={hi}
                  strokeWidth="1.5"
                />
                <path d="M-61-1L0-32 61-1 0 30Z" fill={base} opacity=".5" />
              </g>
            ))}
            <path
              d="M0-26Q5-5 44-2Q6 0 0 23Q-6 0-44-2Q-6-5 0-26"
              fill="white"
            />
          </g>
        ) : (
          <g transform="translate(198 115) rotate(-14)">
            <path d="M48-43l19 17 4 92-27 3z" fill={url("b")} stroke={hi} />
            <path
              d="M-49-43h97l8 101q1 11-10 11h-95q-11 0-10-11z"
              fill={url("a")}
              stroke={hi}
              strokeWidth="2"
            />
            <path
              d="M-23-28v-20a23 23 0 0146 0v20"
              stroke={base}
              opacity=".55"
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M-23-32v-20a23 23 0 0146 0v20"
              stroke="white"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M-22 8l22 22 22-22M0-5v32"
              stroke="white"
              strokeLinecap="round"
              fill="none"
              strokeWidth="9"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
