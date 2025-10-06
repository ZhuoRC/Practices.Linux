# 第8小时：网络基础

## 学习目标
- 理解Linux网络配置
- 掌握常用网络诊断命令
- 能够配置基本网络服务

## 核心概念
1. **网络模型**
   - OSI七层模型
   - TCP/IP四层模型
   - 数据包传输过程

2. **网络配置**
   - IP地址
   - 子网掩码
   - 网关
   - DNS

## 详细学习内容

### 1. 网络配置命令
- **ip**：现代网络配置工具
  ```bash
  ip addr show      # 查看IP地址
  ip route          # 查看路由表
  ```

- **ifconfig**：传统网络配置（已弃用）
  ```bash
  ifconfig          # 查看网络接口
  ```

- **ping**：测试网络连通性
  ```bash
  ping google.com   # 测试到Google的连接
  ```

### 2. 网络诊断工具
- **traceroute**：追踪数据包路径
  ```bash
  traceroute google.com
  ```

- **netstat**：查看网络状态
  ```bash
  netstat -tuln     # 查看监听端口
  ```

- **ss**：现代socket统计工具
  ```bash
  ss -tunlp         # 查看TCP/UDP监听端口
  ```

### 3. 网络服务配置
- **ssh**：安全远程连接
  ```bash
  ssh user@host     # 连接远程主机
  ```

- **scp**：安全文件传输
  ```bash
  scp file.txt user@host:/path  # 上传文件
  scp user@host:/path/file.txt . # 下载文件
  ```

### 4. 防火墙基础
- **ufw**：简单防火墙配置
  ```bash
  sudo ufw allow 22/tcp  # 允许SSH
  sudo ufw enable        # 启用防火墙
  ```

## 安全实践
1. 禁用不必要的网络服务
2. 定期更新系统安全补丁
3. 使用SSH密钥认证替代密码

## 练习建议
1. 练习配置静态IP地址
2. 使用各种网络诊断工具
3. 设置SSH免密登录
