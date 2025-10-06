# 第3小时：文件操作 - 练习

## 基础练习
1. 创建测试目录和文件结构：
   ```bash
   mkdir -p testdir/{docs,backup}
   touch testdir/file{1..3}.txt testdir/docs/doc{1..3}.md
   ```

2. 复制所有.txt文件到backup目录：
   ```bash
   cp testdir/*.txt testdir/backup/
   ```

3. 批量重命名.md文件为.markdown：
   ```bash
   for file in testdir/docs/*.md; do mv "$file" "${file%.md}.markdown"; done
   ```

## 进阶练习
1. 查找并删除7天前的.tmp文件：
   ```bash
   find ~ -name "*.tmp" -mtime +7 -exec rm {} \;
   ```

2. 使用通配符创建有规律命名的文件：
   ```bash
   touch project_{a,b,c}_{1,2,3}.txt
   ```

3. 监控系统日志文件的变化：
   ```bash
   tail -f /var/log/syslog
   ```

## 挑战练习
1. 创建自动备份脚本backup.sh：
   ```bash
   #!/bin/bash
   # 备份指定目录下当天修改过的文件
   BACKUP_DIR="/backup/$(date +%Y%m%d)"
   mkdir -p "$BACKUP_DIR"
   find "$1" -type f -mtime -1 -exec cp {} "$BACKUP_DIR" \;
   ```

2. 编写文件批量重命名脚本rename_files.sh：
   ```bash
   #!/bin/bash
   # 批量添加前缀
   for file in *; do mv "$file" "prefix_$file"; done
   ```

## 安全练习
1. 创建安全删除命令别名：
   ```bash
   alias saferm='mv -t ~/.Trash'
   ```

2. 设置回收站自动清理：
   ```bash
   find ~/.Trash -mtime +30 -exec rm -rf {} \;
   ```

## 问题思考
1. 递归删除目录时为什么要格外小心？
2. 通配符和正则表达式有什么区别？
3. 如何防止误删重要文件？
