import React, { useState } from 'react'
import { useChat } from './ChatContext'

export default function ChatInput() {
  const { sendMessageStream, loading, stopStream } = useChat()
  const [value, setValue] = useState('')

  async function onSend() {
    const v = value.trim()
    if (!v) return
    setValue('')
    await sendMessageStream(v)
  }

  return (
    <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
      <input
        placeholder="输入你的问题..."
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            onSend()
          }
        }}
        style={{ flex: 1, padding: 12, border: '1px solid #ddd', borderRadius: 8 }}
      />
      {!loading ? (
        <button onClick={onSend} style={{ padding: '12px 20px' }}>发送</button>
      ) : (
        <button onClick={stopStream} style={{ padding: '12px 20px' }}>停止</button>
      )}
    </div>
  )
}