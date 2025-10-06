# 第22小时：性能调优实战 - 系统优化案例

## 学习目标
- 掌握性能分析工具使用
- 识别系统性能瓶颈
- 实施针对性优化方案

## 1. 性能分析工具

### 1.1 CPU性能分析
```bash
# 查看CPU使用率
top
htop  # 更友好的界面

# 按CPU排序
top -o %CPU

# 查看CPU详细信息
lscpu
cat /proc/cpuinfo

# CPU平均负载
uptime
# 1分钟、5分钟、15分钟平均负载

# 查找CPU占用高的进程
ps aux --sort=-%cpu | head -10
```

### 1.2 内存性能分析
```bash
# 内存使用情况
free -h
vmstat 1  # 每秒更新

# 查看进程内存
ps aux --sort=-%mem | head -10

# 详细内存信息
cat /proc/meminfo

# 检查内存泄漏
valgrind --leak-check=full ./program
```

### 1.3 磁盘I/O分析
```bash
# 磁盘使用率
iostat -x 1

# 查看I/O等待
top  # 查看wa%

# 磁盘读写速度
sudo iotop

# 文件系统I/O
df -h
du -sh /*
```

## 2. 性能瓶颈识别

### 2.1 CPU瓶颈
```bash
# 症状：
# - 高CPU使用率(>80%)
# - 高负载(load > CPU核心数)
# - 进程频繁上下文切换

# 排查工具
mpstat -P ALL 1  # 各CPU核心使用率
perf top         # 热点函数分析
```

### 2.2 内存瓶颈
```bash
# 症状：
# - 可用内存<10%
# - swap使用率高
# - 频繁page fault

# 排查
free -h
swapon -s
cat /proc/sys/vm/swappiness  # swap倾向(0-100)
```

### 2.3 磁盘I/O瓶颈
```bash
# 症状：
# - iowait高(>20%)
# - 读写速度慢
# - 队列深度大

# 排查
iostat -xz 1
lsof | grep deleted  # 查找被删除但未释放的文件
```

## 3. 优化方案

### 3.1 CPU优化
```bash
# 1. 调整进程优先级
nice -n 10 ./program        # 降低优先级
renice -n -5 -p PID         # 提高优先级

# 2. CPU亲和性(绑定核心)
taskset -c 0,1 ./program    # 绑定到核心0,1

# 3. 启用CPU省电模式
sudo cpupower frequency-set --governor powersave
# 或性能模式
sudo cpupower frequency-set --governor performance
```

### 3.2 内存优化
```bash
# 1. 调整swap倾向
sudo sysctl vm.swappiness=10
# 永久设置
echo "vm.swappiness=10" | sudo tee -a /etc/sysctl.conf

# 2. 清理缓存
sudo sync
sudo sysctl -w vm.drop_caches=3

# 3. 配置内存压缩
sudo sysctl vm.page-cluster=0  # 减少预读
```

### 3.3 磁盘I/O优化
```bash
# 1. 调整I/O调度器
# 查看当前调度器
cat /sys/block/sda/queue/scheduler

# SSD使用none或mq-deadline
echo none | sudo tee /sys/block/sda/queue/scheduler

# HDD使用bfq
echo bfq | sudo tee /sys/block/sda/queue/scheduler

# 2. 增加文件描述符限制
ulimit -n 65535
# 永久设置
echo "* soft nofile 65535" | sudo tee -a /etc/security/limits.conf

# 3. 优化文件系统
sudo tune2fs -o journal_data_writeback /dev/sda1
```

## 4. 网络性能优化

```bash
# 1. TCP调优
sudo sysctl -w net.ipv4.tcp_fin_timeout=30
sudo sysctl -w net.ipv4.tcp_keepalive_time=1200
sudo sysctl -w net.core.somaxconn=1024

# 2. 增加缓冲区
sudo sysctl -w net.core.rmem_max=16777216
sudo sysctl -w net.core.wmem_max=16777216

# 3. 启用BBR拥塞控制
echo "net.core.default_qdisc=fq" | sudo tee -a /etc/sysctl.conf
echo "net.ipv4.tcp_congestion_control=bbr" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

## 5. 实战案例

### 案例1：Web服务器优化
```bash
# 问题：高并发下响应慢

# 1. 检查瓶颈
top
netstat -an | grep :80 | wc -l  # 当前连接数

# 2. 优化Nginx
cat >> /etc/nginx/nginx.conf << 'EOF'
worker_processes auto;
worker_connections 4096;
keepalive_timeout 65;

# 开启gzip压缩
gzip on;
gzip_types text/plain text/css application/json;
EOF

# 3. 系统调优
sudo sysctl -w net.ipv4.tcp_max_syn_backlog=8192
sudo sysctl -w net.core.somaxconn=4096

# 4. 重启服务
sudo systemctl restart nginx
```

### 案例2：数据库性能优化
```bash
# MySQL/MariaDB优化
sudo nano /etc/mysql/my.cnf

[mysqld]
innodb_buffer_pool_size = 2G       # 内存的70-80%
innodb_log_file_size = 256M
max_connections = 500
query_cache_size = 64M

# 重启数据库
sudo systemctl restart mysql

# 分析慢查询
sudo mysql -e "SET GLOBAL slow_query_log = 'ON';"
sudo tail -f /var/log/mysql/slow.log
```

### 案例3：高I/O应用优化
```bash
# 1. 使用tmpfs减少磁盘写入
sudo mount -t tmpfs -o size=512M tmpfs /tmp/cache

# 2. 调整文件系统参数
sudo mount -o remount,noatime,nodiratime /

# 3. 启用磁盘缓存
sudo hdparm -W1 /dev/sda  # 启用写缓存
```

## 6. 监控和预警

```bash
# 使用netdata实时监控
bash <(curl -Ss https://my-netdata.io/kickstart.sh)

# 简单监控脚本
cat > /usr/local/bin/monitor.sh << 'EOF'
#!/bin/bash

# CPU
cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)

# 内存
mem_usage=$(free | grep Mem | awk '{print $3/$2 * 100.0}')

# 磁盘
disk_usage=$(df -h / | tail -1 | awk '{print $5}' | cut -d'%' -f1)

echo "CPU: ${cpu_usage}%, 内存: ${mem_usage}%, 磁盘: ${disk_usage}%"

# 告警
if (( $(echo "$cpu_usage > 80" | bc -l) )); then
    echo "CPU使用率过高！" | mail -s "性能告警" admin@example.com
fi
EOF

chmod +x /usr/local/bin/monitor.sh

# 定时执行
(crontab -l 2>/dev/null; echo "*/5 * * * * /usr/local/bin/monitor.sh") | crontab -
```

## 7. 性能测试工具

```bash
# Web压测
ab -n 10000 -c 100 http://localhost/

# 更强大的压测工具
wrk -t12 -c400 -d30s http://localhost/

# 数据库压测
sysbench --test=oltp prepare
sysbench --test=oltp --num-threads=16 run

# 磁盘性能测试
dd if=/dev/zero of=/tmp/test bs=1M count=1024 oflag=direct
hdparm -Tt /dev/sda
```

## 实践建议

1. **基线测试**：优化前建立性能基线
2. **逐步优化**：一次改一项，记录效果
3. **监控验证**：持续监控优化效果
4. **文档记录**：记录所有优化操作
5. **备份配置**：修改前备份配置文件

## 性能优化清单

- [ ] 识别性能瓶颈(CPU/内存/磁盘/网络)
- [ ] 调整系统参数(sysctl)
- [ ] 优化应用配置
- [ ] 实施缓存策略
- [ ] 配置监控告警
- [ ] 定期性能测试
- [ ] 文档化优化方案

## 下一步

- 完成exercises.md中的优化实战
- 学习Hour 16 自动化部署
- 实践：搭建监控系统
