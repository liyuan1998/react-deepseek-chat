import React, { useEffect, useRef } from 'react'
import { useChat } from './ChatContext'

export default function ChatMessages() {
  const { messages, loading, error, clearChat } = useChat()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  // 自动滚动到底部
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, loading]) // 当消息变化或加载状态变化时滚动

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#666' }}>会话共 {messages.length} 条</span>
        <button 
          onClick={clearChat} 
          style={{ 
            padding: '8px 12px', 
            backgroundColor: '#f5f5f5', 
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          清空
        </button>
      </div>
      
      {/* 消息容器，添加固定高度和滚动 */}
      <div style={{ 
        height: '400px', 
        overflowY: 'auto', 
        padding: '10px',
        marginTop: '12px',
        border: '1px solid #eee',
        borderRadius: '8px',
        backgroundColor: '#fafafa'
      }}>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {messages.map((m, i) => {
            // 为每条消息创建唯一的key
            const uniqueKey = `msg-${i}-${m.role}-${m.content.length}`;
            return (
            <li key={uniqueKey} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: m.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 16
            }}>
              {/* 角色标签 */}
              <div style={{ 
                fontSize: 12, 
                color: '#888', 
                marginBottom: 4,
                padding: '0 8px'
              }}>
                {m.role === 'user' ? '我' : m.role === 'assistant' ? 'AI助手' : '系统'}
              </div>
              
              {/* 消息气泡 */}
              <div style={{
                maxWidth: '80%',
                padding: '12px 16px',
                borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                backgroundColor: m.role === 'user' ? '#e1f3ff' : m.role === 'assistant' ? '#fff' : '#f0f0f0',
                border: '1px solid',
                borderColor: m.role === 'user' ? '#c7e6ff' : m.role === 'assistant' ? '#e6e6e6' : '#ddd',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                wordBreak: 'break-word'
              }}>
                {m.content || (i === messages.length - 1 && loading ? '...' : '')}
              </div>
            </li>
            );
          })}
        </ul>
        
        {/* 用于自动滚动的参考元素 */}
        <div ref={messagesEndRef} />
      </div>
      
      {error && <div style={{ color: '#d33', marginTop: 8, padding: '8px', backgroundColor: '#fff0f0', borderRadius: '4px' }}>
        <strong>错误：</strong>{error}
      </div>}
      
      {loading && <div style={{ 
        color: '#666', 
        marginTop: 8, 
        padding: '8px',
        textAlign: 'center',
        fontStyle: 'italic'
      }}>
        AI正在思考中...
      </div>}
    </div>
  )}