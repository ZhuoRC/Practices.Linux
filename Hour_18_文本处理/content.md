# 第18小时：文本处理 - awk与sed高级用法

## 学习目标
- 掌握awk文本处理基础和高级技巧
- 熟练使用sed进行文本替换和编辑
- 能够处理日志文件和结构化数据

## 1. awk基础

### 1.1 awk工作原理
```bash
# 基本语法
awk 'pattern { action }' file

# 打印整行
awk '{ print }' file.txt

# 打印特定列
awk '{ print $1, $3 }' file.txt

# 使用分隔符
awk -F: '{ print $1, $7 }' /etc/passwd  # 打印用户名和shell
```

### 1.2 awk内置变量
```bash
# $0: 整行内容
# $1, $2...: 第1列、第2列...
# NF: 字段数量（Number of Fields）
# NR: 行号（Number of Records）
# FS: 字段分隔符（默认空格）
# OFS: 输出字段分隔符

# 示例：打印行号和内容
awk '{ print NR, $0 }' file.txt

# 打印最后一列
awk '{ print $NF }' file.txt

# 打印列数
awk '{ print NF }' file.txt
```

### 1.3 模式匹配
```bash
# 匹配包含关键字的行
awk '/error/ { print }' syslog.log

# 匹配特定列
awk '$3 > 100 { print $1, $3 }' data.txt

# 正则表达式
awk '/^[0-9]+/ { print }' file.txt  # 以数字开头的行
```

## 2. awk高级用法

### 2.1 条件判断
```bash
# if-else
awk '{ if ($3 > 100) print $1, "high"; else print $1, "low" }' data.txt

# 多条件
awk '{ if ($3 > 100 && $4 < 50) print $0 }' data.txt
```

### 2.2 BEGIN和END
```bash
# BEGIN: 处理前执行
# END: 处理后执行
awk 'BEGIN { print "姓名\t分数" } { print $1, $2 } END { print "总行数:", NR }' scores.txt

# 计算总和
awk 'BEGIN { sum=0 } { sum+=$2 } END { print "总分:", sum }' scores.txt
```

### 2.3 数组和循环
```bash
# 统计词频
awk '{ for(i=1; i<=NF; i++) words[$i]++ } END { for(w in words) print w, words[w] }' file.txt

# 去重
awk '!seen[$0]++' file.txt
```

## 3. sed文本编辑

### 3.1 基本替换
```bash
# 替换（只替换第一个）
sed 's/old/new/' file.txt

# 全局替换
sed 's/old/new/g' file.txt

# 替换特定行
sed '3s/old/new/' file.txt  # 第3行
sed '2,5s/old/new/g' file.txt  # 第2-5行
```

### 3.2 删除操作
```bash
# 删除空行
sed '/^$/d' file.txt

# 删除注释行
sed '/^#/d' file.txt

# 删除特定行
sed '3d' file.txt  # 删除第3行
sed '2,5d' file.txt  # 删除第2-5行
```

### 3.3 插入和追加
```bash
# 在第2行前插入
sed '2i\新行内容' file.txt

# 在第2行后追加
sed '2a\新行内容' file.txt

# 在匹配行前插入
sed '/pattern/i\新行内容' file.txt
```

### 3.4 直接修改文件
```bash
# -i 参数直接修改文件
sed -i 's/old/new/g' file.txt

# -i.bak 备份后修改
sed -i.bak 's/old/new/g' file.txt
```

## 4. 实用案例

### 4.1 日志分析
```bash
# 统计各IP访问次数（Apache日志）
awk '{ print $1 }' access.log | sort | uniq -c | sort -rn

# 提取时间段日志
awk '$4 >= "[10/Jan/2025" && $4 <= "[11/Jan/2025"' access.log

# 统计状态码分布
awk '{ print $9 }' access.log | sort | uniq -c

# 统计错误请求（4xx/5xx）
awk '$9 ~ /^[45]/ { print $7, $9 }' access.log
```

### 4.2 CSV/TSV处理
```bash
# 提取CSV特定列
awk -F, '{ print $1, $3 }' data.csv

# 计算平均值
awk -F, '{ sum+=$3; count++ } END { print sum/count }' data.csv

# 过滤条件行
awk -F, '$3 > 100 { print }' data.csv
```

### 4.3 配置文件处理
```bash
# 修改配置值
sed -i 's/^MaxClients.*/MaxClients 256/' httpd.conf

# 取消注释
sed -i 's/^#\(.*Port 22\)/\1/' sshd_config

# 批量修改
sed -i 's/192.168.1/192.168.2/g' *.conf
```

### 4.4 文本格式化
```bash
# 删除行首空格
sed 's/^[ \t]*//' file.txt

# 删除行尾空格
sed 's/[ \t]*$//' file.txt

# 合并连续空行
sed '/^$/N;/^\n$/d' file.txt

# 添加行号
awk '{ printf "%3d: %s\n", NR, $0 }' file.txt
```

## 5. 组合使用技巧

### 5.1 管道组合
```bash
# 统计进程数量
ps aux | awk 'NR>1 { print $1 }' | sort | uniq -c

# 查找占用CPU最高的进程
ps aux | awk 'NR>1 { print $3, $11 }' | sort -rn | head -5

# 磁盘使用分析
df -h | awk '$5+0 > 80 { print $6, $5 }'
```

### 5.2 多步处理
```bash
# 清理日志文件
cat app.log | \
  sed '/DEBUG/d' | \           # 删除DEBUG行
  awk '/ERROR/ { print }' | \   # 只保留ERROR
  sed 's/^.*\[/[/' | \          # 格式化时间戳
  sort -u                       # 去重

# 生成报告
cat sales.csv | \
  awk -F, 'NR>1 { sum+=$3; count++ } END {
    printf "总销售额: %.2f\n平均值: %.2f\n", sum, sum/count
  }'
```

## 6. 性能优化

```bash
# 大文件处理：只处理需要的行
awk 'NR<=1000 { print }' large.log  # 前1000行
awk 'NR%100==0 { print }' large.log  # 每100行采样

# 使用缓冲区
awk '{ print }' large.txt > output.txt  # 比循环read快

# 并行处理（split + xargs）
split -n 4 large.log chunk_
ls chunk_* | xargs -P 4 -I {} awk '{ print }' {} > {}.out
```

## 7. 常用命令速查

| 功能 | awk | sed |
|------|-----|-----|
| 打印特定列 | `awk '{print $1}'` | - |
| 替换文本 | `awk '{gsub(/old/,"new"); print}'` | `sed 's/old/new/g'` |
| 删除空行 | `awk 'NF'` | `sed '/^$/d'` |
| 行号输出 | `awk '{print NR,$0}'` | `sed '=' file \| paste - -` |
| 条件过滤 | `awk '$3>100'` | `sed -n '/pattern/p'` |

## 实践建议

1. **从简单到复杂**：先掌握基本用法，逐步尝试高级功能
2. **测试先行**：处理重要文件前先用`head`测试
3. **备份数据**：使用`-i.bak`或`cp`备份原文件
4. **查阅手册**：`man awk`、`man sed`了解详细选项
5. **结合其他工具**：grep、sort、uniq等组合使用

## 下一步

完成本节学习后，继续：
- 练习exercises.md中的题目
- 尝试分析真实日志文件
- 学习Hour 17 Shell脚本进阶，结合脚本使用
