# 第20小时：防火墙进阶 - UFW高级配置

## 学习目标
- 掌握UFW的高级配置技巧
- 理解防火墙规则优先级和匹配顺序
- 学会配置端口转发和NAT
- 实现复杂的安全策略
- 能够troubleshoot防火墙问题

## 1. UFW基础回顾

### 安装和启用
```bash
# 安装UFW（Linux Mint通常已预装）
sudo apt update
sudo apt install ufw -y

# 查看状态
sudo ufw status

# 启用UFW（注意：确保SSH规则已添加）
sudo ufw allow ssh
sudo ufw enable

# 查看详细状态
sudo ufw status verbose

# 查看编号规则
sudo ufw status numbered
```

### 基本规则管理
```bash
# 允许特定端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 拒绝特定端口
sudo ufw deny 23/tcp

# 删除规则（通过编号）
sudo ufw status numbered
sudo ufw delete 2

# 删除规则（通过规则描述）
sudo ufw delete allow 80/tcp

# 重置所有规则
sudo ufw --force reset
```

## 2. 高级规则配置

### 2.1 基于IP地址的规则
```bash
# 允许特定IP访问
sudo ufw allow from 192.168.1.100

# 允许特定IP访问特定端口
sudo ufw allow from 192.168.1.100 to any port 22

# 允许整个子网
sudo ufw allow from 192.168.1.0/24

# 允许子网访问特定端口
sudo ufw allow from 192.168.1.0/24 to any port 3306

# 拒绝特定IP
sudo ufw deny from 203.0.113.50

# 拒绝IP段访问特定端口
sudo ufw deny from 203.0.113.0/24 to any port 80
```

### 2.2 基于网络接口的规则
```bash
# 查看网络接口
ip addr show

# 允许特定接口上的流量
sudo ufw allow in on eth0 to any port 80

# 拒绝特定接口的流量
sudo ufw deny in on wlan0 to any port 22

# 允许内网接口的所有流量
sudo ufw allow in on eth1

# 限制外网接口的SSH访问
sudo ufw limit in on eth0 to any port 22
```

### 2.3 端口范围规则
```bash
# 允许端口范围（TCP）
sudo ufw allow 6000:6007/tcp

# 允许端口范围（UDP）
sudo ufw allow 60000:61000/udp

# 针对特定IP的端口范围
sudo ufw allow from 192.168.1.100 to any port 8000:8100/tcp

# 拒绝端口范围
sudo ufw deny 1:1024/tcp
```

### 2.4 应用配置文件
```bash
# 查看可用的应用配置
sudo ufw app list

# 查看应用详细信息
sudo ufw app info 'Nginx Full'
sudo ufw app info OpenSSH

# 使用应用配置
sudo ufw allow 'Nginx Full'
sudo ufw allow 'Apache Full'
sudo ufw allow OpenSSH

# 创建自定义应用配置
sudo nano /etc/ufw/applications.d/myapp
```

自定义应用配置示例：
```ini
[MyWebApp]
title=My Web Application
description=Custom web application on ports 8080 and 8443
ports=8080,8443/tcp

[MyGameServer]
title=Game Server
description=Game server with TCP and UDP ports
ports=25565/tcp|25565/udp
```

使用自定义配置：
```bash
# 重新加载应用列表
sudo ufw app update MyWebApp

# 应用规则
sudo ufw allow MyWebApp
```

## 3. 连接限速和速率限制

### 防止暴力破解
```bash
# 限制SSH连接（6次/30秒）
sudo ufw limit ssh
sudo ufw limit 22/tcp

# 限制特定端口
sudo ufw limit 80/tcp

# 针对特定IP的限速
sudo ufw limit from 192.168.1.0/24 to any port 22
```

### 手动配置更细粒度的限速
编辑 `/etc/ufw/before.rules`：
```bash
sudo nano /etc/ufw/before.rules
```

在 `*filter` 之前添加：
```
# Rate limiting for HTTP
-A ufw-before-input -p tcp --dport 80 -m state --state NEW -m recent --set
-A ufw-before-input -p tcp --dport 80 -m state --state NEW -m recent --update --seconds 60 --hitcount 20 -j DROP
```

## 4. 日志配置和监控

### 配置日志级别
```bash
# 启用日志（默认级别low）
sudo ufw logging on

# 设置日志级别
sudo ufw logging low      # 记录被拒绝的包
sudo ufw logging medium   # 记录被拒绝的包和无效包
sudo ufw logging high     # 记录所有允许的包（慎用）
sudo ufw logging full     # 记录所有包（极度详细）

# 关闭日志
sudo ufw logging off
```

### 查看日志
```bash
# 查看UFW日志
sudo tail -f /var/log/ufw.log

# 过滤被拒绝的连接
sudo grep "UFW BLOCK" /var/log/ufw.log

# 统计被拒绝最多的IP
sudo grep "UFW BLOCK" /var/log/ufw.log | awk '{print $12}' | sort | uniq -c | sort -nr | head -10

# 查看最近被拒绝的连接
sudo grep "UFW BLOCK" /var/log/ufw.log | tail -20

# 实时监控被拒绝的连接
sudo tail -f /var/log/ufw.log | grep "BLOCK"
```

### 日志分析脚本
```bash
# 创建日志分析脚本
cat > ~/ufw-log-analyzer.sh << 'EOF'
#!/bin/bash

echo "=== UFW Log Analysis ==="
echo

echo "Top 10 Blocked IPs:"
sudo grep "UFW BLOCK" /var/log/ufw.log | \
    grep -oP 'SRC=\K[0-9.]+' | \
    sort | uniq -c | sort -nr | head -10

echo
echo "Top 10 Blocked Ports:"
sudo grep "UFW BLOCK" /var/log/ufw.log | \
    grep -oP 'DPT=\K[0-9]+' | \
    sort | uniq -c | sort -nr | head -10

echo
echo "Protocol Distribution:"
sudo grep "UFW BLOCK" /var/log/ufw.log | \
    grep -oP 'PROTO=\K\w+' | \
    sort | uniq -c

echo
echo "Recent Blocks (last 10):"
sudo grep "UFW BLOCK" /var/log/ufw.log | tail -10
EOF

chmod +x ~/ufw-log-analyzer.sh
```

运行分析：
```bash
./ufw-log-analyzer.sh
```

## 5. 端口转发和NAT

### 启用IP转发
```bash
# 临时启用
sudo sysctl -w net.ipv4.ip_forward=1

# 永久启用
echo "net.ipv4.ip_forward=1" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

### 配置端口转发
编辑 `/etc/ufw/before.rules`：
```bash
sudo nano /etc/ufw/before.rules
```

在 `*filter` 之前添加 NAT 规则：
```
# NAT table rules
*nat
:POSTROUTING ACCEPT [0:0]

# 端口转发：外部8080 -> 内部192.168.1.100:80
-A PREROUTING -i eth0 -p tcp --dport 8080 -j DNAT --to-destination 192.168.1.100:80

# 源地址转换（共享上网）
-A POSTROUTING -s 192.168.1.0/24 -o eth0 -j MASQUERADE

# Commit nat table
COMMIT
```

### 具体端口转发示例
```bash
# 编辑before.rules
sudo nano /etc/ufw/before.rules
```

添加以下内容（在 `*filter` 之前）：
```
*nat
:PREROUTING ACCEPT [0:0]
:POSTROUTING ACCEPT [0:0]

# Web服务器转发：外部80 -> 内部服务器
-A PREROUTING -i eth0 -p tcp --dport 80 -j DNAT --to-destination 192.168.1.10:80
-A PREROUTING -i eth0 -p tcp --dport 443 -j DNAT --to-destination 192.168.1.10:443

# SSH转发到不同内部服务器
-A PREROUTING -i eth0 -p tcp --dport 2221 -j DNAT --to-destination 192.168.1.20:22
-A PREROUTING -i eth0 -p tcp --dport 2222 -j DNAT --to-destination 192.168.1.21:22

# 源地址转换
-A POSTROUTING -s 192.168.1.0/24 -o eth0 -j MASQUERADE

COMMIT
```

重新加载UFW：
```bash
sudo ufw disable
sudo ufw enable
```

## 6. 默认策略和规则优先级

### 设置默认策略
```bash
# 设置默认拒绝入站
sudo ufw default deny incoming

# 设置默认允许出站
sudo ufw default allow outgoing

# 设置默认拒绝转发
sudo ufw default deny routed

# 查看当前默认策略
sudo ufw status verbose
```

### 理解规则优先级
UFW规则匹配顺序：
1. 用户定义的before.rules
2. 用户添加的规则（按添加顺序）
3. 用户定义的after.rules
4. 默认策略

### 插入高优先级规则
```bash
# 在第1位插入规则
sudo ufw insert 1 allow from 192.168.1.100

# 在第5位插入规则
sudo ufw insert 5 deny from 203.0.113.0/24

# 查看编号规则
sudo ufw status numbered
```

## 7. IPv6配置

### 启用IPv6支持
```bash
# 编辑UFW配置
sudo nano /etc/default/ufw
```

确保以下设置：
```
IPV6=yes
```

### IPv6规则示例
```bash
# 允许IPv6地址访问
sudo ufw allow from 2001:db8::1

# 允许IPv6端口
sudo ufw allow 80/tcp

# 限制IPv6 SSH访问
sudo ufw limit proto tcp from 2001:db8::/32 to any port 22

# 查看IPv6规则
sudo ufw status | grep v6
```

## 8. 实用安全策略

### Web服务器安全配置
```bash
# 1. 基本设置
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 2. 允许SSH（限速）
sudo ufw limit 22/tcp

# 3. 允许HTTP和HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 4. 允许特定管理IP完全访问
sudo ufw allow from 192.168.1.100

# 5. 启用日志
sudo ufw logging medium

# 6. 启用防火墙
sudo ufw enable
```

### 数据库服务器安全配置
```bash
# 1. 默认拒绝
sudo ufw default deny incoming

# 2. 仅允许应用服务器访问数据库
sudo ufw allow from 192.168.1.10 to any port 3306
sudo ufw allow from 192.168.1.11 to any port 3306

# 3. 允许SSH（限速，仅来自跳板机）
sudo ufw allow from 192.168.1.5 to any port 22

# 4. 启用防火墙
sudo ufw enable
```

### 开发环境配置
```bash
# 允许常用开发端口
sudo ufw allow 3000:3999/tcp  # Node.js开发服务器
sudo ufw allow 8000:8999/tcp  # Python/Django开发服务器
sudo ufw allow 4200/tcp       # Angular开发服务器
sudo ufw allow 5000/tcp       # Flask默认端口
sudo ufw allow 9000/tcp       # PHP-FPM
```

### Docker主机配置
```bash
# Docker默认使用iptables，可能与UFW冲突
# 配置UFW与Docker共存

# 1. 编辑Docker配置
sudo nano /etc/docker/daemon.json
```

添加：
```json
{
  "iptables": false
}
```

```bash
# 2. 重启Docker
sudo systemctl restart docker

# 3. 手动添加Docker规则
sudo ufw allow from 172.17.0.0/16
sudo ufw route allow from 172.17.0.0/16
```

## 9. 故障排查

### 常见问题诊断
```bash
# 检查UFW状态
sudo ufw status verbose

# 检查底层iptables规则
sudo iptables -L -n -v
sudo ip6tables -L -n -v

# 测试端口是否开放（从其他机器）
nc -zv target_ip 80
telnet target_ip 80

# 使用nmap扫描
nmap -p 80,443 target_ip

# 检查服务是否在监听
sudo netstat -tlnp | grep :80
sudo ss -tlnp | grep :80
```

### 规则调试
```bash
# 启用详细日志
sudo ufw logging high

# 监控实时日志
sudo tail -f /var/log/ufw.log

# 测试连接并查看日志
# 从另一个终端发起连接，观察日志输出

# 临时禁用UFW进行测试
sudo ufw disable

# 测试后重新启用
sudo ufw enable
```

### 备份和恢复
```bash
# 备份当前规则
sudo cp /etc/ufw/user.rules ~/ufw-backup-user.rules
sudo cp /etc/ufw/user6.rules ~/ufw-backup-user6.rules

# 导出当前配置
sudo ufw status numbered > ~/ufw-rules-backup.txt

# 恢复规则（方法1：复制文件）
sudo cp ~/ufw-backup-user.rules /etc/ufw/user.rules
sudo cp ~/ufw-backup-user6.rules /etc/ufw/user6.rules
sudo ufw reload

# 恢复规则（方法2：重新应用）
sudo ufw --force reset
# 然后根据backup.txt重新添加规则
```

## 10. 高级配置文件

### 自定义before.rules示例
```bash
sudo nano /etc/ufw/before.rules
```

完整示例：
```
#
# before.rules - 在UFW命令行规则之前执行
#

# 允许所有环回接口流量
-A ufw-before-input -i lo -j ACCEPT
-A ufw-before-output -o lo -j ACCEPT

# 允许已建立的连接
-A ufw-before-input -m conntrack --ctstate RELATED,ESTABLISHED -j ACCEPT
-A ufw-before-output -m conntrack --ctstate RELATED,ESTABLISHED -j ACCEPT
-A ufw-before-forward -m conntrack --ctstate RELATED,ESTABLISHED -j ACCEPT

# 丢弃无效包
-A ufw-before-input -m conntrack --ctstate INVALID -j DROP

# 允许ICMP（ping）
-A ufw-before-input -p icmp --icmp-type echo-request -j ACCEPT

# 允许DHCP客户端
-A ufw-before-input -p udp --sport 67 --dport 68 -j ACCEPT

# SSH暴力破解防护
-A ufw-before-input -p tcp --dport 22 -m conntrack --ctstate NEW -m recent --set
-A ufw-before-input -p tcp --dport 22 -m conntrack --ctstate NEW -m recent --update --seconds 60 --hitcount 4 -j DROP

# HTTP速率限制
-A ufw-before-input -p tcp --dport 80 -m conntrack --ctstate NEW -m recent --set --name HTTP
-A ufw-before-input -p tcp --dport 80 -m conntrack --ctstate NEW -m recent --update --seconds 1 --hitcount 50 --name HTTP -j DROP

# 完成规则
COMMIT
```

## 11. 实用脚本

### UFW管理脚本
```bash
cat > ~/ufw-manager.sh << 'EOF'
#!/bin/bash

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

show_status() {
    echo -e "${GREEN}=== UFW Status ===${NC}"
    sudo ufw status verbose
}

show_rules() {
    echo -e "${GREEN}=== UFW Rules (Numbered) ===${NC}"
    sudo ufw status numbered
}

backup_rules() {
    BACKUP_DIR=~/ufw-backups
    mkdir -p $BACKUP_DIR
    TIMESTAMP=$(date +%Y%m%d_%H%M%S)

    sudo cp /etc/ufw/user.rules "$BACKUP_DIR/user.rules.$TIMESTAMP"
    sudo cp /etc/ufw/user6.rules "$BACKUP_DIR/user6.rules.$TIMESTAMP"

    echo -e "${GREEN}Backup created: $BACKUP_DIR/*.$TIMESTAMP${NC}"
}

quick_allow() {
    echo -e "${YELLOW}Enter port to allow:${NC}"
    read port
    sudo ufw allow $port
    echo -e "${GREEN}Port $port allowed${NC}"
}

quick_deny() {
    echo -e "${YELLOW}Enter port to deny:${NC}"
    read port
    sudo ufw deny $port
    echo -e "${RED}Port $port denied${NC}"
}

case "$1" in
    status)
        show_status
        ;;
    rules)
        show_rules
        ;;
    backup)
        backup_rules
        ;;
    allow)
        quick_allow
        ;;
    deny)
        quick_deny
        ;;
    *)
        echo "Usage: $0 {status|rules|backup|allow|deny}"
        exit 1
        ;;
esac
EOF

chmod +x ~/ufw-manager.sh
```

使用示例：
```bash
./ufw-manager.sh status
./ufw-manager.sh backup
./ufw-manager.sh allow
```

## 实践建议
1. 在虚拟机中测试复杂规则，避免锁定自己
2. 始终保持SSH规则（使用limit而非allow）
3. 定期备份防火墙规则
4. 监控日志以发现异常访问
5. 使用应用配置文件简化管理
6. 测试规则变更前先用--dry-run或--check

## 参考资源
- [UFW官方文档](https://help.ubuntu.com/community/UFW)
- [UFW手册页](https://manpages.ubuntu.com/manpages/focal/man8/ufw.8.html)
- [Linux防火墙最佳实践](https://www.netfilter.org/documentation/)
