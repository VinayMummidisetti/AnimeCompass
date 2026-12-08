import type { SVGProps } from 'react';

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function CiscoLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 72 40" fill="none" aria-label="Cisco Networking Academy" {...props}>
      {/* Cisco bridge/wave bars */}
      <rect x="6" y="13" width="3" height="7" rx="1.5" fill="#38BDF8" />
      <rect x="13" y="9" width="3" height="11" rx="1.5" fill="#38BDF8" />
      <rect x="20" y="4" width="3" height="16" rx="1.5" fill="#38BDF8" />
      <rect x="27" y="9" width="3" height="11" rx="1.5" fill="#38BDF8" />
      <rect x="34" y="13" width="3" height="7" rx="1.5" fill="#38BDF8" />
      <rect x="41" y="9" width="3" height="11" rx="1.5" fill="#38BDF8" />
      <rect x="48" y="4" width="3" height="16" rx="1.5" fill="#38BDF8" />
      <rect x="55" y="9" width="3" height="11" rx="1.5" fill="#38BDF8" />
      <rect x="62" y="13" width="3" height="7" rx="1.5" fill="#38BDF8" />
      <text
        x="36"
        y="34"
        textAnchor="middle"
        fill="#E2E8F0"
        fontSize="11"
        fontWeight="800"
        letterSpacing="2.5"
        fontFamily="Inter, system-ui, sans-serif"
      >
        CISCO
      </text>
    </svg>
  );
}

export function IbmLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 72 32" fill="none" aria-label="IBM" {...props}>
      <defs>
        <pattern id="ibmStripes" width="72" height="3.5" patternUnits="userSpaceOnUse">
          <rect width="72" height="2.1" fill="#60A5FA" />
        </pattern>
      </defs>
      <text
        x="36"
        y="25"
        textAnchor="middle"
        fill="url(#ibmStripes)"
        fontSize="26"
        fontWeight="900"
        letterSpacing="2"
        fontFamily="Georgia, serif"
      >
        IBM
      </text>
    </svg>
  );
}

export function DatamitesLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-label="DataMites" {...props}>
      {/* Stylized DataMites geometric M + data nodes */}
      <path
        d="M8 34V14L24 27L40 14V34"
        stroke="#60A5FA"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="14" r="3" fill="#38BDF8" />
      <circle cx="24" cy="27" r="3" fill="#A855F7" />
      <circle cx="40" cy="14" r="3" fill="#38BDF8" />
      <circle cx="8" cy="34" r="2.5" fill="#60A5FA" />
      <circle cx="40" cy="34" r="2.5" fill="#60A5FA" />
    </svg>
  );
}

export function IiscCenseLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 40" fill="none" aria-label="IISc CeNSE" {...props}>
      {/* Dotted nano-mesh accent */}
      <circle cx="42" cy="7" r="1.4" fill="#F43F5E" />
      <circle cx="48" cy="6" r="1.5" fill="#F43F5E" />
      <circle cx="54" cy="5" r="1.7" fill="#FB7185" />
      <circle cx="60" cy="7" r="1.6" fill="#F43F5E" />
      <circle cx="45" cy="11" r="1.4" fill="#FB7185" />
      <circle cx="51" cy="10" r="1.6" fill="#F43F5E" />
      <circle cx="57" cy="11" r="1.7" fill="#FB7185" />
      <text
        x="40"
        y="26"
        textAnchor="middle"
        fill="#E2E8F0"
        fontSize="14"
        fontWeight="800"
        letterSpacing="0.8"
        fontFamily="Inter, system-ui, sans-serif"
      >
        CeNSE
      </text>
      <text
        x="40"
        y="36"
        textAnchor="middle"
        fill="#FB7185"
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Inter, system-ui, sans-serif"
      >
        IISc BENGALURU
      </text>
    </svg>
  );
}

export function EdxLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 72 34" fill="none" aria-label="edX" {...props}>
      <text
        x="36"
        y="25"
        textAnchor="middle"
        fill="#F8FAFC"
        fontSize="24"
        fontWeight="900"
        letterSpacing="-0.5"
        fontFamily="Inter, system-ui, sans-serif"
      >
        ed
        <tspan fill="#38BDF8">X</tspan>
      </text>
    </svg>
  );
}
