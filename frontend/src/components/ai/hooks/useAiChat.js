import { useEffect, useRef, useState } from 'react'
import { sendAiMessage } from '../../../api/ai.js'
import { INITIAL_MESSAGES } from '../constants.js'

export default function useAiChat({ isOpen, onBackgroundReply }) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const isOpenRef = useRef(isOpen)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    isOpenRef.current = isOpen
  }, [isOpen])

  async function send() {
    const message = input.trim()
    if (!message || loading) return

    setMessages((prev) => [...prev, { role: 'user', content: message }])
    setInput('')
    setLoading(true)

    try {
      const data = await sendAiMessage(message)
      setMessages((prev) => [...prev, { role: 'ai', content: data.content }])
      if (!isOpenRef.current) {
        onBackgroundReply?.(data.content)
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', content: `Error connecting to AI service. ${err.message}` },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleInputKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send()
    }
  }

  return {
    bottomRef,
    handleInputKeyDown,
    input,
    loading,
    messages,
    send,
    setInput,
  }
}
