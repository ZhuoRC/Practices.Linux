# 第11小时：日志管理

## 学习目标
- 理解Linux日志系统架构
- 掌握常用日志分析工具
- 能够配置日志轮转和集中管理

## 核心概念
1. **日志类型**
   - 系统日志（syslog）
   - 应用日志
   - 内核日志（kernlog）
   - 安全日志（auth.log）

2. **日志级别**
   - emerg(0) > alert(1) > crit(2) > err(3) > warning(4) > notice(5) > info(6) > debug(7)

## 详细学习内容

### 1. 日志位置与结构
- **/var/log**：主要日志目录
  ```bash
  /var/log/syslog      # 系统通用日志
  /var/log/auth.log    # 认证日志
  /var/log/kern.log    # 内核日志
  ```

- **journalctl**：systemd日志查看
  ```bash
  journalctl -u nginx  # 查看Nginx日志
  ```

### 2. 日志分析工具
- **grep**：基础过滤
  ```bash
  grep "error" /var/log/syslog
  ```

- **awk**：高级分析
  ```bash
  awk '/Failed password/ {print $9}' /var/log/auth.log | sort | uniq -c
  ```

- **logwatch**：日志摘要报告
  ```bash
  logwatch --detail high
  ```

### 3. 日志轮转配置
- **logrotate**：日志轮转管理
  ```bash
  /etc/logrotate.d/nginx  # Nginx日志轮转配置
  ```

- 自定义轮转配置：
  ```nginx
  /var/log/myapp/*.log {
    daily
    rotate 7
    compress
    missingok
    notifempty
  }
  ```

### 4. 集中日志管理
- **rsyslog**：远程日志传输
  ```bash
  *.* @192.168.1.100:514  # 发送所有日志到远程服务器
  ```

- **ELK Stack**：企业级日志方案
  - Elasticsearch: 日志存储
  - Logstash: 日志处理
  - Kibana: 日志可视化

## 安全实践
1. 日志文件权限设置
   ```bash
   chmod 640 /var/log/auth.log
   ```

2. 敏感信息过滤
   ```bash
   sed -i 's/\(password=\).*/\1[REDACTED]/g' /var/log/app.log
   ```

## 练习建议
1. 分析SSH登录失败记录
2. 配置自定义日志轮转
3. 搭建简易日志服务器
