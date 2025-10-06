# 第10小时：系统监控与性能

## 学习目标
- 掌握系统资源监控工具
- 理解性能分析指标
- 能够诊断系统性能瓶颈

## 核心概念
1. **监控指标**
   - CPU使用率
   - 内存占用
   - 磁盘I/O
   - 网络吞吐量

2. **性能分析层级**
   - 系统级监控
   - 进程级分析
   - 代码级优化

## 详细学习内容

### 1. 系统资源监控
- **top/htop**：实时系统监控
  ```bash
  top -d 1           # 1秒刷新间隔
  htop --sort-key=PERCENT_CPU  # 按CPU排序
  ```

- **vmstat**：虚拟内存统计
  ```bash
  vmstat 1 10        # 每秒采样，共10次
  ```

- **iostat**：磁盘I/O监控
  ```bash
  iostat -dx 1        # 显示扩展磁盘统计
  ```

### 2. 高级监控工具
- **sar**：系统活动报告
  ```bash
  sar -u 1 5          # CPU使用率，每秒1次共5次
  sar -r 1 3          # 内存使用率
  ```

- **dstat**：多功能资源统计
  ```bash
  dstat -c --top-cpu  # CPU使用+占用最高的进程
  ```

### 3. 进程级分析
- **pidstat**：进程资源监控
  ```bash
  pidstat -d 1        # 磁盘I/O按进程
  pidstat -u 1        # CPU使用按进程
  ```

- **strace**：系统调用追踪
  ```bash
  strace -c -p PID    # 统计进程系统调用
  ```

### 4. 性能优化技巧
1. 识别CPU瓶颈：
   ```bash
   perf top            # 实时函数级CPU分析
   ```

2. 内存泄漏检测：
   ```bash
   valgrind --leak-check=yes ./program
   ```

## 安全实践
1. 监控异常进程活动
2. 设置资源使用限制
3. 定期分析系统日志：
   ```bash
   journalctl -f      # 实时查看系统日志
   ```

## 练习建议
1. 模拟高负载场景进行监控
2. 分析真实性能问题
3. 编写自动化监控脚本
