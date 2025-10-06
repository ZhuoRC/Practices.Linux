# 第10小时：系统监控与性能 - 练习

## 基础练习
1. 实时系统监控：
   ```bash
   top -d 1           # 1秒刷新间隔监控
   htop --sort-key=PERCENT_MEM  # 按内存排序
   ```

2. 磁盘I/O分析：
   ```bash
   iostat -dx 2 5     # 每2秒采样，共5次
   ```

3. 内存使用分析：
   ```bash
   vmstat -s          # 内存统计摘要
   free -m             # 以MB显示内存使用
   ```

## 进阶练习
1. 系统活动报告：
   ```bash
   sar -u 1 10        # CPU使用率报告
   sar -r 1 5         # 内存使用率报告
   sar -b 1 3         # I/O活动报告
   ```

2. 进程级资源分析：
   ```bash
   pidstat -d 1 -p $(pgrep firefox)  # Firefox磁盘I/O
   pidstat -u 1 -p $(pgrep chrome)   # Chrome CPU使用
   ```

3. 系统调用追踪：
   ```bash
   strace -c -p $(pgrep nginx)       # Nginx系统调用分析
   ```

## 性能挑战
1. CPU瓶颈诊断：
   ```bash
   perf top -p $(pgrep mysql)         # MySQL性能分析
   ```

2. 内存泄漏检测：
   ```bash
   valgrind --leak-check=full ./your_program
   ```

3. 编写监控脚本：
   ```bash
   #!/bin/bash
   # 资源监控脚本
   echo "$(date) CPU: $(grep 'cpu ' /proc/stat | awk '{usage=($2+$4)*100/($2+$4+$5)} END {print usage "%"}')"
   echo "$(date) Memory: $(free -m | awk 'NR==2{printf "%.2f%%\n", $3*100/$2}')"
   ```

## 安全监控
1. 异常进程检测：
   ```bash
   ps aux --sort=-%cpu | head -11    # 查看CPU占用前10
   ```

2. 登录失败监控：
   ```bash
   grep "Failed password" /var/log/auth.log
   ```

## 问题思考
1. 如何区分CPU瓶颈和I/O瓶颈？
2. 内存泄漏有哪些典型表现？
3. 什么时候应该使用perf而不是strace？
