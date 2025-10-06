# 第4小时：文本编辑

## 学习目标
- 掌握nano和vim文本编辑器基本使用
- 能够进行基础文本编辑操作
- 了解文本处理常用命令

## 核心概念
1. **文本编辑器类型**
   - 命令行编辑器：nano、vim
   - 图形界面编辑器：gedit、vs code

2. **编辑模式**
   - 普通模式（vim）
   - 插入模式
   - 命令行模式

## 详细学习内容

### 1. nano编辑器
- 基本操作：
  ```bash
  nano filename.txt
  ```
  - Ctrl+O：保存
  - Ctrl+X：退出
  - Ctrl+K：剪切行
  - Ctrl+U：粘贴

### 2. vim编辑器基础
- 模式切换：
  ```bash
  vim filename.txt
  ```
  - i：进入插入模式
  - Esc：返回普通模式
  - :wq：保存并退出

- 常用命令：
  ```vim
  dd      删除当前行
  yy      复制当前行
  p       粘贴
  /text   搜索文本
  ```

### 3. 文本处理命令
- **grep**：文本搜索
  ```bash
  grep "pattern" file.txt
  ```

- **sed**：流编辑器
  ```bash
  sed 's/old/new/g' file.txt
  ```

- **awk**：文本处理
  ```bash
  awk '{print $1}' file.txt
  ```

## 练习建议
1. 使用nano创建并编辑简单文档
2. 练习vim基本命令
3. 尝试使用grep/sed处理文本

## 安全提示
- 编辑系统文件前做好备份
- vim修改文件后记得保存
