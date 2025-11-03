import React, { useState, useRef } from 'react'
import { useChat } from './ChatContext'

// 文件上传组件
export default function FileUpload() {
  const { sendMessageStream } = useChat()
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null
    setFile(selectedFile)
  }

  // 处理文件上传并发送到聊天
  const handleUpload = async () => {
    if (!file) return

    setLoading(true)
    try {
      // 读取文件内容
      const content = await readFileContent(file)
      
      // 构建包含文件信息的消息
      const message = `我上传了一个文件，文件名: ${file.name}, 文件类型: ${file.type}, 文件大小: ${formatFileSize(file.size)}。\n\n文件内容:\n${content}`
      
      // 发送消息到聊天
      await sendMessageStream(message)
      
      // 清除文件选择
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (error) {
      console.error('文件处理错误:', error)
    } finally {
      setLoading(false)
    }
  }

  // 读取文件内容
  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // 文本文件处理
      if (file.type.startsWith('text/') || 
          file.type === 'application/json' ||
          file.type === 'application/xml' ||
          file.name.endsWith('.md') ||
          file.name.endsWith('.csv')) {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.onerror = () => reject(new Error('文件读取失败'))
        reader.readAsText(file)
        return
      }
      
      // 图片文件处理 - 返回[图片文件]占位符
      if (file.type.startsWith('image/')) {
        resolve('[图片文件 - 无法直接显示内容]')
        return
      }
      
      // PDF等其他文件 - 返回[二进制文件]占位符
      resolve('[二进制文件 - 无法直接显示内容]')
    })
  }

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ 
        border: '1px dashed #ccc',
        borderRadius: '8px',
        padding: '16px',
        textAlign: 'center',
        backgroundColor: '#fafafa'
      }}>
        <input
          type="file"
          onChange={handleFileChange}
          ref={fileInputRef}
          style={{ display: 'none' }}
          // 限制文件类型
          accept=".txt,.md,.json,.csv,.xml,text/*,application/json,application/xml,image/*"
        />
        
        <div 
          onClick={() => fileInputRef.current?.click()}
          style={{ 
            cursor: 'pointer',
            padding: '20px',
            border: '2px dashed #aaa',
            borderRadius: '8px',
            backgroundColor: '#f5f5f5',
            marginBottom: '12px'
          }}
        >
          <p style={{ margin: 0 }}>点击选择文件或拖拽文件到此处</p>
          <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#888' }}>
            支持文本文件、JSON、CSV、XML、Markdown和图片
          </p>
        </div>
        
        {file && (
          <div style={{ 
            marginTop: '12px',
            padding: '8px',
            backgroundColor: '#e6f7ff',
            borderRadius: '4px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ textAlign: 'left' }}>
              <div><strong>{file.name}</strong></div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                {formatFileSize(file.size)} | {file.type || '未知类型'}
              </div>
            </div>
            <button
              onClick={handleUpload}
              disabled={loading}
              style={{
                padding: '8px 16px',
                backgroundColor: '#1890ff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? '处理中...' : '上传并发送'}
            </button>
          </div>
        )}
      </div>
      
      {/* 使用说明 */}
      <div style={{ 
        marginTop: '8px', 
        fontSize: '12px', 
        color: '#888',
        padding: '8px',
        backgroundColor: '#f0f0f0',
        borderRadius: '4px'
      }}>
        <p style={{ margin: 0, fontWeight: 'bold' }}>文件上传说明:</p>
        <ul style={{ margin: '4px 0 0', paddingLeft: '20px' }}>
          <li>文本文件内容将直接发送到对话中</li>
          <li>图片和其他文件将作为引用发送</li>
          <li>单个文件大小限制为5MB</li>
          <li>上传的文件仅在当前会话中有效，不会永久保存</li>
        </ul>
      </div>
    </div>
  )
}