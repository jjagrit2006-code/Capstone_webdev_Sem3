export function BrandLogo({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#2563EB" />
      <path
        d="M11 23.5L16.2 12.5H19.8L25 23.5H21.6L20.6 21.2H15.4L14.4 23.5H11ZM16.5 18.6H19.5L18 15L16.5 18.6Z"
        fill="white"
      />
      <circle cx="27" cy="9" r="2.5" fill="#93C5FD" />
    </svg>
  );
}
