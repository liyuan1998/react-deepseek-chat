import React, { createContext, useContext, useEffect, useRef, useState } from 'react'

type Role = 'system' | 'user' | 'assistant'
export interface ChatMessage { role: Role; content: string }

// 会话接口定义
export interface ChatSession {
  id: string
  name: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

interface ChatContextValue {
  // 会话管理
  sessions: ChatSession[]
  currentSessionId: string
  messages: ChatMessage[]
  createSession: (name?: string) => void
  switchSession: (sessionId: string) => void
  renameSession: (sessionId: string, name: string) => void
  deleteSession: (sessionId: string) => void
  
  // 消息管理
  loading: boolean
  error: string
  sendMessageStream: (prompt: string) => Promise<void>
  stopStream: () => void
  clearChat: () => void
}

const INIT_MESSAGES: ChatMessage[] = [
  { role: 'system', content: '你可以和 DeepSeek 聊天了，有任何问题请随时提问！' }
]

// 本地存储键
const STORAGE_KEY = 'deepseek-chat-sessions'

const ChatContext = createContext<ChatContextValue | null>(null)

const API_URL = import.meta.env.VITE_DEEPSEEK_API_URL as string
const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY as string

export function ChatProvider({ children }: { children: React.ReactNode }) {
  // 会话管理状态
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string>('')
  
  // 当前会话的消息、加载状态和错误
  const [messages, setMessages] = useState<ChatMessage[]>([...INIT_MESSAGES])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  // 初始化：从本地存储加载会话
  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem(STORAGE_KEY)
      if (savedSessions) {
        const parsed = JSON.parse(savedSessions) as ChatSession[]
        if (parsed.length > 0) {
          setSessions(parsed)
          // 默认选择最近更新的会话
          const latestSession = parsed.sort((a, b) => b.updatedAt - a.updatedAt)[0]
          setCurrentSessionId(latestSession.id)
          setMessages(latestSession.messages)
        } else {
          // 如果没有会话，创建一个新会话
          createSession('新会话')
        }
      } else {
        // 如果没有保存的会话，创建一个新会话
        createSession('新会话')
      }
    } catch (e) {
      console.error('加载会话失败:', e)
      createSession('新会话')
    }
  }, [])

  // 保存会话到本地存储
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
    }
  }, [sessions])

  // 创建新会话
  function createSession(name = '新会话') {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      name: name,
      messages: [...INIT_MESSAGES],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    
    setSessions(prev => [...prev, newSession])
    setCurrentSessionId(newSession.id)
    setMessages([...INIT_MESSAGES])
    setError('')
  }

  // 切换会话
  function switchSession(sessionId: string) {
    const session = sessions.find(s => s.id === sessionId)
    if (session) {
      setCurrentSessionId(sessionId)
      setMessages(session.messages)
      setError('')
    }
  }

  // 重命名会话
  function renameSession(sessionId: string, name: string) {
    setSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, name, updatedAt: Date.now() } 
        : session
    ))
  }

  // 删除会话
  function deleteSession(sessionId: string) {
    // 先检查是否删除的是当前会话
    const isCurrentSession = sessionId === currentSessionId
    
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== sessionId)
      return filtered
    })
    
    // 在状态更新后处理会话切换
    setTimeout(() => {
      if (isCurrentSession) {
        // 获取最新的会话列表
        const updatedSessions = [...sessions].filter(s => s.id !== sessionId)
        
        if (updatedSessions.length > 0) {
          // 切换到第一个可用会话
          const nextSession = updatedSessions[0]
          setCurrentSessionId(nextSession.id)
          setMessages(nextSession.messages)
        } else {
          // 如果没有会话了，创建一个新会话
          createSession('新会话')
        }
      }
    }, 0)
  }

  // 更新当前会话的消息
  useEffect(() => {
    if (currentSessionId && messages.length > 0) {
      setSessions(prev => prev.map(session => 
        session.id === currentSessionId 
          ? { ...session, messages, updatedAt: Date.now() } 
          : session
      ))
    }
  }, [currentSessionId, messages])

  async function sendMessageStream(prompt: string) {
    setError('')
    setLoading(true)

    const userMsg: ChatMessage = { role: 'user', content: prompt }
    const reqMessages = [...messages, userMsg]
    setMessages(reqMessages)

    let aiContent = ''
    const aiMsg: ChatMessage = { role: 'assistant', content: '' }
    setMessages(cur => [...cur, aiMsg])

    try {
      abortRef.current = new AbortController()
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: reqMessages,
          stream: true
        }),
        signal: abortRef.current.signal
      })
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)

      const reader = resp.body!.getReader()
      const decoder = new TextDecoder()
      let done = false
      while (!done) {
        const { value, done: isDone } = await reader.read()
        if (isDone) {
          done = true
          break
        }
        const chunk = decoder.decode(value)
        chunk.split('\n').forEach(line => {
          if (line.startsWith('data: ') && !line.includes('[DONE]')) {
            try {
              const delta = JSON.parse(line.replace(/^data: /, ''))
              const token = delta?.choices?.[0]?.delta?.content || ''
              if (token) {
                aiContent += token
                setMessages(cur => {
                  const next = [...cur]
                  next[next.length - 1] = { ...aiMsg, content: aiContent }
                  return next
                })
              }
            } catch {}
          }
        })
      }
      setLoading(false)
    } catch (e: any) {
      setLoading(false)
      setError('出错了: ' + (e?.message || String(e)))
    }
  }

  function stopStream() {
    abortRef.current?.abort()
    setLoading(false)
  }

  function clearChat() {
    const clearedMessages = [...INIT_MESSAGES]
    setMessages(clearedMessages)
    setError('')
    
    // 更新当前会话
    if (currentSessionId) {
      setSessions(prev => prev.map(session => 
        session.id === currentSessionId 
          ? { ...session, messages: clearedMessages, updatedAt: Date.now() } 
          : session
      ))
    }
  }

  return (
    <ChatContext.Provider value={{
      sessions,
      currentSessionId,
      messages,
      createSession,
      switchSession,
      renameSession,
      deleteSession,
      loading,
      error,
      sendMessageStream,
      stopStream,
      clearChat
    }}>
      {children}
    </ChatContext.Provider>
  )
}

// 自定义Hook，用于在组件中访问ChatContext
export function useChat(): ChatContextValue {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat必须在ChatProvider内部使用')
  }
  return context
}