# 第7小时：包管理 - 练习

## 基础练习
1. APT包管理实践：
   ```bash
   sudo apt update
   sudo apt install neofetch
   neofetch
   ```

2. 添加和移除PPA：
   ```bash
   sudo add-apt-repository ppa:libreoffice/ppa
   sudo apt install libreoffice
   sudo add-apt-repository --remove ppa:libreoffice/ppa
   ```

3. 源码编译安装：
   ```bash
   wget https://example.com/source.tar.gz
   tar -xvf source.tar.gz
   cd source/
   ./configure
   make
   sudo make install
   ```

## 进阶练习
1. 管理Snap包：
   ```bash
   sudo snap install spotify
   sudo snap refresh
   sudo snap remove spotify
   ```

2. Flatpak应用安装：
   ```bash
   flatpak install flathub org.gimp.GIMP
   flatpak run org.gimp.GIMP
   flatpak uninstall org.gimp.GIMP
   ```

3. 创建本地仓库：
   ```bash
   # 创建本地deb仓库
   mkdir local-repo
   cp *.deb local-repo/
   cd local-repo
   dpkg-scanpackages . /dev/null | gzip -9c > Packages.gz
   ```

## 安全挑战
1. 验证软件包签名：
   ```bash
   wget https://example.com/package.deb
   wget https://example.com/package.deb.asc
   gpg --verify package.deb.asc package.deb
   ```

2. 清理无用包：
   ```bash
   sudo apt autoremove  # Debian系
   sudo dnf autoremove  # Fedora系
   ```

3. 锁定重要软件包：
   ```bash
   sudo apt-mark hold package_name  # Debian系
   sudo dnf versionlock package_name  # Fedora系
   ```

## 问题思考
1. 官方仓库和PPA仓库有什么区别？
2. 什么时候应该选择源码编译安装？
3. 如何确保软件包来源的安全性？
