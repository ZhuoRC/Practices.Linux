# 第3小时：文件操作

## 学习目标
- 掌握Linux文件基本操作命令
- 理解文件权限概念
- 能够批量操作文件

## 核心概念
1. **文件操作基础**
   - 创建、复制、移动、删除文件
   - 文件与目录的区别

2. **通配符使用**
   - * : 匹配任意字符
   - ? : 匹配单个字符
   - [] : 匹配指定范围

## 详细学习内容

### 1. 基本文件操作
- **touch**：创建空文件或更新文件时间戳
  ```bash
  touch newfile.txt
  ```

- **cp**：复制文件/目录
  ```bash
  cp file1 file2        # 复制文件
  cp -r dir1 dir2       # 递归复制目录
  ```

- **mv**：移动/重命名文件
  ```bash
  mv oldname newname    # 重命名
  mv file dir/          # 移动文件
  ```

- **rm**：删除文件
  ```bash
  rm file              # 删除文件
  rm -r dir            # 递归删除目录
  ```

### 2. 批量文件操作
- 使用通配符批量操作：
  ```bash
  cp *.txt backup/     # 复制所有txt文件
  rm *.tmp             # 删除所有tmp文件
  ```

### 3. 文件查看
- **cat**：查看文件内容
  ```bash
  cat file.txt
  ```

- **less**：分页查看文件
  ```bash
  less longfile.txt
  ```

- **head/tail**：查看文件开头/结尾
  ```bash
  head -n 5 file.txt   # 查看前5行
  tail -f log.txt      # 实时查看日志
  ```

## 练习建议
1. 创建测试文件并练习各种操作命令
2. 尝试使用不同通配符组合
3. 练习批量操作文件

## 安全提示
- 使用rm -rf要特别小心
- 重要文件操作前建议先备份
