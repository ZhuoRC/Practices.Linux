# 第4小时：文本编辑 - 练习

## 基础练习
1. 使用nano创建并编辑文件：
   ```bash
   nano first_file.txt
   ```
   - 输入文本"Hello Linux"
   - 保存并退出

2. 使用vim进行基本操作：
   ```bash
   vim practice.txt
   ```
   - 插入文本"Vim is powerful"
   - 复制该行并粘贴三次
   - 删除第二行
   - 保存并退出

3. 使用grep搜索文本：
   ```bash
   grep "powerful" practice.txt
   ```

## 进阶练习
1. 使用sed批量替换文本：
   ```bash
   echo "apple orange apple" > fruits.txt
   sed 's/apple/banana/g' fruits.txt
   ```

2. 使用awk提取特定列：
   ```bash
   echo -e "John 25\nAlice 30\nBob 28" > data.txt
   awk '{print $1}' data.txt  # 提取名字
   ```

3. 结合grep和awk处理日志：
   ```bash
   grep "ERROR" /var/log/syslog | awk '{print $6}'
   ```

## 挑战练习
1. 创建文本处理脚本clean_log.sh：
   ```bash
   #!/bin/bash
   # 清理日志文件中的敏感信息
   sed -i 's/\(password=\).*/\1[REDACTED]/g' "$1"
   ```

2. 使用vim宏批量处理文本：
   - 创建多行重复文本
   - 录制宏：添加行号
   - 应用宏到所有行

## 安全练习
1. 配置vim自动备份：
   ```bash
   echo "set backup" >> ~/.vimrc
   ```

2. 创建重要文件只读保护：
   ```bash
   chmod 400 important_config.conf
   ```

## 问题思考
1. nano和vim各自适合什么场景？
2. 什么时候应该使用sed而不是vim？
3. 如何防止在编辑系统文件时出错？
