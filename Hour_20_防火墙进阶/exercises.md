# 第20小时：防火墙进阶 - 练习题

## 基础练习

### 练习1：UFW基本配置
```bash
# 1. 检查UFW状态
sudo ufw status verbose

# 2. 如果未启用，先配置基本规则
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 3. 允许SSH（防止锁定自己）
sudo ufw allow ssh
# 或者
sudo ufw allow 22/tcp

# 4. 启用UFW
sudo ufw enable

# 5. 查看详细状态
sudo ufw status numbered

# 6. 允许HTTP和HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 7. 查看更新后的规则
sudo ufw status numbered
```

### 练习2：基于IP的访问控制
```bash
# 1. 允许特定IP访问所有端口
sudo ufw allow from 192.168.1.100

# 2. 允许本地网段访问SSH
sudo ufw allow from 192.168.1.0/24 to any port 22

# 3. 拒绝特定IP访问
sudo ufw deny from 10.0.0.50

# 4. 允许特定IP访问MySQL
sudo ufw allow from 192.168.1.10 to any port 3306

# 5. 查看规则
sudo ufw status numbered

# 6. 测试规则（如果可能）
# 从允许的IP尝试连接：ssh user@your_server_ip
# 从拒绝的IP尝试连接应该失败
```

### 练习3：端口范围管理
```bash
# 1. 允许一个端口范围（用于开发服务器）
sudo ufw allow 3000:3010/tcp

# 2. 允许UDP端口范围
sudo ufw allow 10000:10100/udp

# 3. 查看规则
sudo ufw status numbered

# 4. 测试端口（安装netcat如果没有）
sudo apt install netcat -y

# 5. 在一个终端监听端口
nc -l 3005

# 6. 在另一个终端测试连接
nc -zv localhost 3005

# 7. 清理：删除测试规则
sudo ufw delete allow 3000:3010/tcp
sudo ufw delete allow 10000:10100/udp
```

### 练习4：应用配置文件
```bash
# 1. 查看可用的应用配置
sudo ufw app list

# 2. 查看特定应用信息
sudo ufw app info OpenSSH
sudo ufw app info 'Nginx Full'

# 3. 创建自定义应用配置
sudo nano /etc/ufw/applications.d/customapp

# 添加以下内容：
# [CustomWebApp]
# title=Custom Web Application
# description=My custom web app on port 8080
# ports=8080/tcp

# 4. 更新应用列表
sudo ufw app update CustomWebApp

# 5. 允许应用
sudo ufw allow CustomWebApp

# 6. 验证规则
sudo ufw status | grep 8080

# 7. 清理
sudo ufw delete allow CustomWebApp
sudo rm /etc/ufw/applications.d/customapp
```

### 练习5：连接限速
```bash
# 1. 为SSH添加限速保护
sudo ufw limit ssh

# 2. 查看规则
sudo ufw status numbered

# 3. 模拟暴力破解（谨慎使用）
# 快速连接多次以触发限速
for i in {1..10}; do
    ssh -o ConnectTimeout=1 localhost 2>&1 | grep -q "Connection" && echo "Attempt $i"
    sleep 0.5
done

# 4. 查看UFW日志
sudo tail -20 /var/log/ufw.log

# 5. 为其他服务添加限速
sudo ufw limit 80/tcp

# 6. 验证配置
sudo ufw status verbose
```

## 进阶练习

### 练习6：日志配置和分析
```bash
# 1. 启用日志
sudo ufw logging medium

# 2. 创建一些测试流量
# 尝试访问被拒绝的端口
nc -zv localhost 23

# 3. 查看日志
sudo tail -f /var/log/ufw.log &
LOG_PID=$!

# 4. 创建更多测试流量
for port in 21 23 25 110 143; do
    nc -zv -w1 localhost $port 2>&1
done

# 5. 停止日志监控
kill $LOG_PID

# 6. 创建日志分析脚本
cat > ~/ufw-analyzer.sh << 'EOF'
#!/bin/bash
echo "=== UFW Log Summary ==="
echo
echo "Blocked connections count:"
sudo grep -c "UFW BLOCK" /var/log/ufw.log 2>/dev/null || echo "0"
echo
echo "Top 5 blocked ports:"
sudo grep "UFW BLOCK" /var/log/ufw.log | \
    grep -oP 'DPT=\K[0-9]+' | \
    sort | uniq -c | sort -nr | head -5
echo
echo "Top 5 source IPs:"
sudo grep "UFW BLOCK" /var/log/ufw.log | \
    grep -oP 'SRC=\K[0-9.]+' | \
    sort | uniq -c | sort -nr | head -5
EOF

chmod +x ~/ufw-analyzer.sh

# 7. 运行分析
./ufw-analyzer.sh
```

### 练习7：网络接口规则
```bash
# 1. 查看网络接口
ip addr show

# 2. 确定主要接口（通常是eth0, ens33, 或wlan0）
INTERFACE=$(ip route | grep default | awk '{print $5}')
echo "主接口: $INTERFACE"

# 3. 添加基于接口的规则
sudo ufw allow in on lo  # 允许环回接口

# 4. 限制特定接口的SSH访问
sudo ufw allow in on $INTERFACE to any port 22

# 5. 查看规则
sudo ufw status numbered

# 6. 测试规则
ssh localhost
```

### 练习8：高级规则管理
```bash
# 1. 创建测试环境
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 2. 按优先级添加规则
sudo ufw allow 22/tcp comment 'SSH access'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'

# 3. 插入高优先级规则
sudo ufw insert 1 allow from 192.168.1.0/24 comment 'Local network'

# 4. 查看规则顺序
sudo ufw status numbered

# 5. 删除特定规则
# 首先查看规则编号
sudo ufw status numbered
# 删除规则（例如删除第3条）
sudo ufw delete 3

# 6. 使用规则描述删除
sudo ufw delete allow 80/tcp

# 7. 重新添加并启用
sudo ufw allow 80/tcp
sudo ufw enable
```

### 练习9：备份和恢复
```bash
# 1. 创建备份目录
mkdir -p ~/ufw-backups

# 2. 备份当前规则
BACKUP_DATE=$(date +%Y%m%d_%H%M%S)
sudo cp /etc/ufw/user.rules ~/ufw-backups/user.rules.$BACKUP_DATE
sudo cp /etc/ufw/user6.rules ~/ufw-backups/user6.rules.$BACKUP_DATE

# 3. 导出规则为文本
sudo ufw status numbered > ~/ufw-backups/rules.$BACKUP_DATE.txt

# 4. 备份配置文件
sudo cp /etc/default/ufw ~/ufw-backups/ufw.default.$BACKUP_DATE
sudo cp -r /etc/ufw/applications.d ~/ufw-backups/applications.d.$BACKUP_DATE

# 5. 创建备份脚本
cat > ~/ufw-backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR=~/ufw-backups
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

echo "Backing up UFW configuration..."
sudo cp /etc/ufw/user.rules $BACKUP_DIR/user.rules.$TIMESTAMP
sudo cp /etc/ufw/user6.rules $BACKUP_DIR/user6.rules.$TIMESTAMP
sudo ufw status numbered > $BACKUP_DIR/rules.$TIMESTAMP.txt

echo "Backup completed: $BACKUP_DIR/*.$TIMESTAMP"
ls -lh $BACKUP_DIR/*.$TIMESTAMP
EOF

chmod +x ~/ufw-backup.sh

# 6. 测试备份脚本
./ufw-backup.sh

# 7. 查看备份
ls -lh ~/ufw-backups/
```

## 实战项目

### 项目1：Web服务器完整防火墙配置
```bash
# 创建完整的Web服务器防火墙配置

# 1. 重置并开始配置
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 2. 允许SSH（带限速）
sudo ufw limit 22/tcp comment 'SSH with rate limiting'

# 3. 允许Web流量
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'

# 4. 允许管理员IP完全访问
ADMIN_IP="192.168.1.100"  # 修改为你的IP
sudo ufw allow from $ADMIN_IP comment 'Admin full access'

# 5. 允许本地网段访问特定服务
sudo ufw allow from 192.168.1.0/24 to any port 3306 comment 'Local MySQL access'

# 6. 启用日志
sudo ufw logging medium

# 7. 创建自定义应用
sudo tee /etc/ufw/applications.d/webserver << EOF
[WebServer]
title=Web Server Stack
description=HTTP, HTTPS, and SSH
ports=22,80,443/tcp
EOF

# 8. 启用防火墙
sudo ufw enable

# 9. 验证配置
echo "=== UFW Configuration ==="
sudo ufw status numbered
echo
echo "=== Default Policies ==="
sudo ufw status verbose | grep "Default:"

# 10. 创建监控脚本
cat > ~/monitor-ufw.sh << 'EOF'
#!/bin/bash
while true; do
    clear
    echo "=== UFW Status Monitor ==="
    echo "Time: $(date)"
    echo
    sudo ufw status numbered
    echo
    echo "=== Recent Blocks ==="
    sudo tail -5 /var/log/ufw.log | grep BLOCK || echo "No blocks"
    sleep 5
done
EOF

chmod +x ~/monitor-ufw.sh

# 11. 运行监控（Ctrl+C停止）
# ./monitor-ufw.sh
```

### 项目2：多层网络安全配置
```bash
# 配置包含DMZ的多层网络架构

# 1. 准备环境
sudo ufw --force reset

# 2. 设置默认策略
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw default deny routed

# 3. 管理访问（仅特定IP）
ADMIN_NET="192.168.1.0/24"
sudo ufw allow from $ADMIN_NET to any port 22 comment 'Admin SSH'

# 4. Web层规则
sudo ufw allow 80/tcp comment 'Public HTTP'
sudo ufw allow 443/tcp comment 'Public HTTPS'

# 5. 应用层到数据库层
APP_NET="10.0.1.0/24"
sudo ufw allow from $APP_NET to any port 3306 comment 'App to MySQL'
sudo ufw allow from $APP_NET to any port 5432 comment 'App to PostgreSQL'
sudo ufw allow from $APP_NET to any port 6379 comment 'App to Redis'

# 6. 监控端口（仅内网）
MONITOR_NET="192.168.1.0/24"
sudo ufw allow from $MONITOR_NET to any port 9090 comment 'Prometheus'
sudo ufw allow from $MONITOR_NET to any port 3000 comment 'Grafana'

# 7. 日志和告警
sudo ufw logging high

# 8. 创建规则验证脚本
cat > ~/verify-firewall.sh << 'EOF'
#!/bin/bash

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}=== Firewall Rules Verification ===${NC}"
echo

# 检查UFW是否启用
if sudo ufw status | grep -q "Status: active"; then
    echo -e "${GREEN}✓ UFW is active${NC}"
else
    echo -e "${RED}✗ UFW is not active${NC}"
    exit 1
fi

# 检查SSH规则
if sudo ufw status | grep -q "22/tcp"; then
    echo -e "${GREEN}✓ SSH rule exists${NC}"
else
    echo -e "${YELLOW}⚠ No SSH rule found${NC}"
fi

# 检查Web规则
if sudo ufw status | grep -q "80/tcp"; then
    echo -e "${GREEN}✓ HTTP rule exists${NC}"
else
    echo -e "${YELLOW}⚠ No HTTP rule found${NC}"
fi

if sudo ufw status | grep -q "443/tcp"; then
    echo -e "${GREEN}✓ HTTPS rule exists${NC}"
else
    echo -e "${YELLOW}⚠ No HTTPS rule found${NC}"
fi

# 统计规则数量
RULE_COUNT=$(sudo ufw status numbered | grep -c "^\[")
echo
echo -e "Total rules: ${GREEN}$RULE_COUNT${NC}"

# 检查日志
if sudo ufw status verbose | grep -q "Logging:"; then
    LOG_LEVEL=$(sudo ufw status verbose | grep "Logging:" | awk '{print $2}')
    echo -e "Logging level: ${GREEN}$LOG_LEVEL${NC}"
fi

echo
echo -e "${GREEN}=== Verification Complete ===${NC}"
EOF

chmod +x ~/verify-firewall.sh

# 9. 启用防火墙
sudo ufw enable

# 10. 验证配置
./verify-firewall.sh
```

### 项目3：自动化防火墙管理工具
```bash
# 创建完整的UFW管理工具

cat > ~/ufw-tool.sh << 'EOF'
#!/bin/bash

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 配置文件
BACKUP_DIR=~/ufw-backups
mkdir -p $BACKUP_DIR

# 函数：显示菜单
show_menu() {
    clear
    echo -e "${GREEN}╔════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║    UFW Management Tool             ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════╝${NC}"
    echo
    echo -e "${BLUE}1)${NC} Show Status"
    echo -e "${BLUE}2)${NC} List Rules"
    echo -e "${BLUE}3)${NC} Add Rule"
    echo -e "${BLUE}4)${NC} Delete Rule"
    echo -e "${BLUE}5)${NC} Backup Configuration"
    echo -e "${BLUE}6)${NC} View Logs"
    echo -e "${BLUE}7)${NC} Quick Profiles"
    echo -e "${BLUE}8)${NC} Reset Firewall"
    echo -e "${BLUE}9)${NC} Enable/Disable UFW"
    echo -e "${BLUE}0)${NC} Exit"
    echo
}

# 函数：显示状态
show_status() {
    echo -e "${GREEN}=== UFW Status ===${NC}"
    sudo ufw status verbose
    echo
    read -p "Press Enter to continue..."
}

# 函数：列出规则
list_rules() {
    echo -e "${GREEN}=== UFW Rules ===${NC}"
    sudo ufw status numbered
    echo
    read -p "Press Enter to continue..."
}

# 函数：添加规则
add_rule() {
    echo -e "${YELLOW}=== Add New Rule ===${NC}"
    echo "1) Allow port"
    echo "2) Deny port"
    echo "3) Allow from IP"
    echo "4) Limit port (rate limiting)"
    read -p "Choose option: " option

    case $option in
        1)
            read -p "Enter port (e.g., 80/tcp): " port
            sudo ufw allow $port
            ;;
        2)
            read -p "Enter port (e.g., 23/tcp): " port
            sudo ufw deny $port
            ;;
        3)
            read -p "Enter IP address: " ip
            sudo ufw allow from $ip
            ;;
        4)
            read -p "Enter port (e.g., 22/tcp): " port
            sudo ufw limit $port
            ;;
    esac

    echo -e "${GREEN}Rule added${NC}"
    read -p "Press Enter to continue..."
}

# 函数：删除规则
delete_rule() {
    sudo ufw status numbered
    echo
    read -p "Enter rule number to delete: " num
    sudo ufw delete $num
    echo -e "${GREEN}Rule deleted${NC}"
    read -p "Press Enter to continue..."
}

# 函数：备份
backup_config() {
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)
    sudo cp /etc/ufw/user.rules $BACKUP_DIR/user.rules.$TIMESTAMP
    sudo cp /etc/ufw/user6.rules $BACKUP_DIR/user6.rules.$TIMESTAMP
    sudo ufw status numbered > $BACKUP_DIR/rules.$TIMESTAMP.txt
    echo -e "${GREEN}Backup created: $BACKUP_DIR/*.$TIMESTAMP${NC}"
    ls -lh $BACKUP_DIR/*.$TIMESTAMP
    read -p "Press Enter to continue..."
}

# 函数：查看日志
view_logs() {
    echo -e "${GREEN}=== Recent UFW Logs ===${NC}"
    echo "1) Show all recent logs"
    echo "2) Show blocked connections only"
    echo "3) Show allowed connections only"
    read -p "Choose option: " option

    case $option in
        1)
            sudo tail -50 /var/log/ufw.log
            ;;
        2)
            sudo grep "BLOCK" /var/log/ufw.log | tail -50
            ;;
        3)
            sudo grep "ALLOW" /var/log/ufw.log | tail -50
            ;;
    esac

    echo
    read -p "Press Enter to continue..."
}

# 函数：快速配置
quick_profiles() {
    echo -e "${YELLOW}=== Quick Profiles ===${NC}"
    echo "1) Web Server (SSH, HTTP, HTTPS)"
    echo "2) Database Server (SSH, MySQL)"
    echo "3) Development (SSH + common dev ports)"
    read -p "Choose profile: " profile

    case $profile in
        1)
            sudo ufw limit 22/tcp
            sudo ufw allow 80/tcp
            sudo ufw allow 443/tcp
            echo -e "${GREEN}Web server profile applied${NC}"
            ;;
        2)
            sudo ufw limit 22/tcp
            sudo ufw allow 3306/tcp
            echo -e "${GREEN}Database server profile applied${NC}"
            ;;
        3)
            sudo ufw limit 22/tcp
            sudo ufw allow 3000:3999/tcp
            sudo ufw allow 8000:8999/tcp
            echo -e "${GREEN}Development profile applied${NC}"
            ;;
    esac

    read -p "Press Enter to continue..."
}

# 函数：重置
reset_firewall() {
    echo -e "${RED}=== WARNING: This will delete all rules ===${NC}"
    read -p "Are you sure? (yes/no): " confirm

    if [ "$confirm" = "yes" ]; then
        sudo ufw --force reset
        echo -e "${GREEN}Firewall reset complete${NC}"
    else
        echo "Reset cancelled"
    fi

    read -p "Press Enter to continue..."
}

# 函数：启用/禁用
toggle_ufw() {
    if sudo ufw status | grep -q "Status: active"; then
        read -p "UFW is active. Disable it? (yes/no): " confirm
        if [ "$confirm" = "yes" ]; then
            sudo ufw disable
        fi
    else
        read -p "UFW is inactive. Enable it? (yes/no): " confirm
        if [ "$confirm" = "yes" ]; then
            sudo ufw enable
        fi
    fi

    read -p "Press Enter to continue..."
}

# 主循环
while true; do
    show_menu
    read -p "Choose option: " choice

    case $choice in
        1) show_status ;;
        2) list_rules ;;
        3) add_rule ;;
        4) delete_rule ;;
        5) backup_config ;;
        6) view_logs ;;
        7) quick_profiles ;;
        8) reset_firewall ;;
        9) toggle_ufw ;;
        0) echo "Goodbye!"; exit 0 ;;
        *) echo "Invalid option"; sleep 1 ;;
    esac
done
EOF

chmod +x ~/ufw-tool.sh

# 运行管理工具
echo "UFW管理工具已创建: ~/ufw-tool.sh"
echo "运行: ./ufw-tool.sh"
```

## 挑战练习

### 高级日志分析和自动响应
```bash
# 创建智能日志监控和自动封禁脚本

cat > ~/ufw-auto-ban.sh << 'EOF'
#!/bin/bash

# 配置
LOG_FILE="/var/log/ufw.log"
THRESHOLD=10  # 10次尝试
TIME_WINDOW=60  # 60秒内
BAN_FILE="/tmp/ufw_banned_ips.txt"

# 创建封禁记录文件
touch $BAN_FILE

echo "Monitoring UFW logs for suspicious activity..."
echo "Threshold: $THRESHOLD attempts in $TIME_WINDOW seconds"

# 分析日志并自动封禁
sudo tail -f $LOG_FILE | while read line; do
    # 提取被拒绝连接的源IP
    if echo "$line" | grep -q "BLOCK"; then
        SRC_IP=$(echo "$line" | grep -oP 'SRC=\K[0-9.]+')

        if [ ! -z "$SRC_IP" ]; then
            # 检查是否已封禁
            if ! grep -q "^$SRC_IP$" $BAN_FILE; then
                # 统计最近的尝试次数
                COUNT=$(sudo grep "SRC=$SRC_IP" $LOG_FILE | \
                        tail -100 | wc -l)

                if [ $COUNT -ge $THRESHOLD ]; then
                    echo "[$(date)] Auto-banning $SRC_IP (attempts: $COUNT)"
                    sudo ufw deny from $SRC_IP
                    echo "$SRC_IP" >> $BAN_FILE
                fi
            fi
        fi
    fi
done
EOF

chmod +x ~/ufw-auto-ban.sh

echo "自动封禁脚本已创建: ~/ufw-auto-ban.sh"
echo "使用: sudo ./ufw-auto-ban.sh"
```

## 练习总结

完成以上练习后，你应该能够：
1. 配置和管理UFW基本规则
2. 实现基于IP和端口的访问控制
3. 配置连接限速和速率限制
4. 分析和监控防火墙日志
5. 备份和恢复防火墙配置
6. 创建复杂的安全策略
7. 使用脚本自动化防火墙管理

## 清理命令
```bash
# 清理所有练习创建的文件和规则
sudo ufw --force reset
rm -rf ~/ufw-backups
rm -f ~/ufw-*.sh
rm -f /tmp/ufw_banned_ips.txt
sudo rm -f /etc/ufw/applications.d/customapp
sudo rm -f /etc/ufw/applications.d/webserver

# 恢复基本安全配置
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw enable
```
