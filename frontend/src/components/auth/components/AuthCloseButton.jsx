export default function AuthCloseButton({ ariaLabel, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-full text-2xl leading-none text-gstext transition hover:bg-gssurface2 hover:text-gsaccent"
      aria-label={ariaLabel}
    >
      {'\u00d7'}
    </button>
  )
}
