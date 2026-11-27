export default function AiChatMessages({ bottomRef, messages }) {
  return (
    <div className="ai-scroll flex-1 space-y-3 overflow-y-auto p-4">
      {messages.map((message, index) => (
        <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <p
            className={`max-w-[90%] whitespace-pre-line rounded-xl px-4 py-3 text-sm leading-relaxed ${
              message.role === 'user'
                ? 'rounded-br-sm bg-gsaccent text-white'
                : 'rounded-bl-sm bg-gssurface2 text-gstext'
            }`}
          >
            {message.content}
          </p>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
