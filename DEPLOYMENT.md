# 图片AI处理项目部署指南

本项目是一个基于React + Express + TypeScript的全栈应用，支持AI图像处理功能。

## 项目概述

- **前端**: React + Vite + TypeScript + Tailwind CSS
- **后端**: Express + TypeScript + Gemini AI API
- **部署平台**: Vercel (推荐)
- **AI服务**: Google Gemini API

## 部署前准备

### 1. 环境变量配置

项目需要以下环境变量：

```bash
# Gemini AI API密钥
GEMINI_API_KEY=your_gemini_api_key_here

# 服务器端口（可选，默认8080）
PORT=8080
```

### 2. 获取Gemini API密钥

1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 登录Google账号
3. 创建新的API密钥
4. 复制API密钥备用

## Vercel部署步骤

### 方法一：通过Vercel CLI部署

1. **安装Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **登录Vercel**
   ```bash
   vercel login
   ```

3. **部署项目**
   ```bash
   vercel
   ```

4. **配置环境变量**
   ```bash
   vercel env add GEMINI_API_KEY
   ```
   输入你的Gemini API密钥

5. **重新部署**
   ```bash
   vercel --prod
   ```

### 方法二：通过Vercel Dashboard部署

1. **连接GitHub仓库**
   - 访问 [Vercel Dashboard](https://vercel.com/dashboard)
   - 点击 "New Project"
   - 选择你的GitHub仓库
   - 点击 "Import"

2. **配置项目设置**
   - Framework Preset: 选择 "Vite"
   - Root Directory: 保持默认 "./"
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **配置环境变量**
   - 在项目设置中找到 "Environment Variables"
   - 添加以下变量：
     - `GEMINI_API_KEY`: 你的Gemini API密钥
     - `PORT`: 8080 (可选)

4. **部署**
   - 点击 "Deploy" 开始部署

## 本地开发

1. **克隆项目**
   ```bash
   git clone <your-repo-url>
   cd picture-ai
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env
   ```
   编辑 `.env` 文件，填入你的API密钥

4. **启动开发服务器**
   ```bash
   npm run dev
   ```

5. **访问应用**
   - 前端: http://localhost:5173
   - 后端API: http://localhost:8080

## 项目结构

```
picture-ai/
├── src/                    # 前端源码
│   ├── components/         # React组件
│   ├── pages/             # 页面组件
│   ├── hooks/             # 自定义Hooks
│   └── utils/             # 工具函数
├── api/                   # 后端API
│   ├── routes/            # API路由
│   ├── app.ts             # Express应用配置
│   ├── server.ts          # 开发服务器
│   └── index.ts           # Vercel入口文件
├── uploads/               # 文件上传目录（本地开发）
├── dist/                  # 构建输出目录
├── vercel.json           # Vercel配置文件
└── package.json          # 项目配置
```

## 功能特性

- **图片上传**: 支持多种格式的图片上传
- **背景替换**: 使用AI技术替换图片背景
- **服装替换**: 使用AI技术替换人物服装
- **模板系统**: 预设背景和服装模板
- **实时预览**: 即时查看处理结果

## 技术特点

- **无服务器架构**: 适配Vercel无服务器环境
- **临时文件处理**: 在Vercel环境中使用/tmp目录存储临时文件
- **多模态AI**: 支持图像+文本的AI处理
- **响应式设计**: 适配各种设备屏幕

## 故障排除

### 常见问题

1. **API密钥错误**
   - 确保GEMINI_API_KEY环境变量正确设置
   - 检查API密钥是否有效且有足够配额

2. **图片无法显示**
   - 检查网络连接
   - 确认API响应正常
   - 查看浏览器控制台错误信息

3. **部署失败**
   - 检查构建日志
   - 确认所有依赖都已正确安装
   - 验证vercel.json配置文件

### 调试方法

1. **查看部署日志**
   ```bash
   vercel logs <deployment-url>
   ```

2. **本地测试构建**
   ```bash
   npm run build
   npm run preview
   ```

3. **检查API健康状态**
   访问: `https://your-domain.vercel.app/api/health`

## 性能优化

- 图片压缩和格式优化
- API响应缓存
- 静态资源CDN加速
- 代码分割和懒加载

## 安全考虑

- API密钥安全存储
- 文件上传类型限制
- 请求频率限制
- 输入数据验证

## 更新部署

当代码有更新时，Vercel会自动重新部署（如果连接了GitHub）。
手动部署更新：

```bash
vercel --prod
```

## 支持

如果遇到问题，请检查：
1. 环境变量配置
2. API密钥有效性
3. 网络连接状态
4. Vercel部署日志

---

**注意**: 本项目使用Google Gemini AI API，请确保遵守相关使用条款和配额限制。