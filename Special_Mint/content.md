# 第1小时：Linux Mint基础

## 学习目标
- 掌握Linux Mint的安装和基本配置
- 理解Mint与其它Linux发行版的区别
- 能够使用Mint完成基础操作

## 核心概念
1. **Linux Mint简介**
   - 发行版特点
   - 桌面环境（Cinnamon/MATE/Xfce）
   - 软件管理工具（Software Manager）

2. **安装与配置**
   - 系统要求
   - 安装步骤
   - 初始系统配置

3. **基础操作**
   - 文件管理
   - 软件安装
   - 系统监控

## 详细学习内容

### 1. Linux Mint简介
- **Mint主要特点**：
  - 用户友好，适合初学者
  - 预装多媒体支持
  - 基于Ubuntu的稳定性

- **桌面环境**：
  - Cinnamon：现代、功能丰富
  - MATE：经典、轻量级
  - Xfce：极简、高效

### 2. 安装步骤
- **系统要求**：
  ```bash
  # 最低配置
  CPU：1GHz
  内存：512MB
  磁盘：15GB
  ```

- **安装流程**：
  1. 下载ISO镜像并验证完整性
     ```bash
     sha256sum linuxmint-22-cinnamon.iso
     ```
  2. 使用Rufus创建持久化USB
  3. 启动安装程序
  4. 分区设置（建议单独/boot分区）
  5. 完成安装并清理旧内核
     ```bash
     sudo apt autoremove --purge
     ```

### 3. 初始配置
- **系统更新**：
  ```bash
  sudo apt update && sudo apt upgrade -y
  ```

- **安装常用软件**：
  ```bash
  sudo apt install firefox vlc libreoffice -y
  sudo snap install hello-world
  ```

- **网络配置**：
  ```bash
  # 使用nmtui配置网络
  sudo nmtui
  # 查看IP地址
  ip a
  ```

### 4. 系统管理实践
- **软件管理**：
  ```bash
  # 添加PPA源示例
  sudo add-apt-repository ppa:example/ppa
  # 安装Snap应用
  sudo snap install code --classic
  ```

- **硬件监控**：
  ```bash
  # 查看硬件温度
  sensors
  # 生成系统报告
  inxi -Fxxxz
  ```

- **日志分析**：
  ```bash
  # 查看最近日志
  journalctl -x -u NetworkManager
  ```

## 练习建议
1. 下载并安装Linux Mint
2. 配置系统语言和时区
3. 练习使用软件管理工具
4. 查看系统信息和日志

## 常见问题解答
Q: 如何验证ISO镜像完整性？
A: 使用`sha256sum`对比官网校验值

Q: 如何清理系统磁盘空间？
A: 使用`sudo apt autoremove --purge`和`sudo bleachbit`

Q: Mint的软件源配置文件在哪里？
A: `/etc/apt/sources.list`和`/etc/apt/sources.list.d/`目录

## 扩展阅读
- [Linux Mint官方文档](https://linuxmint.com/documentation.php)
- [Mint桌面环境对比](https://linuxmint.com/edition.php)
- [Advanced System Administration](https://linuxmint.com/guides)
- [Package Management Guide](https://linuxmint.com/wiki/index.php/Software_Management)
