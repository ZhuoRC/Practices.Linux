# 第21小时：Git版本控制 - 练习题

## 基础练习

### 1. Git初始化和配置
```bash
# 配置Git
git config --global user.name "Your Name"
git config --global user.email "your@email.com"

# 初始化仓库
mkdir my-first-repo
cd my-first-repo
git init

# 查看配置
git config --list
```

### 2. 基本文件操作
```bash
# 创建文件
echo "# My Project" > README.md
echo "console.log('Hello Git');" > app.js

# 查看状态
git status

# 添加到暂存区
git add README.md app.js

# 提交
git commit -m "Initial commit"

# 查看历史
git log
git log --oneline
```

### 3. 修改和提交
```bash
# 修改文件
echo "## Installation" >> README.md

# 查看差异
git diff

# 提交更改
git add README.md
git commit -m "docs: add installation section"

# 查看提交历史
git log --oneline --graph
```

### 4. 分支操作
```bash
# 创建并切换到新分支
git checkout -b feature-login

# 创建登录页面
echo "<h1>Login</h1>" > login.html
git add login.html
git commit -m "feat: add login page"

# 切换回main
git checkout main

# 合并分支
git merge feature-login

# 删除已合并的分支
git branch -d feature-login
```

### 5. 远程仓库（GitHub）
```bash
# 在GitHub创建新仓库后
git remote add origin https://github.com/yourusername/my-first-repo.git

# 推送到远程
git push -u origin main

# 克隆仓库（练习）
cd ..
git clone https://github.com/yourusername/my-first-repo.git repo-copy
```

## 进阶练习

### 6. 解决合并冲突
```bash
# 创建两个分支
git checkout -b branch-a
echo "Version A" > conflict.txt
git add conflict.txt
git commit -m "Add version A"

git checkout main
git checkout -b branch-b
echo "Version B" > conflict.txt
git add conflict.txt
git commit -m "Add version B"

# 切换到main并尝试合并
git checkout main
git merge branch-a  # 成功
git merge branch-b  # 冲突！

# 手动解决冲突
# 编辑conflict.txt，保留想要的内容
git add conflict.txt
git commit -m "merge: resolve conflict"
```

### 7. 使用rebase
```bash
# 创建功能分支
git checkout -b feature-xyz
echo "feature" > feature.txt
git add feature.txt
git commit -m "feat: add feature xyz"

# main分支有新提交
git checkout main
echo "update" > update.txt
git add update.txt
git commit -m "chore: update main"

# rebase功能分支
git checkout feature-xyz
git rebase main

# 查看线性历史
git log --graph --oneline
```

### 8. 使用stash
```bash
# 正在开发功能
echo "WIP" > wip.txt
git add wip.txt

# 需要紧急切换分支
git stash save "WIP: working on new feature"

# 切换到其他分支处理紧急问题
git checkout main
# ... 处理问题 ...

# 回到原分支
git checkout feature-xyz
git stash pop
```

### 9. 修改历史（交互式rebase）
```bash
# 创建多个提交
echo "line 1" > file.txt && git add file.txt && git commit -m "Add line 1"
echo "line 2" >> file.txt && git add file.txt && git commit -m "Add line 2"
echo "line 3" >> file.txt && git add file.txt && git commit -m "Add line 3"

# 合并最近3个提交
git rebase -i HEAD~3

# 在编辑器中修改：
# pick abc123 Add line 1
# squash def456 Add line 2
# squash ghi789 Add line 3
```

### 10. 使用标签
```bash
# 创建轻量标签
git tag v1.0.0

# 创建附注标签
git tag -a v1.1.0 -m "Release version 1.1.0"

# 查看标签
git tag
git show v1.1.0

# 推送标签
git push origin v1.1.0
git push origin --tags
```

## 实战项目

### 项目1：个人博客仓库

创建一个博客项目，练习完整的Git工作流：

```bash
# 1. 初始化项目
mkdir my-blog
cd my-blog
git init

# 2. 创建基础文件
cat > index.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>My Blog</title>
</head>
<body>
    <h1>Welcome to My Blog</h1>
</body>
</html>
EOF

cat > styles.css << 'EOF'
body {
    font-family: Arial, sans-serif;
    margin: 20px;
}
EOF

git add .
git commit -m "feat: initial blog structure"

# 3. 创建.gitignore
cat > .gitignore << 'EOF'
*.log
.DS_Store
node_modules/
EOF

git add .gitignore
git commit -m "chore: add gitignore"

# 4. 添加新功能（使用分支）
git checkout -b feature-posts

cat > posts.html << 'EOF'
<h2>Blog Posts</h2>
<ul>
    <li>First Post</li>
</ul>
EOF

git add posts.html
git commit -m "feat: add blog posts page"

# 5. 回到main并合并
git checkout main
git merge feature-posts

# 6. 创建标签
git tag -a v1.0.0 -m "First release"

# 7. 推送到GitHub
git remote add origin https://github.com/yourusername/my-blog.git
git push -u origin main
git push origin --tags
```

### 项目2：团队协作练习

模拟团队协作流程：

```bash
# 1. Fork并克隆项目
git clone https://github.com/yourusername/team-project.git
cd team-project

# 2. 添加上游仓库
git remote add upstream https://github.com/original/team-project.git

# 3. 创建功能分支
git checkout -b feature-user-auth

# 4. 开发功能
echo "// User authentication logic" > auth.js
git add auth.js
git commit -m "feat(auth): implement user authentication"

# 5. 同步上游更改
git fetch upstream
git checkout main
git merge upstream/main

# 6. rebase你的功能分支
git checkout feature-user-auth
git rebase main

# 7. 推送到你的fork
git push origin feature-user-auth

# 8. 在GitHub上创建Pull Request
```

### 项目3：Bug修复流程

```bash
# 1. 从main创建hotfix分支
git checkout main
git checkout -b hotfix-critical-bug

# 2. 修复bug
# 编辑文件修复问题
git add .
git commit -m "fix: resolve critical security issue"

# 3. 测试修复

# 4. 合并回main
git checkout main
git merge hotfix-critical-bug

# 5. 打紧急版本标签
git tag -a v1.0.1 -m "Hotfix: security patch"

# 6. 推送
git push origin main
git push origin v1.0.1

# 7. 删除hotfix分支
git branch -d hotfix-critical-bug
```

## 高级挑战

### 挑战1：Cherry-pick特定提交
```bash
# 从其他分支挑选特定提交
git checkout main
git cherry-pick commit-hash
```

### 挑战2：使用reflog恢复丢失的提交
```bash
# 查看操作历史
git reflog

# 恢复到某个时间点
git reset --hard HEAD@{2}
```

### 挑战3：子模块管理
```bash
# 添加子模块
git submodule add https://github.com/user/library.git lib

# 更新子模块
git submodule update --remote

# 克隆包含子模块的项目
git clone --recursive https://github.com/user/project.git
```

## 常见错误和解决方案

### 错误1：误提交敏感信息
```bash
# 从历史中删除文件
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch secrets.txt" \
  --prune-empty --tag-name-filter cat -- --all
```

### 错误2：提交到错误的分支
```bash
# 撤销提交但保留更改
git reset --soft HEAD~1

# 切换到正确的分支
git checkout correct-branch

# 重新提交
git commit -m "Commit message"
```

### 错误3：需要修改提交信息
```bash
# 修改最后一次提交信息
git commit --amend -m "New commit message"

# 修改更早的提交
git rebase -i HEAD~3
# 将需要修改的提交从pick改为reword
```

## 技能检查

完成以下任务，确认你已掌握Git：

- [ ] 能够初始化仓库并配置Git
- [ ] 熟练使用add、commit、push命令
- [ ] 能够创建、切换、合并分支
- [ ] 会解决合并冲突
- [ ] 理解rebase和merge的区别
- [ ] 能够使用stash保存工作进度
- [ ] 会使用标签标记版本
- [ ] 能够进行远程仓库操作
- [ ] 理解Fork和Pull Request工作流
- [ ] 会使用.gitignore忽略文件
- [ ] 能够查看和分析提交历史
- [ ] 会撤销和回退更改

## 参考答案和提示

大部分练习没有固定答案，关键是理解Git的工作原理。遇到问题时：

1. 使用`git status`查看当前状态
2. 使用`git log`查看历史
3. 阅读错误信息，Git通常会给出解决建议
4. 查阅官方文档或使用`git help <command>`
5. 在真正重要的项目前，先在测试仓库中练习

记住：Git是工具，多实践才能熟练！
