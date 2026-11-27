import AiChatHeader from './components/AiChatHeader.jsx'
import AiChatInput from './components/AiChatInput.jsx'
import AiChatMessages from './components/AiChatMessages.jsx'
import useAiChat from './hooks/useAiChat.js'

export default function AiChat({ isOpen, onClose, onBackgroundReply }) {
  const {
    bottomRef,
    handleInputKeyDown,
    input,
    loading,
    messages,
    send,
    setInput,
  } = useAiChat({ isOpen, onBackgroundReply })

  return (
    <div
      className={`fixed inset-0 z-[999] flex items-end justify-end bg-[#080810b3] backdrop-blur-sm transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex h-full max-h-[620px] w-full max-w-[430px] flex-col rounded-t-3xl border-l border-t border-gsborder2 bg-gssurface shadow-2xl sm:rounded-tl-3xl">
        <AiChatHeader onClose={onClose} />
        <AiChatMessages bottomRef={bottomRef} messages={messages} />
        <AiChatInput
          input={input}
          loading={loading}
          onChange={setInput}
          onKeyDown={handleInputKeyDown}
          onSend={send}
        />
      </div>
    </div>
  )
}
