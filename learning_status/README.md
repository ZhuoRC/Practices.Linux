# Linux 24小时学习计划

一个交互式的Linux学习进度跟踪系统。

## 功能特性

✨ **动态课程加载** - 自动检测并加载所有课程目录
📊 **进度跟踪** - 实时显示学习进度，自动保存到浏览器本地
📖 **内容展示** - 支持Markdown格式的课程内容和练习题
🎯 **Tab切换** - 概览、课程内容、练习题三个标签页
✅ **完成标记** - 点击复选框标记课程完成状态
💾 **数据持久化** - 使用localStorage保存学习进度

## 快速开始

### 方式一：一键启动（推荐）⭐

**Windows用户：**
```bash
# 双击运行（自动更新课程 + 启动服务器）
start.bat
```

**或使用命令行：**
```bash
# 使用Node.js服务器（自动更新课程）
npm start

# 或直接运行
node server.js
```

### 方式二：手动启动

**使用Python（需要手动更新课程）：**
```bash
# 1. 更新课程列表
node generate_courses.js

# 2. 启动服务器
python -m http.server 8000
```

**使用批处理脚本（自动更新）：**
```bash
# Windows用户双击
start_server.bat
```

### 访问学习页面

在浏览器中打开：
```
http://localhost:8000/learning_progress.html
```

页面会在启动时自动加载最新的课程列表！

## 添加新课程

### 自动模式（推荐）⭐

1. 创建新的课程目录，格式为 `Hour_N_课程名`
2. 在目录中创建 `content.md` 和 `exercises.md` 文件
3. 更新 `24h_learning_plan.md` 文件，添加课程链接
4. **重启服务器**（自动更新）

```bash
# 重新运行启动脚本，会自动检测新课程
start.bat
# 或
npm start
```

### 手动更新模式

如果不想重启服务器，可以手动更新：

```bash
# 运行更新脚本
node generate_courses.js

# 或双击
update_courses.bat

# 然后刷新浏览器页面
```

脚本会自动：
- 扫描所有课程目录
- 从 `24h_learning_plan.md` 读取课程信息
- 从 `content.md` 提取学习目标和核心主题
- 生成 `courses.json` 配置文件

### 方法二：手动编辑

直接编辑 `courses.json` 文件，按以下格式添加课程：

```json
{
  "id": 25,
  "title": "新课程名称",
  "folder": "Hour_25_新课程",
  "description": "课程简介",
  "objectives": [
    "学习目标1",
    "学习目标2"
  ],
  "topics": [
    "核心主题1",
    "核心主题2"
  ]
}
```

## 自动更新流程

每次启动服务器时，系统会自动：

1. 📁 扫描所有 `Hour_*` 目录
2. 📖 读取 `24h_learning_plan.md` 获取课程信息
3. 🔍 从每个课程的 `content.md` 提取学习目标和主题
4. 📝 生成/更新 `courses.json` 文件
5. 🚀 启动HTTP服务器
6. ✅ 页面加载时读取最新的 `courses.json`

这意味着：**添加新课程后，只需重启服务器，无需手动更新配置！**

## 目录结构

```
.
├── learning_progress.html      # 主页面
├── courses.json                # 课程配置（自动生成）
├── server.js                   # Node.js服务器（带自动更新）
├── generate_courses.js         # 课程生成脚本
├── start.bat                   # 一键启动脚本
├── start_server.bat            # Python启动脚本（带更新）
├── update_courses.bat          # 手动更新脚本
├── package.json                # npm配置
├── 24h_learning_plan.md        # 学习计划大纲
├── Hour_1_终端基础/
│   ├── content.md             # 课程内容
│   └── exercises.md           # 练习题
├── Hour_2_文件导航/
│   ├── content.md
│   └── exercises.md
└── ...
```

## 课程内容格式

### content.md 建议结构

```markdown
# 第N小时：课程标题

## 学习目标
- 学习目标1
- 学习目标2

## 核心概念
- 概念1
- 概念2

## 详细学习内容
...

## 练习建议
...
```

### exercises.md 建议结构

```markdown
# 第N小时：课程标题 - 练习题

1. 问题1
   答案或提示

2. 问题2
   答案或提示
```

## 技术栈

- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **Markdown渲染**: marked.js
- **数据存储**: localStorage
- **课程配置**: JSON
- **生成脚本**: Node.js

## 浏览器支持

- Chrome/Edge (推荐)
- Firefox
- Safari

## 常见问题

### Q: 为什么无法加载课程内容？
A: 需要通过HTTP服务器访问，不能直接双击打开HTML文件。

### Q: 学习进度会丢失吗？
A: 进度保存在浏览器localStorage中，除非清除浏览器数据，否则不会丢失。

### Q: 如何备份学习进度？
A: 打开浏览器开发者工具，在Console中运行：
```javascript
console.log(localStorage.getItem('completedCourses'))
```
复制输出的内容保存即可。

### Q: 如何恢复学习进度？
A: 在Console中运行：
```javascript
localStorage.setItem('completedCourses', '你保存的数据')
```

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！
