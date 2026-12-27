const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

function Svg({ size = 20, strokeWidth, children, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      {...base}
      strokeWidth={strokeWidth ?? base.strokeWidth}
    >
      {children}
    </svg>
  );
}

export const UserIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7" />
  </Svg>
);
export const UserPlusIcon = (p) => (
  <Svg size={28} {...p}>
    <circle cx="9.5" cy="8" r="3.8" />
    <path d="M2.5 20.5c0-3.8 3.1-6.2 7-6.2 1.2 0 2.3.2 3.3.7" />
    <line x1="18" y1="14" x2="18" y2="21" />
    <line x1="14.5" y1="17.5" x2="21.5" y2="17.5" />
  </Svg>
);
export const MailIcon = (p) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </Svg>
);
export const LockIcon = (p) => (
  <Svg {...p}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </Svg>
);
export const KeyIcon = (p) => (
  <Svg {...p}>
    <circle cx="8" cy="15" r="4" />
    <path d="M10.8 12.2L20 3M16 7l3 3M14 9l2 2" />
  </Svg>
);
export const EyeIcon = ({ open }) =>
  open ? (
    <Svg size={22}>
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </Svg>
  ) : (
    <Svg size={22}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  );
export const ArrowIcon = () => (
  <Svg size={20} strokeWidth={2.4} className="xv-arrow">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </Svg>
);
export const ArrowLeftIcon = (p) => (
  <Svg size={18} strokeWidth={2.4} {...p}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </Svg>
);
export const CheckIcon = ({ size = 18, strokeWidth = 2.6 }) => (
  <Svg size={size} strokeWidth={strokeWidth}>
    <polyline points="20 6 9 17 4 12" />
  </Svg>
);
export const ShieldCheckIcon = (p) => (
  <Svg size={24} {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="8.5 12 11 14.5 15.5 9.5" />
  </Svg>
);
export const SearchCheckIcon = (p) => (
  <Svg size={24} {...p}>
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.5" y2="16.5" />
    <polyline points="8 11 10.3 13.2 14 9" />
  </Svg>
);
export const PaletteIcon = (p) => (
  <Svg size={24} {...p}>
    <path d="M12 3a9 9 0 100 18c1.1 0 1.8-.9 1.5-1.9-.3-1 .4-2.1 1.5-2.1H17a4 4 0 004-4c0-5-4-10-9-10z" />
    <circle cx="7.5" cy="11" r="1" fill="currentColor" />
    <circle cx="10.5" cy="7.2" r="1" fill="currentColor" />
    <circle cx="15" cy="8" r="1" fill="currentColor" />
  </Svg>
);
export const ChartIcon = (p) => (
  <Svg size={24} {...p}>
    <polyline points="3 17 9 11 13 15 21 6" />
    <polyline points="15 6 21 6 21 12" />
  </Svg>
);
export const RocketIcon = (p) => (
  <Svg size={24} {...p}>
    <path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2" />
    <path d="M12 15l-3-3a22 22 0 012-4 12.9 12.9 0 0111-5c0 2.7-.8 7.5-5 11a22 22 0 01-4 2z" />
    <path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" />
  </Svg>
);
export const AlertIcon = (p) => (
  <Svg size={18} {...p}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </Svg>
);
export const InfoIcon = (p) => (
  <Svg size={18} {...p}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </Svg>
);
export const ShieldKeyIcon = (p) => (
  <Svg size={34} strokeWidth={1.8} {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <circle cx="12" cy="10.5" r="2" />
    <path d="M12 12.5V16" />
  </Svg>
);
export const MailOpenIcon = (p) => (
  <Svg size={34} strokeWidth={1.8} {...p}>
    <path d="M3 9.5l9-6 9 6V19a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <path d="M3 9.5l9 6 9-6" />
  </Svg>
);
