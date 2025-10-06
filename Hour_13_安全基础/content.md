# 第13小时：安全基础

## 学习目标
- 掌握Linux基本安全原则
- 理解防火墙配置
- 学会使用SELinux/AppArmor
- 能够进行系统加固

## 核心概念
1. **安全原则**
   - 最小权限原则
   - 纵深防御
   - 安全审计

2. **安全机制**
   - 防火墙（iptables/nftables）
   - 强制访问控制（SELinux/AppArmor）
   - 安全更新管理

## 详细学习内容

### 1. 防火墙配置
- **ufw**：简单防火墙
  ```bash
  sudo ufw allow 22/tcp   # 允许SSH
  sudo ufw deny 23/tcp    # 拒绝Telnet
  sudo ufw enable         # 启用防火墙
  ```

- **nftables**：现代防火墙
  ```bash
  nft add table inet filter
  nft add chain inet filter input { type filter hook input priority 0; }
  nft add rule inet filter input tcp dport 22 accept
  ```

### 2. 强制访问控制
- **SELinux**（RHEL系）：
  ```bash
  getenforce             # 查看状态
  setenforce 1           # 启用
  semanage port -a -t http_port_t -p tcp 8080  # 允许端口
  ```

- **AppArmor**（Debian系）：
  ```bash
  aa-status              # 查看状态
  aa-enforce /etc/apparmor.d/usr.sbin.nginx  # 启用配置
  ```

### 3. 系统加固
1. 禁用root登录：
   ```bash
   sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
   ```

2. 配置SSH密钥认证：
   ```bash
   ssh-keygen -t ed25519
   ssh-copy-id user@host
   ```

3. 定期安全更新：
   ```bash
   sudo apt update && sudo apt upgrade -y  # Debian
   sudo dnf update --security             # Fedora
   ```

### 4. 安全审计
- **lynis**：系统审计工具
  ```bash
  sudo lynis audit system
  ```

- **chkrootkit**：rootkit检测
  ```bash
  sudo chkrootkit
  ```

## 安全实践
1. 定期备份重要数据
2. 使用强密码策略
3. 监控系统日志：
   ```bash
   grep 'Failed password' /var/log/auth.log
   ```

## 练习建议
1. 配置基本防火墙规则
2. 练习SELinux/AppArmor管理
3. 执行系统安全审计
