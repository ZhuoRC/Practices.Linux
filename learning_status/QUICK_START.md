# 快速开始指南 🚀

## 第一次使用

### 1. 启动服务器

**Windows用户：**
```bash
双击运行 start.bat
```

**命令行：**
```bash
npm start
# 或
node server.js
```

### 2. 打开浏览器

访问：`http://localhost:8000/learning_progress.html`

### 3. 开始学习

- 点击左侧课程查看详情
- 切换Tab查看内容和练习
- 勾选复选框标记完成状态

---

## 添加新课程示例

### 场景：添加第25小时的课程

**步骤1：创建课程目录**
```bash
mkdir Hour_25_Kubernetes入门
```

**步骤2：创建课程文件**

创建 `Hour_25_Kubernetes入门/content.md`:
```markdown
# 第25小时：Kubernetes入门

## 学习目标
- 理解Kubernetes架构
- 掌握基本的kubectl命令
- 能够部署简单应用

## 核心概念
- Pod、Service、Deployment
- 容器编排
- 集群管理

## 详细学习内容
...
```

创建 `Hour_25_Kubernetes入门/exercises.md`:
```markdown
# 第25小时：Kubernetes入门 - 练习题

1. 创建一个nginx Pod
2. 部署一个简单的应用
3. 查看Pod状态
```

**步骤3：更新学习计划**

编辑 `24h_learning_plan.md`，添加：
```markdown
- [第25小时：Kubernetes入门](Hour_25_Kubernetes入门/content.md) - 容器编排基础
```

**步骤4：重启服务器**
```bash
# 按 Ctrl+C 停止当前服务器
# 然后重新运行
start.bat
```

**完成！** 刷新浏览器，你会看到第25个课程自动出现在列表中。

---

## 常用操作

### 查看当前课程数量
```bash
node generate_courses.js
# 输出: Found 24 courses (或更多)
```

### 手动更新课程列表（不重启服务器）
```bash
node generate_courses.js
# 然后刷新浏览器
```

### 备份学习进度
打开浏览器控制台 (F12)，运行：
```javascript
console.log(localStorage.getItem('completedCourses'))
// 复制输出内容保存
```

### 恢复学习进度
在浏览器控制台运行：
```javascript
localStorage.setItem('completedCourses', '[1,2,3]') // 替换为你的数据
location.reload() // 刷新页面
```

---

## 故障排除

### 问题：无法启动服务器
**解决方案：**
- 确保安装了 Node.js (https://nodejs.org/)
- 检查端口 8000 是否被占用

### 问题：课程内容不显示
**解决方案：**
- 确保通过 HTTP 服务器访问（不能直接打开HTML文件）
- 检查 `courses.json` 是否存在
- 检查浏览器控制台是否有错误

### 问题：新添加的课程没有显示
**解决方案：**
- 重启服务器
- 或手动运行 `node generate_courses.js`
- 刷新浏览器页面

---

## 技巧和窍门

1. **使用快捷键**
   - `Ctrl+R` 刷新页面
   - `F12` 打开开发者工具

2. **批量添加课程**
   - 创建多个课程目录
   - 一次性更新 `24h_learning_plan.md`
   - 重启服务器即可

3. **自定义课程内容**
   - Markdown 支持代码高亮
   - 可以添加图片 `![描述](图片路径)`
   - 支持表格、列表等所有Markdown语法

---

享受学习！🎓
