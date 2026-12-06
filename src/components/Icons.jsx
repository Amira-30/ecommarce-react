const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function Svg({ size = 20, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function CartIcon({ size = 20 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
        <path d="M2.5 3h2.2l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.7a1.6 1.6 0 0 0 1.6-1.3L21 7H6" />
      </g>
    </Svg>
  );
}

export function HeartIcon({ size = 20, filled = false }) {
  return (
    <Svg size={size}>
      <path
        {...base}
        fill={filled ? "currentColor" : "none"}
        d="M12 20.4s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 8.3a4.1 4.1 0 0 1 7.5 2.7c0 4.8-7.5 9.4-7.5 9.4Z"
      />
    </Svg>
  );
}

export function UserIcon({ size = 20 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <circle cx="12" cy="8" r="3.6" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </g>
    </Svg>
  );
}

export function SearchIcon({ size = 18 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4.5 4.5" />
      </g>
    </Svg>
  );
}

export function StarIcon({ size = 14, filled = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function TrashIcon({ size = 18 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M4 7h16" />
        <path d="M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7" />
        <path d="M6.5 7l.8 12.2a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />
      </g>
    </Svg>
  );
}

export function PlusIcon({ size = 16 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M12 5v14M5 12h14" />
      </g>
    </Svg>
  );
}

export function MinusIcon({ size = 16 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M5 12h14" />
      </g>
    </Svg>
  );
}

export function MenuIcon({ size = 22 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </g>
    </Svg>
  );
}

export function CloseIcon({ size = 18 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M6 6l12 12M18 6 6 18" />
      </g>
    </Svg>
  );
}

export function TruckIcon({ size = 22 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M2.5 6.5h10v10h-10z" />
        <path d="M12.5 10h4l3 3v3.5h-7" />
        <circle cx="6" cy="18" r="1.6" />
        <circle cx="16.5" cy="18" r="1.6" />
      </g>
    </Svg>
  );
}

export function ShieldIcon({ size = 22 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M12 3.2 5 6v5.5c0 4.4 3 7.6 7 9.3 4-1.7 7-4.9 7-9.3V6z" />
        <path d="m9 12 2.2 2.2L15.5 10" />
      </g>
    </Svg>
  );
}

export function ReturnIcon({ size = 22 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M4 9a8 8 0 1 1 1.6 8" />
        <path d="M4 4v5h5" />
      </g>
    </Svg>
  );
}

export function SupportIcon({ size = 22 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1" />
        <path d="M4.5 13a2 2 0 0 1 2 2v1.5a2 2 0 0 1-2 2H4a1.5 1.5 0 0 1-1.5-1.5v-2A1.5 1.5 0 0 1 4 13.5z" />
        <path d="M19.5 13a2 2 0 0 1 2 2v2a1.5 1.5 0 0 1-1.5 1.5h-.5a2 2 0 0 1-2-2v-1.5a2 2 0 0 1 2-2z" />
      </g>
    </Svg>
  );
}

export function ChevronRightIcon({ size = 16 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="m9 5 7 7-7 7" />
      </g>
    </Svg>
  );
}

export function LeafIcon({ size = 20 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="M20 4c0 8-4.6 13-11 13H5c0-7 5-13 15-13z" />
        <path d="M4 20c2.5-5 6-8 11-10" />
      </g>
    </Svg>
  );
}

export function CheckIcon({ size = 18 }) {
  return (
    <Svg size={size}>
      <g {...base}>
        <path d="m4.5 12.5 5 5 10-11" />
      </g>
    </Svg>
  );
}
