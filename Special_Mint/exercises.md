# 第1小时：Linux Mint基础 - 增强型练习题

## 一、系统准备与安装
1. **验证ISO镜像完整性**
   ```bash
   # 下载SHA256校验文件
   wget https://linuxmint.com/download_checksums.php
   # 验证镜像哈希值
   sha256sum linuxmint-22-cinnamon.iso
   ```

2. **创建持久化USB安装盘**
   ```bash
   # 使用Rufus创建带持久化存储的USB
   # 选择"DD"模式写入镜像
   # 分配至少4GB持久化空间
   ```

## 二、基础系统配置
3. **多语言环境配置**
   ```bash
   # 安装中文输入法框架
   sudo apt install fcitx5-chinese-addons -y
   # 配置区域设置
   sudo dpkg-reconfigure locales
   ```

4. **网络高级配置**
   ```bash
   # 使用nmtui配置网络连接
   sudo nmtui
   # 创建静态IP配置文件
   sudo nano /etc/NetworkManager/system-connections/MyNetwork.nmconnection
   ```

## 三、软件管理实践
5. **PPA源管理**
   ```bash
   # 添加Google Chrome源
   wget -qO - https://dl.google.com/linux/linux_signing_key.pub | sudo apt-key add -
   sudo sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list'
   ```

6. **Snap应用管理**
   ```bash
   # 安装经典snap应用
   sudo snap install hello-world
   # 查看已安装snap包
   snap list
   ```

## 四、系统监控与维护
7. **硬件监控**
   ```bash
   # 安装传感器监控工具
   sudo apt install lm-sensors -y
   # 检测硬件温度
   sensors
   ```

8. **磁盘空间优化**
   ```bash
   # 清理旧内核
   sudo apt autoremove --purge
   # 查看大文件占用
   sudo du -ah /var/log/ | sort -rh | head -n 20
   ```

## 五、综合实践项目
9. **自动化安装脚本**
   ```bash
   # 创建基础环境部署脚本
   nano setup.sh
   #!/bin/bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install git curl vim -y
   git clone https://github.com/linuxmint/mint-meta.git
   ```

10. **系统信息报告**
    ```bash
    # 生成系统诊断报告
    inxi -Fxxxz --admin --verbosity=7 > system_report.txt
    # 分析日志文件
    journalctl -b -1 > last_boot_log.txt
