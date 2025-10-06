# 第2小时：文件导航 - 练习

## 基础练习
1. 使用tree命令查看你的家目录结构，只显示2层深度
   ```bash
   tree -L 2 ~
   ```

2. 列出/etc目录下所有.conf文件，按修改时间排序
   ```bash
   ls -lt /etc/*.conf
   ```

3. 使用绝对路径和相对路径两种方式切换到/var/log目录
   ```bash
   # 绝对路径
   cd /var/log
   
   # 相对路径(假设当前在/var)
   cd ./log
   ```

## 进阶练习
1. 使用find命令查找系统中所有大于10MB的文件
   ```bash
   find / -size +10M 2>/dev/null
   ```

2. 查找你主目录下过去7天内修改过的.txt文件
   ```bash
   find ~ -name "*.txt" -mtime -7
   ```

3. 比较locate和find命令的速度差异：
   - 先用locate查找passwd相关文件
   - 再用find在相同位置查找
   - 记录两者的执行时间

## 挑战练习
1. 创建一个脚本，能够自动统计指定目录下各种类型文件的数量
   ```bash
   #!/bin/bash
   echo "文件类型统计:"
   find "$1" -type f | awk -F. '{print $NF}' | sort | uniq -c | sort -nr
   ```

2. 使用find和xargs组合命令，批量修改找到的文件的权限
   ```bash
   find . -name "*.sh" -print0 | xargs -0 chmod 755
   ```

## 问题思考
1. 什么时候应该使用绝对路径，什么时候用相对路径？
2. locate命令为什么比find快？它有什么局限性？
3. 如何让tree命令忽略某些目录？

## 练习答案参考
1. 基础练习1的输出应该显示你的家目录的树状结构
2. 进阶练习1可能需要sudo权限才能搜索整个系统
3. 挑战练习的脚本可以保存为filetype_stats.sh并赋予执行权限
