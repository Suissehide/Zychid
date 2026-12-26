export const Logo = () => (
  <span className="display inline-flex items-center text-[31px] leading-[27px]">
    <span className="sr-only">Elorace</span>
    <span aria-hidden>EL</span>
    <svg
      aria-hidden="true"
      className="mx-px h-[25px] w-[18px]"
      preserveAspectRatio="none"
      viewBox="0 0 36 48"
    >
      <path className="fill-primary" d="M4 0h28l4 4v40l-4 4H4l-4-4V4z" />
      <path
        className="stroke-ground"
        d="M9 21l9-8 9 8M9 33l9-8 9 8"
        fill="none"
        strokeWidth="4.5"
      />
    </svg>
    <span aria-hidden>RACE</span>
  </span>
)
