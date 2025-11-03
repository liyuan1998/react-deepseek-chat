# React + TypeScript + Vite + DeepSeek Chat

这是一个基于React、TypeScript和Vite的DeepSeek聊天应用，支持流式对话、多会话管理和文件上传功能。

## 功能特点

- 💬 **流式对话**: 实时显示AI回复，支持打字机效果
- 📁 **多会话管理**: 创建、切换、重命名和删除会话，自动保存会话历史
- 📤 **文件上传**: 支持上传文本文件、JSON、CSV、XML、Markdown和图片到对话中
- 🎨 **美观界面**: 聊天气泡样式，自动滚动定位
- 🔒 **环境变量配置**: 通过.env文件安全配置API密钥

## 快速开始

1. 克隆项目并安装依赖:
```bash
pnpm install
```

2. 创建环境变量文件:
```bash
cp .env.example .env.local
```

3. 编辑`.env.local`文件，填入你的DeepSeek API密钥:
```
VITE_DEEPSEEK_API_URL=https://api.deepseek.com/v1/chat/completions
VITE_DEEPSEEK_API_KEY=你的API密钥
```

4. 启动开发服务器:
```bash
pnpm dev
```

5. 在浏览器中访问: http://localhost:5174/

## 使用说明

### 多会话管理
- 点击左侧"新建"按钮创建新会话
- 点击会话切换当前对话
- 点击"重命名"修改会话名称
- 点击"删除"移除会话

### 文件上传
- 点击上传区域选择文件
- 支持的文件类型: 文本文件、JSON、CSV、XML、Markdown和图片
- 文件内容将作为消息发送到对话中

### 聊天功能
- 在输入框中输入消息，按Enter发送
- 消息气泡自动滚动到最新位置
- 点击"停止"按钮可中断AI回复
- 点击"清空"按钮重置当前会话

## 技术实现

- **React + TypeScript**: 类型安全的前端开发
- **Vite**: 快速的开发环境和构建工具
- **LocalStorage**: 会话数据本地持久化
- **Fetch API**: 流式数据处理
- **CSS-in-JS**: 内联样式实现UI组件

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
