# 第19小时：SSH安全加固 - 高级配置与防护

## 学习目标
- 掌握SSH密钥认证配置
- 理解SSH配置文件参数
- 学会防护SSH暴力破解
- 能够实现SSH多层防护

## 1. SSH密钥认证

### 1.1 生成SSH密钥对
```bash
# 生成RSA密钥（推荐4096位）
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# 生成Ed25519密钥（更安全，更快）
ssh-keygen -t ed25519 -C "your_email@example.com"

# 指定密钥文件名
ssh-keygen -t ed25519 -f ~/.ssh/id_work

# 查看公钥
cat ~/.ssh/id_ed25519.pub
```

### 1.2 部署公钥到服务器
```bash
# 方法1：使用ssh-copy-id（推荐）
ssh-copy-id user@server

# 方法2：手动复制
cat ~/.ssh/id_ed25519.pub | ssh user@server "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"

# 方法3：直接上传
scp ~/.ssh/id_ed25519.pub user@server:~/.ssh/authorized_keys

# 设置正确权限（重要！）
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

### 1.3 SSH配置文件（客户端）
```bash
# ~/.ssh/config
Host myserver
    HostName 192.168.1.100
    User admin
    Port 22
    IdentityFile ~/.ssh/id_work

Host github
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_github

# 使用
ssh myserver  # 自动使用配置
```

## 2. 服务器SSH配置加固

### 2.1 修改sshd_config
```bash
# 编辑配置文件
sudo nano /etc/ssh/sshd_config

# 关键配置项：
Port 2222                        # 修改默认端口
PermitRootLogin no               # 禁止root登录
PasswordAuthentication no        # 禁用密码登录
PubkeyAuthentication yes         # 启用公钥认证
MaxAuthTries 3                   # 最大认证尝试次数
ClientAliveInterval 300          # 客户端活跃检测（5分钟）
ClientAliveCountMax 2            # 最大超时次数
AllowUsers admin bob             # 只允许特定用户

# 重启SSH服务
sudo systemctl restart sshd
```

### 2.2 完整安全配置示例
```bash
# /etc/ssh/sshd_config 安全配置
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
AllowUsers admin bob

# 安全选项
X11Forwarding no
UsePAM yes
PrintMotd no
AcceptEnv LANG LC_*

# 客户端存活检测
ClientAliveInterval 300
ClientAliveCountMax 2
```

## 3. 防暴力破解

### 3.1 使用fail2ban
```bash
# 安装fail2ban
sudo apt install fail2ban -y

# 配置SSH防护
sudo nano /etc/fail2ban/jail.local

[sshd]
enabled = true
port = 2222
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600
findtime = 600

# 启动服务
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# 查看状态
sudo fail2ban-client status sshd
```

### 3.2 使用ufw限制SSH访问
```bash
# 只允许特定IP访问SSH
sudo ufw allow from 192.168.1.0/24 to any port 2222

# 限制连接速率
sudo ufw limit 2222/tcp

# 启用防火墙
sudo ufw enable
```

## 4. SSH隧道与端口转发

### 4.1 本地端口转发
```bash
# 访问远程MySQL（本地3306 -> 远程3306）
ssh -L 3306:localhost:3306 user@server

# 访问内网服务
ssh -L 8080:internal.server:80 user@gateway
```

### 4.2 远程端口转发
```bash
# 将本地服务暴露到远程
ssh -R 8080:localhost:3000 user@server
```

### 4.3 动态端口转发（SOCKS代理）
```bash
# 创建SOCKS代理
ssh -D 1080 user@server

# 配置浏览器使用 localhost:1080 作为SOCKS5代理
```

## 5. 多密钥管理

### 5.1 不同服务使用不同密钥
```bash
# ~/.ssh/config
Host work-server
    HostName work.example.com
    IdentityFile ~/.ssh/id_work
    User admin

Host personal-server
    HostName home.example.com
    IdentityFile ~/.ssh/id_personal
    User bob

Host github.com
    IdentityFile ~/.ssh/id_github
    User git
```

### 5.2 SSH Agent管理密钥
```bash
# 启动ssh-agent
eval $(ssh-agent)

# 添加密钥
ssh-add ~/.ssh/id_work
ssh-add ~/.ssh/id_personal

# 查看已加载的密钥
ssh-add -l

# 删除所有密钥
ssh-add -D
```

## 6. 高级安全技巧

### 6.1 双因素认证（2FA）
```bash
# 安装Google Authenticator
sudo apt install libpam-google-authenticator -y

# 配置
google-authenticator

# 修改PAM配置
sudo nano /etc/pam.d/sshd
# 添加：auth required pam_google_authenticator.so

# 修改sshd_config
ChallengeResponseAuthentication yes
```

### 6.2 SSH证书认证
```bash
# 生成CA密钥
ssh-keygen -t ed25519 -f ca_key

# 签发用户证书
ssh-keygen -s ca_key -I user_id -n admin -V +52w id_ed25519.pub

# 服务器配置信任CA
TrustedUserCAKeys /etc/ssh/ca_key.pub
```

### 6.3 堡垒机配置
```bash
# 使用ProxyJump跳转
ssh -J bastion.example.com target.internal

# config配置
Host target
    HostName target.internal
    ProxyJump bastion.example.com
    User admin
```

## 7. 故障排查

### 7.1 调试SSH连接
```bash
# 详细输出
ssh -v user@server
ssh -vv user@server   # 更详细
ssh -vvv user@server  # 最详细

# 测试配置文件
sudo sshd -t

# 查看SSH日志
sudo tail -f /var/log/auth.log
```

### 7.2 常见问题
```bash
# 权限问题
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/id_*
chmod 644 ~/.ssh/id_*.pub

# 重置known_hosts
ssh-keygen -R server_hostname

# 检查SELinux/AppArmor
sudo getenforce  # SELinux
sudo aa-status   # AppArmor
```

## 实践建议

1. **分步实施**：逐步加固，避免锁定自己
2. **保留后门**：配置前保留一个SSH会话
3. **测试验证**：新配置在新会话中测试
4. **备份配置**：修改前备份`/etc/ssh/sshd_config`
5. **监控日志**：定期检查`/var/log/auth.log`

## 安全检查清单

- [ ] 修改默认SSH端口
- [ ] 禁用root登录
- [ ] 启用密钥认证
- [ ] 禁用密码登录
- [ ] 配置fail2ban
- [ ] 限制允许登录的用户
- [ ] 设置客户端超时
- [ ] 启用防火墙规则
- [ ] 定期更新系统和SSH
- [ ] 监控登录日志

## 下一步

- 完成exercises.md中的练习
- 学习Hour 20 防火墙进阶配置
- 实践：搭建SSH堡垒机
