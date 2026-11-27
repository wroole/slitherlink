export default function AiChatInput({ input, loading, onChange, onKeyDown, onSend }) {
  return (
    <div className="border-t border-gsborder bg-gssurface p-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          maxLength={500}
          placeholder="Ask me about the game..."
          className="w-full rounded-lg border border-gsborder bg-gssurface2 px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
        />
        <button
          type="button"
          onClick={onSend}
          disabled={loading}
          className="rounded-lg bg-gsaccent px-4 py-2 font-semibold text-white transition hover:bg-gsaccent2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send
        </button>
      </div>
      {loading && (
        <p className="mt-2 text-center text-xs text-gsmuted">Connecting to AI service...</p>
      )}
    </div>
  )
}
