import './App.css'
import { ChatProvider } from './chat/ChatContext'
import ChatMessages from './chat/ChatMessages'
import ChatInput from './chat/ChatInput'
import SessionList from './chat/SessionList'
import FileUpload from './chat/FileUpload'

function App() {
  return (
    <ChatProvider>
      <div style={{ 
        display: 'flex', 
        overflow: 'hidden'
      }}>
        {/* 左侧会话列表 */}
        <SessionList />
        
        {/* 右侧聊天区域 */}
        <div style={{ 
          flex: 1, 
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden'
        }}>
          <h1 style={{ margin: '0 0 16px 0' }}>DeepSeek Chat</h1>
          
          {/* 文件上传区域 */}
          <FileUpload />
          
          {/* 聊天消息区域 */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            <ChatMessages />
          </div>
          
          {/* 输入框区域 */}
          <div style={{ marginTop: '16px' }}>
            <ChatInput />
          </div>
        </div>
      </div>
    </ChatProvider>
  )
}

export default App
