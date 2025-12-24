# 儿童识字小报生成器

一个基于 AI 的儿童识字教育海报生成工具，专为 5-9 岁儿童设计。通过 Nano Banana Pro AI 模型，根据指定主题自动生成带插图和标注的识字学习材料。

![项目预览图](可选：添加项目截图链接)

## ✨ 功能特点

- 🎨 **主题多样**：支持 8 大主题场景（超市、医院、公园、学校、图书馆、动物园、游乐场、交通工具）
- 🖼️ **AI 生成**：使用 Nano Banana Pro 模型自动生成高质量插图
- 📝 **智能标注**：自动添加拼音和汉字标注
- 💾 **历史记录**：保存生成历史，方便回顾和下载
- 🔑 **API 管理**：安全的 API Key 本地存储
- 🌐 **纯前端**：无需后端服务器，直接在浏览器中运行

## 🚀 快速开始

### 获取 API Key

访问 [Nano Banana Pro](https://kie.ai) 注册账号并获取 API Key。

### 本地运行

```bash
# 使用 Python 启动
python -m http.server 8000

# 或使用 Node.js
npx serve

# 或使用 PHP
php -S localhost:8000
```

然后在浏览器中打开 `http://localhost:8000`

## 📖 使用说明

### 1️⃣ 设置 API Key
- 点击页面右上角的"设置 API Key"按钮
- 输入您的 API Key 并保存到本地

### 2️⃣ 生成识字小报
- **输入主题**：从 8 大主题中选择，或输入自定义主题
  - 超物 🛒
  - 医院 🏥
  - 公园 🌳
  - 学校 🏫
  - 图书馆 📚
  - 动物园 🦁
  - 游乐场 🎡
  - 交通工具 🚗
- **输入标题**：为小报添加自定义标题（可选）
- **点击生成**：等待 AI 自动生成（通常 30-60 秒）

### 3️⃣ 保存图片
- 生成完成后，点击"下载图片"按钮保存到本地
- 或右键图片选择"另存为"

## 📁 项目结构

```
names_pictures_1224/
├── index.html                  # 主页面
├── README.md                   # 项目说明文档
├── CLAUDE.md                   # Claude Code 开发指南
├── css/
│   └── style.css              # 样式文件
├── js/
│   ├── app.js                 # 主应用逻辑和 DOM 操作
│   ├── api-client.js          # Nano Banana Pro API 客户端
│   ├── prompt-engine.js       # 提示词生成引擎（含词汇库）
│   └── storage.js             # localStorage 本地存储管理
└── ai_docs/
    └── api-nano-banana-pro.md # API 文档参考
```

## 🛠️ 技术栈

- **前端框架**：原生 JavaScript (Vanilla JS)
- **AI 模型**：Nano Banana Pro
- **样式**：CSS3
- **数据存储**：localStorage
- **构建工具**：无需构建，纯静态文件

## 👨‍💻 开发指南

### 添加新主题

编辑 `js/prompt-engine.js` 文件：

```javascript
const SCENE_VOCABULARY = {
    // ... 现有主题

    "新主题名称": {
        core: [
            { pinyin: "pīn yīn", chinese: "核心词" }
        ],
        items: [
            { pinyin: "pīn yīn", chinese: "物品名", english: "English" }
        ],
        env: [
            { pinyin: "pīn yīn", chinese: "环境词", english: "English" }
        ]
    }
};
```

然后在 `index.html` 的 `<datalist>` 中添加主题名称以支持自动补全：

```html
<datalist id="theme-list">
    <!-- 现有主题 -->
    <option value="新主题名称">
</datalist>
```

### 模块说明

1. **storage.js** - 独立的 localStorage 和图片下载工具
2. **prompt-engine.js** - 独立的提示词生成逻辑，包含词汇库
3. **api-client.js** - 封装 API 调用，无依赖
4. **app.js** - 主控制器，协调各模块完成工作流

## ❓ 常见问题

### Q: 生成失败怎么办？
**A:** 请检查以下几点：
- ✅ API Key 是否正确配置
- ✅ 网络连接是否正常
- ✅ API 额度是否充足
- ✅ 浏览器控制台是否有错误信息

### Q: 图片无法下载？
**A:** 某些浏览器可能阻止跨域下载，尝试以下方法：
- 右键图片选择"另存为"
- 点击图片在新窗口打开，然后保存
- 检查浏览器是否阻止了下载

### Q: 如何清除历史记录？
**A:** 在浏览器控制台（F12）执行：
```javascript
localStorage.removeItem('nano_banana_history')
```

### Q: 生成速度慢？
**A:** 正常情况下需要 30-60 秒，如果超过 5 分钟仍未完成，可能是：
- API 服务器负载较高
- 网络不稳定
- 可以尝试重新生成

## 🔒 隐私说明

- API Key 存储在浏览器的 localStorage 中，仅用于本地调用
- 不会上传到任何第三方服务器（除了官方 API）
- 生成历史仅保存在本地浏览器中

## 🗺️ 开发路线图

- [ ] 添加更多主题场景
- [ ] 支持自定义词汇输入
- [ ] 添加打印优化布局
- [ ] 支持英语等多语言界面
- [ ] 批量生成多个主题
- [ ] 添加分享功能
- [ ] 移动端适配优化
- [ ] 离线模式支持

## 📄 许可证

MIT License - 详见 LICENSE 文件

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m '添加某个很酷的功能'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📮 联系方式

- 提交 [Issue](https://github.com/your-username/names_pictures/issues) 反馈问题
- 查看 [CLAUDE.md](CLAUDE.md) 了解开发细节

---

**让 AI 帮助孩子轻松学中文！** 🎉📚

如果觉得这个项目有用，请给个 ⭐️ Star 支持一下！
