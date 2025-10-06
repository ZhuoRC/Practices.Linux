# 第2小时：文件导航

## 学习目标
- 掌握Linux文件系统结构
- 熟练使用导航相关命令
- 理解绝对路径和相对路径的区别

## 核心概念
1. **Linux文件系统结构**
   - 树状目录结构
   - 重要目录：
     - / : 根目录
     - /home : 用户主目录
     - /etc : 系统配置文件
     - /var : 可变数据文件

2. **路径类型**
   - 绝对路径：从根目录开始的完整路径
   - 相对路径：相对于当前目录的路径

## 详细学习内容

### 1. 文件系统导航命令
- **ls** 进阶用法：
  ```bash
  ls -lh      # 人类可读格式显示文件大小
  ls -R       # 递归列出子目录内容
  ls -t       # 按修改时间排序
  ```

- **tree**：以树状图显示目录结构
  ```bash
  tree        # 显示当前目录结构
  tree -L 2   # 只显示2层深度
  ```

- **file**：查看文件类型
  ```bash
  file 文件名
  ```

### 2. 路径操作技巧
- 特殊目录表示：
  ```bash
  .     # 当前目录
  ..    # 上级目录
  ~     # 当前用户主目录
  ```

- 快速切换目录：
  ```bash
  cd -     # 返回上一个工作目录
  ```

### 3. 查找命令
- **find**：查找文件
  ```bash
  find /path -name "*.txt"   # 按名称查找
  find . -type f             # 查找当前目录下所有文件
  ```

- **locate**：快速查找文件
  ```bash
  locate passwd       # 查找包含passwd的文件
  sudo updatedb       # 更新locate数据库
  ```

## 练习建议
1. 使用tree命令查看不同目录的结构
2. 练习使用绝对路径和相对路径切换目录
3. 尝试用find命令查找特定文件
4. 比较locate和find命令的速度差异

## 常见问题解答
Q: 为什么有些命令需要sudo权限？
A: 涉及系统文件或目录的操作需要管理员权限

Q: 如何查看隐藏文件？
A: 使用ls -a命令

## 扩展阅读
- [Linux文件系统标准](https://refspecs.linuxfoundation.org/)
- [find命令高级用法](https://www.tecmint.com/35-practical-examples-of-linux-find-command/)
