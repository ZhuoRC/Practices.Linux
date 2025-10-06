# 第22小时：性能调优实战 - 练习题

## 基础练习

### 练习1：系统性能基准测试
```bash
# 1. CPU性能测试
echo "=== CPU Performance Test ==="
time echo "scale=5000; a(1)*4" | bc -l

# 2. 使用sysbench测试CPU
sudo apt install sysbench -y
sysbench cpu --cpu-max-prime=20000 run

# 3. 内存测试
sysbench memory --memory-block-size=1K --memory-total-size=10G run

# 4. 磁盘I/O测试
sysbench fileio --file-total-size=2G prepare
sysbench fileio --file-total-size=2G --file-test-mode=rndrw run
sysbench fileio --file-total-size=2G cleanup

# 5. 记录基准结果
cat > ~/performance-baseline.txt << 'EOF'
Performance Baseline Report
Date: $(date)
===========================
CPU Test: [record your results]
Memory Test: [record your results]
Disk I/O: [record your results]
EOF
```

### 练习2：进程监控和分析
```bash
# 1. 查看所有进程
ps aux --sort=-%mem | head -20

# 2. 查看CPU使用最高的进程
ps aux --sort=-%cpu | head -10

# 3. 使用top监控
top -b -n 1 | head -20

# 4. 使用htop（更友好的界面）
sudo apt install htop -y
htop

# 5. 查看特定进程详情
pidof nginx
ps -p $(pidof nginx) -o pid,ppid,%cpu,%mem,cmd

# 6. 使用ps查看进程树
ps axjf | less

# 7. 监控进程资源使用
#!/bin/bash
PROCESS="chrome"
while true; do
    clear
    echo "=== Process Monitor: $PROCESS ==="
    echo "Time: $(date)"
    ps aux | grep $PROCESS | grep -v grep | awk '{printf "PID: %s CPU: %s%% MEM: %s%%\n", $2, $3, $4}'
    sleep 2
done
```

### 练习3：内存分析和优化
```bash
# 1. 查看内存使用情况
free -h

# 2. 详细内存信息
cat /proc/meminfo

# 3. 查看交换空间使用
swapon --show
free -h | grep Swap

# 4. 查看内存消耗最多的进程
ps aux --sort=-%mem | head -10

# 5. 清理缓存（谨慎使用）
# 先同步缓存到磁盘
sync

# 仅清理页面缓存
echo 1 | sudo tee /proc/sys/vm/drop_caches

# 清理目录项和inode
echo 2 | sudo tee /proc/sys/vm/drop_caches

# 清理所有缓存
echo 3 | sudo tee /proc/sys/vm/drop_caches

# 6. 查看清理后的内存
free -h

# 7. 检查内存泄漏（使用valgrind）
sudo apt install valgrind -y
# 示例：valgrind --leak-check=yes ./your-program
```

### 练习4：磁盘I/O性能分析
```bash
# 1. 查看磁盘使用情况
df -h

# 2. 查看inode使用
df -i

# 3. 查看磁盘I/O统计
iostat -x 2 5

# 4. 如果没有iostat，安装sysstat
sudo apt install sysstat -y
iostat -x 2 5

# 5. 使用iotop查看I/O使用（需要root）
sudo apt install iotop -y
sudo iotop -o

# 6. 测试磁盘读性能
sudo hdparm -Tt /dev/sda

# 7. 使用dd测试写性能
dd if=/dev/zero of=/tmp/test bs=1M count=1024 conv=fdatasync
rm /tmp/test

# 8. 使用fio进行详细测试
sudo apt install fio -y

# 随机读测试
fio --name=random-read --ioengine=libaio --iodepth=16 --rw=randread --bs=4k --size=1G --numjobs=1 --runtime=60 --time_based --group_reporting

# 顺序写测试
fio --name=sequential-write --ioengine=libaio --iodepth=1 --rw=write --bs=1M --size=1G --numjobs=1 --runtime=60 --time_based --group_reporting
```

### 练习5：网络性能监控
```bash
# 1. 查看网络连接
netstat -tunlp
# 或使用ss（更现代）
ss -tunlp

# 2. 查看网络统计
netstat -s

# 3. 实时监控网络流量
sudo apt install iftop -y
sudo iftop -i eth0

# 4. 使用vnstat监控网络流量
sudo apt install vnstat -y
sudo vnstat -u -i eth0
vnstat -i eth0

# 5. 测试网络带宽（需要两台机器）
# 服务器端
sudo apt install iperf3 -y
iperf3 -s

# 客户端
# iperf3 -c server_ip

# 6. DNS查询性能测试
dig google.com
time nslookup google.com

# 7. 网络延迟测试
ping -c 10 8.8.8.8
```

## 进阶练习

### 练习6：系统调优参数配置
```bash
# 1. 查看当前内核参数
sysctl -a | grep -i swappiness
sysctl -a | grep -i dirty

# 2. 临时调整交换分区使用倾向
# 值越小表示尽量少使用swap（0-100）
sudo sysctl vm.swappiness=10

# 3. 调整脏页刷新参数
sudo sysctl vm.dirty_ratio=15
sudo sysctl vm.dirty_background_ratio=5

# 4. 永久保存配置
sudo tee -a /etc/sysctl.conf << EOF
# 性能调优参数
vm.swappiness=10
vm.dirty_ratio=15
vm.dirty_background_ratio=5
vm.vfs_cache_pressure=50
net.core.somaxconn=1024
net.ipv4.tcp_max_syn_backlog=2048
EOF

# 5. 应用配置
sudo sysctl -p

# 6. 调整文件描述符限制
ulimit -n
echo "fs.file-max = 100000" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p

# 7. 为特定用户设置limits
sudo tee -a /etc/security/limits.conf << EOF
* soft nofile 65536
* hard nofile 65536
* soft nproc 65536
* hard nproc 65536
EOF
```

### 练习7：服务性能优化（Nginx示例）
```bash
# 1. 安装Nginx
sudo apt install nginx -y

# 2. 备份原始配置
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup

# 3. 优化Nginx配置
sudo tee /etc/nginx/nginx.conf << 'EOF'
user www-data;
worker_processes auto;
worker_rlimit_nofile 100000;
pid /run/nginx.pid;

events {
    worker_connections 4096;
    use epoll;
    multi_accept on;
}

http {
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 20M;

    # Gzip compression
    gzip on;
    gzip_disable "msie6";
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Cache
    open_file_cache max=10000 inactive=20s;
    open_file_cache_valid 30s;
    open_file_cache_min_uses 2;
    open_file_cache_errors on;

    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;

    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;
}
EOF

# 4. 测试配置
sudo nginx -t

# 5. 重启Nginx
sudo systemctl restart nginx

# 6. 性能测试
sudo apt install apache2-utils -y
ab -n 1000 -c 10 http://localhost/

# 7. 监控Nginx性能
watch -n 1 'ps aux | grep nginx'
```

### 练习8：数据库性能分析（MySQL）
```bash
# 1. 安装MySQL
sudo apt install mysql-server -y

# 2. 安装mysqltuner
sudo apt install mysqltuner -y

# 3. 运行性能分析
sudo mysqltuner

# 4. 查看MySQL性能变量
mysql -u root -p -e "SHOW VARIABLES LIKE '%buffer%';"
mysql -u root -p -e "SHOW STATUS LIKE '%connection%';"

# 5. 查看慢查询
mysql -u root -p -e "SHOW VARIABLES LIKE 'slow_query%';"

# 6. 启用慢查询日志
sudo tee -a /etc/mysql/mysql.conf.d/mysqld.cnf << 'EOF'
slow_query_log = 1
slow_query_log_file = /var/log/mysql/mysql-slow.log
long_query_time = 2
log_queries_not_using_indexes = 1
EOF

# 7. 重启MySQL
sudo systemctl restart mysql

# 8. 查看进程列表
mysql -u root -p -e "SHOW PROCESSLIST;"

# 9. 优化表
mysql -u root -p -e "OPTIMIZE TABLE your_table;"
```

### 练习9：创建性能监控脚本
```bash
# 创建综合性能监控脚本
cat > ~/performance-monitor.sh << 'EOF'
#!/bin/bash

# 性能监控脚本
LOG_FILE=~/performance-monitor.log

monitor_cpu() {
    echo "=== CPU Usage ===" >> $LOG_FILE
    top -bn1 | grep "Cpu(s)" >> $LOG_FILE
    ps aux --sort=-%cpu | head -5 >> $LOG_FILE
    echo "" >> $LOG_FILE
}

monitor_memory() {
    echo "=== Memory Usage ===" >> $LOG_FILE
    free -h >> $LOG_FILE
    ps aux --sort=-%mem | head -5 >> $LOG_FILE
    echo "" >> $LOG_FILE
}

monitor_disk() {
    echo "=== Disk Usage ===" >> $LOG_FILE
    df -h | grep -v tmpfs >> $LOG_FILE
    echo "" >> $LOG_FILE
}

monitor_network() {
    echo "=== Network Connections ===" >> $LOG_FILE
    ss -s >> $LOG_FILE
    echo "" >> $LOG_FILE
}

monitor_load() {
    echo "=== System Load ===" >> $LOG_FILE
    uptime >> $LOG_FILE
    echo "" >> $LOG_FILE
}

# 主循环
while true; do
    echo "======================================" >> $LOG_FILE
    echo "Performance Report - $(date)" >> $LOG_FILE
    echo "======================================" >> $LOG_FILE

    monitor_load
    monitor_cpu
    monitor_memory
    monitor_disk
    monitor_network

    # 每5分钟记录一次
    sleep 300
done
EOF

chmod +x ~/performance-monitor.sh

# 后台运行监控
# nohup ~/performance-monitor.sh &

echo "性能监控脚本已创建: ~/performance-monitor.sh"
```

## 实战项目

### 项目1：Web服务器完整性能调优
```bash
# 1. 创建调优项目目录
mkdir -p ~/performance-tuning/web-server
cd ~/performance-tuning/web-server

# 2. 系统参数调优
cat > system-tuning.sh << 'EOF'
#!/bin/bash

echo "Applying system performance tuning..."

# 内核参数优化
sudo tee -a /etc/sysctl.conf << 'SYSCTL'
# 网络优化
net.core.somaxconn = 65535
net.core.netdev_max_backlog = 65535
net.ipv4.tcp_max_syn_backlog = 65535
net.ipv4.tcp_fin_timeout = 10
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_max_tw_buckets = 400000

# TCP buffer优化
net.core.rmem_max = 16777216
net.core.wmem_max = 16777216
net.ipv4.tcp_rmem = 4096 87380 16777216
net.ipv4.tcp_wmem = 4096 65536 16777216

# 文件系统优化
fs.file-max = 2097152
vm.swappiness = 10
vm.dirty_ratio = 15
vm.dirty_background_ratio = 5
SYSCTL

sudo sysctl -p

# 文件描述符限制
sudo tee -a /etc/security/limits.conf << 'LIMITS'
* soft nofile 1000000
* hard nofile 1000000
* soft nproc 1000000
* hard nproc 1000000
LIMITS

echo "System tuning completed!"
EOF

chmod +x system-tuning.sh
sudo ./system-tuning.sh

# 3. Nginx性能优化配置
cat > nginx-performance.conf << 'EOF'
user www-data;
worker_processes auto;
worker_rlimit_nofile 100000;

events {
    worker_connections 4096;
    use epoll;
    multi_accept on;
}

http {
    # Basic Settings
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    keepalive_requests 100000;

    # Compression
    gzip on;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # Caching
    open_file_cache max=200000 inactive=20s;
    open_file_cache_valid 30s;
    open_file_cache_min_uses 2;
    open_file_cache_errors on;

    # Buffer optimization
    client_body_buffer_size 128k;
    client_max_body_size 10m;
    client_header_buffer_size 1k;
    large_client_header_buffers 4 8k;
    output_buffers 1 32k;
    postpone_output 1460;

    # Logging
    access_log off;
    error_log /var/log/nginx/error.log crit;
}
EOF

echo "Nginx configuration created"

# 4. 性能测试脚本
cat > performance-test.sh << 'EOF'
#!/bin/bash

echo "=== Web Server Performance Test ==="

# 基准测试
echo "Running baseline test..."
ab -n 10000 -c 100 http://localhost/ > baseline-results.txt

# 并发测试
echo "Running concurrency tests..."
for concurrent in 50 100 200 500; do
    echo "Testing with $concurrent concurrent connections..."
    ab -n 10000 -c $concurrent http://localhost/ > "test-c${concurrent}.txt"
done

# 生成报告
echo "=== Performance Test Results ===" > performance-report.txt
echo "Date: $(date)" >> performance-report.txt
echo "" >> performance-report.txt

for file in test-c*.txt; do
    echo "=== $file ===" >> performance-report.txt
    grep "Requests per second" $file >> performance-report.txt
    grep "Time per request" $file >> performance-report.txt
    echo "" >> performance-report.txt
done

echo "Performance test completed. Check performance-report.txt"
EOF

chmod +x performance-test.sh
```

### 项目2：数据库性能调优项目
```bash
# 创建MySQL调优项目
mkdir -p ~/performance-tuning/mysql
cd ~/performance-tuning/mysql

# 1. MySQL优化配置
cat > mysql-optimize.cnf << 'EOF'
[mysqld]
# 基础设置
max_connections = 500
max_connect_errors = 100000

# InnoDB优化
innodb_buffer_pool_size = 2G
innodb_log_file_size = 512M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT

# 查询缓存
query_cache_type = 1
query_cache_size = 256M
query_cache_limit = 2M

# 临时表
tmp_table_size = 64M
max_heap_table_size = 64M

# 日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/mysql-slow.log
long_query_time = 2
log_queries_not_using_indexes = 1

# 线程缓存
thread_cache_size = 50

# 表缓存
table_open_cache = 2000
table_definition_cache = 1000
EOF

# 2. 数据库性能测试脚本
cat > db-benchmark.sh << 'EOF'
#!/bin/bash

DB_USER="root"
DB_PASS=""
DB_NAME="test_performance"

# 创建测试数据库
mysql -u$DB_USER -p$DB_PASS -e "CREATE DATABASE IF NOT EXISTS $DB_NAME;"

# 创建测试表
mysql -u$DB_USER -p$DB_PASS $DB_NAME << 'SQL'
CREATE TABLE IF NOT EXISTS test_table (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    data TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_email (email)
);
SQL

# 插入测试数据
echo "Inserting test data..."
for i in {1..10000}; do
    mysql -u$DB_USER -p$DB_PASS $DB_NAME -e "INSERT INTO test_table (name, email, data) VALUES ('User$i', 'user$i@example.com', 'Test data $i');"
done

# 运行查询测试
echo "Running query tests..."
time mysql -u$DB_USER -p$DB_PASS $DB_NAME -e "SELECT * FROM test_table WHERE name LIKE 'User%' LIMIT 100;"
time mysql -u$DB_USER -p$DB_PASS $DB_NAME -e "SELECT COUNT(*) FROM test_table;"

# 分析表
mysql -u$DB_USER -p$DB_PASS $DB_NAME -e "ANALYZE TABLE test_table;"
mysql -u$DB_USER -p$DB_PASS $DB_NAME -e "OPTIMIZE TABLE test_table;"

echo "Database benchmark completed"
EOF

chmod +x db-benchmark.sh
```

### 项目3：完整系统监控仪表板
```bash
# 创建监控仪表板项目
mkdir -p ~/performance-tuning/monitoring
cd ~/performance-tuning/monitoring

# 创建综合监控脚本
cat > monitor-dashboard.sh << 'EOF'
#!/bin/bash

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

display_header() {
    clear
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}   System Performance Dashboard${NC}"
    echo -e "${GREEN}   $(date)${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo
}

display_cpu() {
    echo -e "${YELLOW}CPU Usage:${NC}"
    top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1"%"}'
    echo
}

display_memory() {
    echo -e "${YELLOW}Memory Usage:${NC}"
    free -h | grep Mem | awk '{print "Total: "$2" | Used: "$3" ("$3/$2*100"%) | Free: "$4}'
    echo
}

display_disk() {
    echo -e "${YELLOW}Disk Usage:${NC}"
    df -h | grep -vE '^Filesystem|tmpfs|cdrom' | awk '{print $1": "$5" used"}'
    echo
}

display_load() {
    echo -e "${YELLOW}System Load:${NC}"
    uptime | awk -F'load average:' '{print $2}'
    echo
}

display_network() {
    echo -e "${YELLOW}Network Connections:${NC}"
    ss -s
    echo
}

display_top_processes() {
    echo -e "${YELLOW}Top 5 CPU Processes:${NC}"
    ps aux --sort=-%cpu | head -6 | tail -5 | awk '{printf "%-10s %s%%\n", $11, $3}'
    echo
    echo -e "${YELLOW}Top 5 Memory Processes:${NC}"
    ps aux --sort=-%mem | head -6 | tail -5 | awk '{printf "%-10s %s%%\n", $11, $4}'
    echo
}

# 主循环
while true; do
    display_header
    display_load
    display_cpu
    display_memory
    display_disk
    display_network
    display_top_processes

    echo -e "${GREEN}Refreshing in 5 seconds... (Ctrl+C to exit)${NC}"
    sleep 5
done
EOF

chmod +x monitor-dashboard.sh

echo "监控仪表板已创建"
echo "运行: ./monitor-dashboard.sh"
```

## 高级挑战

### 自动化性能报告生成器
```bash
cat > ~/performance-report-generator.sh << 'EOF'
#!/bin/bash

REPORT_FILE="performance-report-$(date +%Y%m%d-%H%M%S).html"

cat > $REPORT_FILE << 'HTML'
<!DOCTYPE html>
<html>
<head>
    <title>Performance Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; }
        h2 { color: #666; }
        table { border-collapse: collapse; width: 100%; margin: 20px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #4CAF50; color: white; }
        .metric { background-color: #f2f2f2; padding: 10px; margin: 10px 0; }
    </style>
</head>
<body>
    <h1>System Performance Report</h1>
    <p>Generated: $(date)</p>

    <h2>System Information</h2>
    <div class="metric">
        <pre>$(uname -a)</pre>
    </div>

    <h2>CPU Information</h2>
    <div class="metric">
        <pre>$(lscpu | head -20)</pre>
    </div>

    <h2>Memory Usage</h2>
    <div class="metric">
        <pre>$(free -h)</pre>
    </div>

    <h2>Disk Usage</h2>
    <div class="metric">
        <pre>$(df -h)</pre>
    </div>

    <h2>Top Processes (CPU)</h2>
    <table>
        <tr>
            <th>PID</th>
            <th>User</th>
            <th>CPU%</th>
            <th>MEM%</th>
            <th>Command</th>
        </tr>
HTML

ps aux --sort=-%cpu | head -11 | tail -10 | awk '{print "<tr><td>"$2"</td><td>"$1"</td><td>"$3"</td><td>"$4"</td><td>"$11"</td></tr>"}' >> $REPORT_FILE

cat >> $REPORT_FILE << 'HTML'
    </table>

    <h2>Network Statistics</h2>
    <div class="metric">
        <pre>$(ss -s)</pre>
    </div>

</body>
</html>
HTML

echo "Performance report generated: $REPORT_FILE"
xdg-open $REPORT_FILE 2>/dev/null || echo "Open $REPORT_FILE in your browser"
EOF

chmod +x ~/performance-report-generator.sh

echo "性能报告生成器已创建: ~/performance-report-generator.sh"
```

## 练习总结

完成以上练习后，你应该能够：
1. 进行系统性能基准测试
2. 监控和分析CPU、内存、磁盘、网络性能
3. 调优系统内核参数
4. 优化Web服务器配置
5. 进行数据库性能调优
6. 创建自动化监控脚本
7. 生成性能报告
8. 识别和解决性能瓶颈

## 清理命令
```bash
# 清理测试文件和目录
rm -rf ~/performance-tuning
rm -rf ~/performance-monitor.log
rm -f ~/performance-*.sh
rm -f ~/performance-report-*.html
rm -f test-c*.txt baseline-results.txt

# 恢复系统默认配置（如果需要）
# sudo cp /etc/sysctl.conf.backup /etc/sysctl.conf
# sudo sysctl -p
```
