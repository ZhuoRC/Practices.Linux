# 第5小时：权限管理

## 学习目标
- 理解Linux权限系统
- 掌握文件权限管理命令
- 能够配置用户和组权限

## 核心概念
1. **权限类型**
   - 读(r)：4
   - 写(w)：2
   - 执行(x)：1

2. **权限对象**
   - 用户(u)
   - 组(g)
   - 其他(o)
   - 所有(a)

## 详细学习内容

### 1. 查看权限
- **ls -l**：查看详细权限信息
  ```
  -rw-r--r-- 1 user group 1024 Oct 5 21:00 file.txt
  ```

### 2. 修改权限
- **chmod**：修改文件权限
  ```bash
  chmod u+x script.sh     # 添加用户执行权限
  chmod 755 script.sh      # 数字形式设置权限
  ```

- **chown**：修改文件所有者
  ```bash
  chown user:group file   # 修改所有者和组
  ```

### 3. 特殊权限
- **SUID**：以文件所有者身份执行
  ```bash
  chmod u+s /usr/bin/passwd
  ```

- **SGID**：以文件所属组身份执行
  ```bash
  chmod g+s /shared/dir
  ```

- **Sticky Bit**：目录保护
  ```bash
  chmod +t /tmp
  ```

## 安全实践
1. 最小权限原则
2. 敏感文件权限设置：
   ```bash
   chmod 600 .ssh/id_rsa   # 私钥保护
   chmod 700 ~/Documents   # 个人文档保护
   ```

## 练习建议
1. 创建测试文件并练习权限修改
2. 设置不同用户权限场景
3. 理解特殊权限的实际应用
