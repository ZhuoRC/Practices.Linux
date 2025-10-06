# 第6小时：进程管理 - 练习

## 基础练习
1. 启动并监控进程：
   ```bash
   sleep 300 &  # 启动后台进程
   ps aux | grep sleep
   jobs
   ```

2. 进程状态切换：
   ```bash
   sleep 300 &  # 启动后台进程
   fg %1        # 切换到前台
   Ctrl+Z       # 暂停进程
   bg %1        # 后台继续运行
   ```

3. 终止进程：
   ```bash
   sleep 300 &
   kill -9 $(pgrep sleep)  # 强制终止
   ```

## 进阶练习
1. 优先级控制：
   ```bash
   nice -n 19 sleep 300 &  # 最低优先级
   renice -n -5 -p $(pgrep sleep)  # 提高优先级
   ```

2. 进程树查看：
   ```bash
   pstree -p  # 显示进程树
   ```

3. 系统资源监控：
   ```bash
   top -b -n 1 > system_report.txt  # 生成系统报告
   ```

## 守护进程管理
1. 创建简单守护进程：
   ```bash
   #!/bin/bash
   while true; do
     echo "Daemon running at $(date)" >> /tmp/daemon.log
     sleep 60
   done
   ```

2. 使用systemd管理服务：
   ```bash
   sudo systemctl status   # 查看服务状态
   sudo journalctl -xe     # 查看服务日志
   ```

## 安全挑战
1. 僵尸进程检测与清理：
   ```bash
   ps aux | grep 'Z'      # 查找僵尸进程
   sudo kill -9 $(ps -A -ostat,ppid | awk '/[Zz]/ {print $2}')
   ```

2. 资源限制配置：
   ```bash
   ulimit -a               # 查看当前限制
   ulimit -u 100           # 限制用户进程数
   ```

## 问题思考
1. 前台进程和后台进程有何区别？
2. 为什么kill -9应该作为最后手段？
3. 如何防止系统资源耗尽？
