export default function AiChatHeader({ onClose }) {
  return (
    <div className="flex items-center justify-between border-b border-gsborder px-5 py-4">
      <h3 className="text-base font-semibold">Slitherlink AI Helper</h3>
      <button
        type="button"
        onClick={onClose}
        className="flex h-8 w-8 items-center justify-center rounded-full text-2xl leading-none text-gstext transition hover:bg-gssurface2 hover:text-gsaccent"
      >
        {'\u00d7'}
      </button>
    </div>
  )
}
