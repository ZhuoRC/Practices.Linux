# 第21小时：Git版本控制

## 学习目标
- 理解版本控制的重要性和基本概念
- 掌握Git的核心命令和工作流程
- 能够使用Git进行代码管理和团队协作
- 学会解决常见的Git问题

## 核心概念

### 1. 版本控制系统
- **本地版本控制**：单机文件版本管理
- **集中式版本控制**（SVN）：中央服务器存储
- **分布式版本控制**（Git）：每个节点都有完整历史

### 2. Git三个区域
```
工作区（Working Directory）
    ↓ git add
暂存区（Staging Area）
    ↓ git commit
本地仓库（Local Repository）
    ↓ git push
远程仓库（Remote Repository）
```

### 3. Git核心对象
- **Blob**：文件内容
- **Tree**：目录结构
- **Commit**：提交记录
- **Tag**：标签引用

## 详细学习内容

### 1. Git安装和配置

#### 安装Git
```bash
# Linux Mint/Ubuntu
sudo apt update
sudo apt install git -y

# 验证安装
git --version
```

#### 基础配置
```bash
# 配置用户信息
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 配置默认编辑器
git config --global core.editor "vim"

# 配置默认分支名
git config --global init.defaultBranch main

# 查看配置
git config --list
git config user.name
```

#### 配置别名
```bash
git config --global alias.st status
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.lg "log --graph --oneline --all"
```

### 2. 基础操作

#### 创建仓库
```bash
# 初始化新仓库
mkdir myproject
cd myproject
git init

# 或克隆现有仓库
git clone https://github.com/user/repo.git
git clone https://github.com/user/repo.git myfolder
```

#### 文件操作
```bash
# 查看状态
git status
git status -s  # 简洁模式

# 添加文件到暂存区
git add file.txt           # 添加单个文件
git add *.js               # 添加所有js文件
git add .                  # 添加所有更改
git add -A                 # 添加所有更改（包括删除）

# 提交更改
git commit -m "提交说明"
git commit -am "跳过暂存区直接提交"  # 仅对已跟踪文件有效

# 查看差异
git diff                   # 工作区 vs 暂存区
git diff --staged          # 暂存区 vs 仓库
git diff HEAD              # 工作区 vs 仓库
```

#### 查看历史
```bash
# 查看提交历史
git log
git log --oneline          # 简洁模式
git log --graph --all      # 图形化显示所有分支
git log -p                 # 显示差异
git log --stat             # 显示统计信息
git log --since="2 weeks"  # 最近两周
git log --author="John"    # 特定作者

# 查看文件历史
git log -- filename
git blame filename         # 逐行显示作者
```

### 3. 分支管理

#### 分支基础
```bash
# 查看分支
git branch                 # 本地分支
git branch -a              # 所有分支
git branch -v              # 显示最后一次提交

# 创建分支
git branch feature-login
git checkout -b feature-login  # 创建并切换

# 切换分支
git checkout main
git switch main            # 新命令

# 删除分支
git branch -d feature-login     # 已合并的分支
git branch -D feature-login     # 强制删除
```

#### 合并分支
```bash
# 快进合并（Fast-forward）
git checkout main
git merge feature-login

# 三方合并（创建新提交）
git merge --no-ff feature-login

# 变基合并（线性历史）
git checkout feature-login
git rebase main
```

#### 解决冲突
```bash
# 查看冲突文件
git status

# 手动编辑冲突文件
# <<<<<<< HEAD
# 当前分支内容
# =======
# 合并分支内容
# >>>>>>> feature-login

# 标记为已解决
git add conflicted-file
git commit

# 放弃合并
git merge --abort
```

### 4. 远程仓库

#### 远程操作
```bash
# 查看远程仓库
git remote
git remote -v              # 显示URL
git remote show origin     # 详细信息

# 添加远程仓库
git remote add origin https://github.com/user/repo.git

# 推送到远程
git push origin main
git push -u origin main    # 设置上游分支
git push --all             # 推送所有分支
git push --tags            # 推送标签

# 拉取更新
git fetch origin           # 获取但不合并
git pull origin main       # 获取并合并
git pull --rebase          # 使用rebase合并

# 删除远程分支
git push origin --delete feature-login
```

#### GitHub/GitLab工作流
```bash
# Fork项目后
git clone https://github.com/yourusername/repo.git
cd repo

# 添加上游仓库
git remote add upstream https://github.com/original/repo.git

# 同步上游更新
git fetch upstream
git checkout main
git merge upstream/main

# 创建功能分支
git checkout -b new-feature

# 提交并推送
git add .
git commit -m "Add new feature"
git push origin new-feature

# 在GitHub上创建Pull Request
```

### 5. 标签管理

```bash
# 创建标签
git tag v1.0.0                    # 轻量标签
git tag -a v1.0.0 -m "版本1.0.0"  # 附注标签

# 给特定提交打标签
git tag -a v0.9 commit-hash

# 查看标签
git tag
git show v1.0.0

# 推送标签
git push origin v1.0.0
git push origin --tags

# 删除标签
git tag -d v1.0.0              # 本地
git push origin --delete v1.0.0 # 远程
```

### 6. 撤销和回退

```bash
# 撤销工作区修改
git checkout -- filename
git restore filename           # 新命令

# 取消暂存
git reset HEAD filename
git restore --staged filename  # 新命令

# 修改最后一次提交
git commit --amend

# 回退提交
git reset --soft HEAD~1    # 保留更改在暂存区
git reset --mixed HEAD~1   # 保留更改在工作区（默认）
git reset --hard HEAD~1    # 丢弃所有更改

# 创建反向提交
git revert commit-hash

# 查看引用日志
git reflog
```

### 7. .gitignore文件

```bash
# 创建.gitignore
cat > .gitignore << 'EOF'
# 编译文件
*.o
*.pyc
__pycache__/

# 日志文件
*.log

# 系统文件
.DS_Store
Thumbs.db

# IDE配置
.vscode/
.idea/

# 依赖目录
node_modules/
venv/

# 环境变量
.env
EOF

# 忽略已跟踪的文件
git rm --cached filename
git rm -r --cached directory/
```

### 8. Git实用技巧

#### 暂存工作进度
```bash
# 保存当前工作
git stash
git stash save "WIP: feature description"

# 查看stash列表
git stash list

# 恢复stash
git stash apply         # 保留stash
git stash pop           # 应用并删除

# 删除stash
git stash drop stash@{0}
git stash clear         # 清空所有
```

#### 查找和搜索
```bash
# 搜索内容
git grep "TODO"
git grep -n "function"  # 显示行号

# 二分查找问题
git bisect start
git bisect bad          # 当前版本有问题
git bisect good v1.0    # 某个版本正常
# Git会自动切换到中间版本进行测试
git bisect good/bad     # 继续标记
git bisect reset        # 结束查找
```

## 实践建议

### 1. 提交规范
```
<type>(<scope>): <subject>

<body>

<footer>
```

常用type：
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建/工具更改

示例：
```
feat(login): add remember me checkbox

- Add checkbox to login form
- Store user preference in localStorage
- Auto-login on next visit

Closes #123
```

### 2. 分支策略

#### Git Flow
- `main`: 生产环境
- `develop`: 开发分支
- `feature/*`: 功能分支
- `release/*`: 发布分支
- `hotfix/*`: 紧急修复

#### GitHub Flow（简化版）
- `main`: 主分支（可部署）
- `feature/*`: 功能分支
- 通过Pull Request合并

### 3. 最佳实践
- 频繁提交，小步快跑
- 写清晰的提交信息
- 提交前review代码
- 不要提交敏感信息
- 定期同步远程仓库
- 使用分支进行开发

## 常见问题

### Q: 如何撤销已推送的提交？
```bash
# 方法1: 使用revert（推荐，不改变历史）
git revert commit-hash
git push

# 方法2: 使用reset（危险，改变历史）
git reset --hard HEAD~1
git push --force  # 谨慎使用！
```

### Q: 如何合并多个提交？
```bash
# 交互式rebase
git rebase -i HEAD~3

# 在编辑器中将pick改为squash
# pick abc123 First commit
# squash def456 Second commit
# squash ghi789 Third commit
```

### Q: 如何同时推送到多个远程仓库？
```bash
git remote set-url --add --push origin https://github.com/user/repo.git
git remote set-url --add --push origin https://gitlab.com/user/repo.git
```

## 参考资源
- [Pro Git官方书籍](https://git-scm.com/book/zh)
- [GitHub官方文档](https://docs.github.com/)
- [Git命令速查表](https://training.github.com/downloads/zh_CN/github-git-cheat-sheet/)
- [Learn Git Branching](https://learngitbranching.js.org/)
