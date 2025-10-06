# 第13小时：安全基础 - 练习

## 基础练习
1. 防火墙配置：
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw enable
   sudo ufw status
   ```

2. SSH安全加固：
   ```bash
   sudo nano /etc/ssh/sshd_config
   # 修改 PermitRootLogin no
   # 修改 PasswordAuthentication no
   sudo systemctl restart sshd
   ```

## 进阶练习
1. SELinux策略管理：
   ```bash
   sudo semanage port -a -t http_port_t -p tcp 8080
   sudo setsebool -P httpd_can_network_connect_db 1
   ```

2. 安全审计工具：
   ```bash
   sudo lynis audit system
   sudo chkrootkit
   ```

## 安全挑战
1. 系统加固检查：
   ```bash
   # 检查不必要的服务
   sudo systemctl list-unit-files --type=service | grep enabled
   
   # 检查文件权限
   sudo find / -perm -4000 -type f -exec ls -ld {} \;
   ```

2. 安全更新管理：
   ```bash
   sudo apt update && sudo apt upgrade --dry-run  # Debian
   sudo dnf updateinfo --security               # Fedora
   ```

## 问题思考
1. 为什么禁用root登录能提高系统安全性？
2. UFW和nftables各有什么优缺点？
3. 如何平衡安全性和系统可用性？
