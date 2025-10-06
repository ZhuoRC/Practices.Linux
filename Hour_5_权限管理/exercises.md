# 第5小时：权限管理 - 练习

## 基础练习
1. 创建测试文件并设置权限：
   ```bash
   touch secret.txt
   chmod 600 secret.txt
   ls -l secret.txt
   ```

2. 创建共享目录并设置SGID：
   ```bash
   mkdir shared_dir
   chmod g+s shared_dir
   ```

3. 修改文件所有者：
   ```bash
   sudo touch system_file.conf
   sudo chown $USER:$USER system_file.conf
   ```

## 进阶练习
1. 设置SUID权限测试：
   ```bash
   cp /bin/ls custom_ls
   chmod u+s custom_ls
   ./custom_ls /root
   ```

2. 配置Sticky Bit保护目录：
   ```bash
   mkdir public_dir
   chmod +t public_dir
   ```

3. 批量修改权限：
   ```bash
   find . -name "*.sh" -exec chmod 755 {} \;
   ```

## 安全挑战
1. 创建安全权限配置脚本：
   ```bash
   #!/bin/bash
   # 自动保护敏感文件
   find ~ -name "*.key" -exec chmod 600 {} \;
   find ~/Documents -type d -exec chmod 700 {} \;
   ```

2. 恢复错误权限设置：
   ```bash
   # 恢复默认权限
   find . -type f -exec chmod 644 {} \;
   find . -type d -exec chmod 755 {} \;
   ```

## 权限分析
1. 检查系统权限问题：
   ```bash
   sudo find / -perm /4000 -type f  # 查找所有SUID文件
   sudo find / -perm /2000 -type f  # 查找所有SGID文件
   ```

## 问题思考
1. 为什么passwd命令需要SUID权限？
2. /tmp目录为什么需要Sticky Bit？
3. 如何防止权限提升攻击？
