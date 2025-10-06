# 第19小时：SSH安全加固 - 练习题

## 基础练习

### 练习1：生成和部署SSH密钥
```bash
# 1. 生成Ed25519密钥
ssh-keygen -t ed25519 -C "practice@example.com" -f ~/.ssh/id_practice

# 2. 查看公钥
cat ~/.ssh/id_practice.pub

# 3. 部署到服务器（替换为实际服务器）
ssh-copy-id -i ~/.ssh/id_practice.pub user@192.168.1.100

# 4. 测试密钥登录
ssh -i ~/.ssh/id_practice user@192.168.1.100
```

### 练习2：配置SSH客户端
```bash
# 创建SSH配置文件
nano ~/.ssh/config

# 添加配置
Host testserver
    HostName 192.168.1.100
    User admin
    Port 22
    IdentityFile ~/.ssh/id_practice

# 测试简化连接
ssh testserver
```

### 练习3：基础SSH加固
```bash
# 1. 备份配置
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak

# 2. 修改配置
sudo nano /etc/ssh/sshd_config

# 修改以下内容：
Port 2222
PermitRootLogin no
PasswordAuthentication no
MaxAuthTries 3

# 3. 测试配置
sudo sshd -t

# 4. 重启SSH服务
sudo systemctl restart sshd

# 5. 新终端测试连接
ssh -p 2222 user@localhost
```

## 进阶练习

### 练习4：配置fail2ban
```bash
# 1. 安装fail2ban
sudo apt update
sudo apt install fail2ban -y

# 2. 创建本地配置
sudo nano /etc/fail2ban/jail.local

[DEFAULT]
bantime  = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = 2222
logpath = /var/log/auth.log

# 3. 启动服务
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# 4. 查看状态
sudo fail2ban-client status
sudo fail2ban-client status sshd
```

### 练习5：SSH端口转发
```bash
# 1. 本地端口转发（访问远程MySQL）
ssh -L 3307:localhost:3306 user@dbserver

# 测试
mysql -h 127.0.0.1 -P 3307 -u root -p

# 2. 远程端口转发（暴露本地Web服务）
ssh -R 8080:localhost:80 user@publicserver

# 3. 动态转发（SOCKS代理）
ssh -D 1080 user@proxyserver

# 配置浏览器使用 localhost:1080 SOCKS5代理
```

### 练习6：多密钥管理
```bash
# 1. 生成不同用途的密钥
ssh-keygen -t ed25519 -f ~/.ssh/id_github -C "github"
ssh-keygen -t ed25519 -f ~/.ssh/id_work -C "work"
ssh-keygen -t ed25519 -f ~/.ssh/id_personal -C "personal"

# 2. 配置SSH config
nano ~/.ssh/config

Host github.com
    IdentityFile ~/.ssh/id_github
    User git

Host work-*
    IdentityFile ~/.ssh/id_work
    User admin

Host personal-*
    IdentityFile ~/.ssh/id_personal
    User bob

# 3. 使用ssh-agent管理
eval $(ssh-agent)
ssh-add ~/.ssh/id_work
ssh-add ~/.ssh/id_personal
ssh-add -l
```

## 实战项目

### 项目1：完整SSH加固方案
```bash
#!/bin/bash
# ssh_hardening.sh - SSH安全加固脚本

set -euo pipefail

# 备份配置
sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak.$(date +%Y%m%d)

# 创建安全配置
cat | sudo tee /etc/ssh/sshd_config << 'EOF'
# 基础配置
Port 2222
Protocol 2
HostKey /etc/ssh/ssh_host_ed25519_key

# 认证
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
PermitEmptyPasswords no
ChallengeResponseAuthentication no

# 限制
MaxAuthTries 3
MaxSessions 10
LoginGraceTime 60
AllowUsers admin

# 安全
X11Forwarding no
PrintMotd no
ClientAliveInterval 300
ClientAliveCountMax 2
EOF

# 测试配置
sudo sshd -t

# 配置防火墙
sudo ufw allow 2222/tcp
sudo ufw enable

# 安装fail2ban
sudo apt install -y fail2ban

sudo tee /etc/fail2ban/jail.local << 'EOF'
[sshd]
enabled = true
port = 2222
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600
EOF

# 启动服务
sudo systemctl restart sshd
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

echo "SSH加固完成！"
echo "新端口: 2222"
echo "请在新终端测试连接，不要关闭当前会话！"
```

### 项目2：SSH监控脚本
```bash
#!/bin/bash
# ssh_monitor.sh - SSH登录监控

LOG_FILE="/var/log/auth.log"

# 统计登录尝试
echo "=== SSH登录统计 ==="
echo "成功登录:"
sudo grep "Accepted" $LOG_FILE | tail -10

echo -e "\n失败尝试:"
sudo grep "Failed password" $LOG_FILE | tail -10

echo -e "\n攻击IP TOP10:"
sudo grep "Failed password" $LOG_FILE | \
    awk '{print $(NF-3)}' | \
    sort | uniq -c | sort -rn | head -10

echo -e "\n当前SSH会话:"
who
```

### 项目3：密钥管理工具
```bash
#!/bin/bash
# ssh_key_manager.sh - SSH密钥管理

KEY_DIR="$HOME/.ssh"

generate_key() {
    local name=$1
    local email=$2

    echo "生成密钥: $name"
    ssh-keygen -t ed25519 -f "$KEY_DIR/id_$name" -C "$email"
}

deploy_key() {
    local name=$1
    local server=$2

    echo "部署密钥到 $server"
    ssh-copy-id -i "$KEY_DIR/id_$name.pub" "$server"
}

list_keys() {
    echo "=== 密钥列表 ==="
    ls -lh "$KEY_DIR"/id_* 2>/dev/null || echo "无密钥"
}

case ${1:-} in
    generate)
        generate_key "$2" "$3"
        ;;
    deploy)
        deploy_key "$2" "$3"
        ;;
    list)
        list_keys
        ;;
    *)
        echo "用法: $0 {generate|deploy|list} [参数]"
        echo "  generate <name> <email>"
        echo "  deploy <name> <server>"
        echo "  list"
        ;;
esac
```

## 挑战题

### 挑战1：SSH跳板机配置
```bash
# 1. 配置跳板机
Host bastion
    HostName bastion.example.com
    User admin
    IdentityFile ~/.ssh/id_bastion

# 2. 通过跳板机访问内网
Host internal-*
    ProxyJump bastion
    User admin
    IdentityFile ~/.ssh/id_internal

Host internal-web
    HostName 10.0.1.10

Host internal-db
    HostName 10.0.1.20

# 3. 使用
ssh internal-web  # 自动通过bastion跳转
```

### 挑战2：SSH双因素认证
```bash
# 1. 安装Google Authenticator
sudo apt install libpam-google-authenticator -y

# 2. 配置用户
google-authenticator
# 扫描二维码，保存密钥

# 3. 配置PAM
sudo nano /etc/pam.d/sshd
# 添加: auth required pam_google_authenticator.so

# 4. 配置sshd
sudo nano /etc/ssh/sshd_config
# 修改:
ChallengeResponseAuthentication yes
UsePAM yes

# 5. 重启SSH
sudo systemctl restart sshd
```

## 技能检查清单

- [ ] 能够生成各类型SSH密钥
- [ ] 掌握密钥部署方法
- [ ] 会配置SSH客户端config
- [ ] 理解sshd_config参数
- [ ] 能够禁用密码登录
- [ ] 会配置fail2ban防护
- [ ] 掌握SSH端口转发
- [ ] 能够管理多个密钥
- [ ] 会使用ssh-agent
- [ ] 掌握SSH调试方法

## 安全实践建议

1. **永远保留后门**: 修改SSH配置时保持一个会话连接
2. **逐步加固**: 不要一次性修改所有配置
3. **测试验证**: 新配置必须在新会话中测试
4. **备份配置**: 修改前备份`/etc/ssh/sshd_config`
5. **监控日志**: 定期检查`/var/log/auth.log`

## 下一步

- 学习Hour 20 防火墙进阶
- 实践：搭建企业级SSH堡垒机
- 研究：SSH证书认证机制
