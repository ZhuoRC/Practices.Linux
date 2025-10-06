# 第7小时：包管理

## 学习目标
- 理解Linux包管理系统
- 掌握常用包管理命令
- 能够安装、更新和移除软件包

## 核心概念
1. **包管理系统**
   - Debian系：apt (dpkg)
   - RedHat系：dnf/yum (rpm)
   - 通用：snap/flatpak

2. **软件仓库**
   - 官方仓库
   - PPA（个人包存档）
   - 第三方仓库

## 详细学习内容

### 1. APT包管理（Debian/Ubuntu）
- **更新仓库索引**：
  ```bash
  sudo apt update
  ```

- **安装软件包**：
  ```bash
  sudo apt install package_name
  ```

- **升级系统**：
  ```bash
  sudo apt upgrade        # 普通升级
  sudo apt full-upgrade  # 完全升级（可能移除旧包）
  ```

### 2. DNF包管理（Fedora/RHEL）
- **安装软件包**：
  ```bash
  sudo dnf install package_name
  ```

- **搜索软件包**：
  ```bash
  dnf search keyword
  ```

- **管理仓库**：
  ```bash
  sudo dnf repolist      # 列出仓库
  sudo dnf config-manager --add-repo repository_url
  ```

### 3. 通用包管理
- **Snap包**：
  ```bash
  sudo snap install package_name
  sudo snap refresh
  ```

- **Flatpak包**：
  ```bash
  flatpak install flathub package_name
  flatpak update
  ```

### 4. 源码编译安装
- 通用步骤：
  ```bash
  ./configure
  make
  sudo make install
  ```

## 安全实践
1. 只从可信来源安装软件
2. 定期更新系统：
   ```bash
   sudo apt update && sudo apt upgrade -y  # Debian系
   sudo dnf upgrade --refresh              # Fedora系
   ```
3. 验证软件包签名

## 练习建议
1. 安装常用工具（htop、neofetch）
2. 练习添加和移除软件仓库
3. 尝试从源码编译简单程序
