import React, { useState } from 'react'
import { useChat } from './ChatContext'

export default function SessionList() {
  const { 
    sessions, 
    currentSessionId, 
    createSession, 
    switchSession, 
    renameSession, 
    deleteSession 
  } = useChat()
  
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  // 开始编辑会话名称
  const startEdit = (id: string, name: string) => {
    setEditingId(id)
    setEditName(name)
  }

  // 保存编辑后的会话名称
  const saveEdit = () => {
    if (editingId && editName.trim()) {
      renameSession(editingId, editName.trim())
      setEditingId(null)
    }
  }

  return (
    <div style={{
      borderRight: '1px solid #eee',
      padding: '12px',
      width: '250px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
      }}>
        <h3 style={{ margin: 0 }}>会话列表</h3>
        <button 
          onClick={() => createSession()}
          style={{
            padding: '6px 12px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          新建
        </button>
      </div>

      <div style={{ 
        overflowY: 'auto',
        flex: 1
      }}>
        {sessions.map(session => (
          <div 
            key={session.id}
            style={{
              padding: '10px',
              marginBottom: '8px',
              backgroundColor: session.id === currentSessionId ? '#e6f7ff' : '#f9f9f9',
              borderRadius: '6px',
              cursor: 'pointer',
              border: '1px solid',
              borderColor: session.id === currentSessionId ? '#91d5ff' : '#eee',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            {editingId === session.id ? (
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={saveEdit}
                onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                autoFocus
                style={{ 
                  flex: 1,
                  padding: '4px',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
            ) : (
              <div 
                onClick={() => switchSession(session.id)}
                style={{ 
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {session.name}
                <div style={{ fontSize: '12px', color: '#999' }}>
                  {new Date(session.updatedAt).toLocaleString()}
                </div>
              </div>
            )}
            
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => startEdit(session.id, session.name)}
                style={{
                  padding: '4px 8px',
                  backgroundColor: '#f0f0f0',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                重命名
              </button>
              <button
                onClick={() => deleteSession(session.id)}
                style={{
                  padding: '4px 8px',
                  backgroundColor: '#ff4d4f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                删除
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}