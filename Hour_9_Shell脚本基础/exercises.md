# 第9小时：Shell脚本基础 - 练习

## 基础练习
1. 创建第一个脚本：
   ```bash
   #!/bin/bash
   echo "Hello, Linux!"
   ```
   - 保存为hello.sh
   - 添加执行权限：`chmod +x hello.sh`
   - 运行脚本：`./hello.sh`

2. 变量使用练习：
   ```bash
   name="Alice"
   age=30
   echo "Name: $name, Age: $age"
   ```

3. 条件判断练习：
   ```bash
   read -p "Enter a number: " num
   if [ $num -gt 10 ]; then
     echo "Greater than 10"
   else
     echo "10 or less"
   fi
   ```

## 进阶练习
1. 文件处理脚本：
   ```bash
   #!/bin/bash
   # 统计指定类型文件数量
   filetype=$1
   count=$(find . -name "*.$filetype" | wc -l)
   echo "Found $count .$filetype files"
   ```

2. 备份脚本：
   ```bash
   #!/bin/bash
   # 简单备份脚本
   backup_dir="/backup/$(date +%Y%m%d)"
   mkdir -p "$backup_dir"
   cp -r "$1" "$backup_dir"
   echo "Backup created at $backup_dir"
   ```

3. 系统监控脚本：
   ```bash
   #!/bin/bash
   # 系统资源监控
   echo "CPU Usage: $(top -bn1 | grep load | awk '{printf "%.2f%%\n", $(NF-2)}')"
   echo "Memory Usage: $(free -m | awk 'NR==2{printf "%.2f%%\n", $3*100/$2}')"
   ```

## 安全挑战
1. 安全脚本头：
   ```bash
   #!/bin/bash
   set -euo pipefail
   IFS=$'\n\t'
   ```

2. 输入验证：
   ```bash
   read -p "Enter filename: " filename
   if [[ "$filename" =~ [^a-zA-Z0-9._-] ]]; then
     echo "Invalid filename"
     exit 1
   fi
   ```

## 问题思考
1. 为什么脚本开头需要#!/bin/bash？
2. 如何防止脚本中的命令注入攻击？
3. 什么时候应该使用函数封装代码逻辑？
