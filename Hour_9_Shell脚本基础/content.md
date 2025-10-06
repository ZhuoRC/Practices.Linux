# 第9小时：Shell脚本基础

## 学习目标
- 理解Shell脚本的基本概念
- 掌握Shell脚本编写语法
- 能够创建实用的自动化脚本

## 核心概念
1. **脚本基础**
   - 脚本解释器声明（#!/bin/bash）
   - 注释使用（#）
   - 脚本执行权限（chmod +x）

2. **变量使用**
   - 变量定义与赋值
   - 环境变量与局部变量
   - 特殊变量（$0, $1, $@, $?）

## 详细学习内容

### 1. 基本语法
- **变量操作**：
  ```bash
  name="Linux"       # 定义变量
  echo "Hello $name" # 使用变量
  ```

- **条件判断**：
  ```bash
  if [ $count -gt 10 ]; then
    echo "Count is greater than 10"
  fi
  ```

- **循环结构**：
  ```bash
  for file in *.txt; do
    echo "Processing $file"
  done
  ```

### 2. 函数定义
- **创建函数**：
  ```bash
  greet() {
    echo "Hello, $1!"
  }
  greet "World"
  ```

### 3. 输入输出
- **读取用户输入**：
  ```bash
  read -p "Enter your name: " username
  echo "Welcome, $username!"
  ```

- **重定向**：
  ```bash
  ls > file_list.txt  # 输出重定向
  grep "error" < log.txt # 输入重定向
  ```

### 4. 实用技巧
- **参数处理**：
  ```bash
  while getopts ":a:b:" opt; do
    case $opt in
      a) arg_a="$OPTARG" ;;
      b) arg_b="$OPTARG" ;;
      \?) echo "Invalid option: -$OPTARG" >&2 ;;
    esac
  done
  ```

- **错误处理**：
  ```bash
  command || { echo "Command failed"; exit 1; }
  ```

## 安全实践
1. 避免使用eval命令
2. 验证用户输入
3. 使用set -euo pipefail：
   ```bash
   # -e: 错误时退出
   # -u: 未定义变量时报错
   # -o pipefail: 管道命令失败时退出
   set -euo pipefail
   ```

## 练习建议
1. 创建简单的系统信息脚本
2. 编写文件备份脚本
3. 开发自动化任务脚本
