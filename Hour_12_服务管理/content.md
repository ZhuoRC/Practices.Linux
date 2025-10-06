# 第12小时：服务管理

## 学习目标
- 理解Linux服务管理机制
- 掌握systemd服务管理
- 能够创建和管理自定义服务

## 核心概念
1. **服务类型**
   - 系统服务（systemd）
   - 用户服务（user units）
   - 临时服务（transient）

2. **服务生命周期**
   - 启动（start）
   - 停止（stop）
   - 重启（restart）
   - 重载（reload）
   - 启用（enable）
   - 禁用（disable）

## 详细学习内容

### 1. systemd基础
- **systemctl**：服务管理命令
  ```bash
  systemctl start nginx    # 启动服务
  systemctl stop nginx     # 停止服务
  systemctl restart nginx   # 重启服务
  systemctl status nginx   # 查看状态
  ```

- **服务状态检查**：
  ```bash
  systemctl is-active nginx  # 检查是否运行
  systemctl is-enabled nginx # 检查是否启用
  ```

### 2. 服务配置文件
- **服务文件结构**：
  ```ini
  [Unit]
  Description=My Custom Service
  After=network.target

  [Service]
  ExecStart=/usr/bin/my-service
  Restart=on-failure
  User=service-user

  [Install]
  WantedBy=multi-user.target
  ```

- **文件位置**：
  - 系统服务：/etc/systemd/system/
  - 用户服务：~/.config/systemd/user/

### 3. 高级服务管理
- **依赖管理**：
  ```bash
  systemctl list-dependencies nginx  # 查看依赖关系
  ```

- **资源限制**：
  ```ini
  [Service]
  MemoryLimit=500M
  CPUQuota=80%
  ```

### 4. 故障排查
1. 查看服务日志：
   ```bash
   journalctl -u nginx -b --since "10 min ago"
   ```

2. 测试服务配置：
   ```bash
   systemd-analyze verify /etc/systemd/system/my-service.service
   ```

## 安全实践
1. 使用专用用户运行服务
2. 限制服务权限：
   ```ini
   [Service]
   CapabilityBoundingSet=CAP_NET_BIND_SERVICE
   NoNewPrivileges=yes
   ```
3. 定期审计服务列表：
   ```bash
   systemctl list-unit-files --type=service
   ```

## 练习建议
1. 创建自定义服务
2. 配置服务资源限制
3. 实践服务故障恢复
