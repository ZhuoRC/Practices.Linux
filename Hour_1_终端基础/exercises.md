# 第1小时：终端基础 - 练习题

## 一、基础命令练习（25题）

### 1. 终端与Shell基础
1. 如何查看当前使用的Shell？
   ```bash
   echo $SHELL
   ```

2. 列出系统中所有可用的Shell
   ```bash
   cat /etc/shells
   ```

3. 显示当前用户名的命令是什么？
   ```bash
   whoami
   ```

4. 查看主机名的两种方法
   ```bash
   hostname
   # 或
   cat /etc/hostname
   ```

5. 显示系统内核版本
   ```bash
   uname -r
   # 或
   uname -a
   ```

### 2. 目录导航
6. 显示当前工作目录的完整路径
   ```bash
   pwd
   ```

7. 切换到用户家目录的三种方法
   ```bash
   cd
   cd ~
   cd $HOME
   ```

8. 如何返回到上一次所在的目录？
   ```bash
   cd -
   ```

9. 上两级目录的相对路径是什么？
   ```bash
   cd ../..
   ```

10. 创建嵌套目录`~/projects/web/frontend`（一条命令）
    ```bash
    mkdir -p ~/projects/web/frontend
    ```

### 3. 文件列表
11. 列出当前目录所有文件（包括隐藏文件），以长格式显示，文件大小用人类可读格式
    ```bash
    ls -lah
    ```

12. 按时间倒序列出文件（最新文件在最下面）
    ```bash
    ls -ltr
    ```

13. 只列出当前目录的子目录（不包括文件）
    ```bash
    ls -d */
    # 或
    ls -l | grep ^d
    ```

14. 递归列出目录树结构
    ```bash
    ls -R
    # 或
    tree  # 如果安装了tree命令
    ```

15. 列出所有.txt文件，显示inode号
    ```bash
    ls -i *.txt
    ```

### 4. 文件查看
16. 查看文件内容并显示行号
    ```bash
    cat -n filename.txt
    ```

17. 查看大文件的前20行
    ```bash
    head -n 20 filename.txt
    ```

18. 实时监控日志文件的新增内容
    ```bash
    tail -f /var/log/syslog
    ```

19. 查看文件的详细信息（大小、权限、时间戳等）
    ```bash
    stat filename.txt
    ```

20. 识别一个文件的类型（不通过扩展名）
    ```bash
    file filename
    ```

### 5. 系统信息
21. 显示当前日期和时间，格式为"YYYY-MM-DD HH:MM:SS"
    ```bash
    date '+%Y-%m-%d %H:%M:%S'
    ```

22. 查看系统运行时间和负载
    ```bash
    uptime
    ```

23. 显示2025年12月的日历
    ```bash
    cal 12 2025
    ```

24. 查看当前目录占用的磁盘空间
    ```bash
    du -sh .
    ```

25. 查看所有磁盘分区的使用情况（人类可读格式）
    ```bash
    df -h
    ```

## 二、快捷键挑战（10题）

### 6. 光标移动和编辑
26. 在命令行中，如何快速移动到行首？
    ```
    Ctrl + A
    ```

27. 快速移动到行尾的快捷键是什么？
    ```
    Ctrl + E
    ```

28. 删除光标到行尾的所有内容
    ```
    Ctrl + K
    ```

29. 删除光标到行首的所有内容
    ```
    Ctrl + U
    ```

30. 删除光标前面的一个单词
    ```
    Ctrl + W
    ```

31. 粘贴之前删除的内容
    ```
    Ctrl + Y
    ```

### 7. 命令控制
32. 中断当前正在运行的命令
    ```
    Ctrl + C
    ```

33. 暂停当前命令（放到后台）
    ```
    Ctrl + Z
    ```

34. 清空屏幕的快捷键
    ```
    Ctrl + L
    ```

35. 反向搜索历史命令的快捷键
    ```
    Ctrl + R
    ```

## 三、命令历史与补全（8题）

### 8. 历史命令
36. 查看最近执行的20条命令
    ```bash
    history 20
    ```

37. 执行历史记录中的第50条命令
    ```bash
    !50
    ```

38. 执行上一条命令
    ```bash
    !!
    ```

39. 执行最近以"git"开头的命令
    ```bash
    !git
    ```

40. 在历史记录中搜索包含"nginx"的命令
    ```bash
    history | grep nginx
    ```

41. 查看历史命令文件的位置和内容
    ```bash
    echo $HISTFILE
    cat ~/.bash_history
    ```

### 9. Tab补全
42. 使用Tab补全的两种模式是什么？
    ```
    单次Tab：自动补全唯一匹配
    双击Tab：显示所有可能的补全选项
    ```

43. 如何使用Tab补全快速输入长目录名？
    ```
    输入目录名的前几个字母，然后按Tab
    ```

## 四、通配符和模式匹配（10题）

### 10. 通配符应用
44. 列出所有以.conf结尾的文件
    ```bash
    ls *.conf
    ```

45. 列出file1.txt到file9.txt（使用通配符）
    ```bash
    ls file[0-9].txt
    ```

46. 列出所有不以.log结尾的文件
    ```bash
    ls !(*.log)  # 需要开启extglob
    # 或
    ls | grep -v '\.log$'
    ```

47. 使用大括号展开创建文件test1.txt, test2.txt, test3.txt
    ```bash
    touch test{1,2,3}.txt
    ```

48. 创建从file01.txt到file10.txt的文件
    ```bash
    touch file{01..10}.txt
    ```

49. 一次性创建目录结构：project/{src,bin,doc,test}
    ```bash
    mkdir -p project/{src,bin,doc,test}
    ```

50. 列出所有以A或a开头的文件
    ```bash
    ls [Aa]*
    ```

51. 匹配恰好5个字符的文件名
    ```bash
    ls ?????
    ```

52. 生成字母序列a到z
    ```bash
    echo {a..z}
    ```

53. 批量重命名：将所有.txt文件的扩展名改为.bak（提示命令）
    ```bash
    for file in *.txt; do mv "$file" "${file%.txt}.bak"; done
    ```

## 五、输入输出重定向（8题）

### 11. 重定向基础
54. 将ls命令的输出保存到文件list.txt
    ```bash
    ls > list.txt
    ```

55. 将当前日期追加到log.txt文件末尾
    ```bash
    date >> log.txt
    ```

56. 将错误信息重定向到error.log
    ```bash
    command 2> error.log
    ```

57. 同时重定向标准输出和错误输出到同一个文件
    ```bash
    command > output.log 2>&1
    # 或
    command &> output.log
    ```

58. 丢弃命令的所有输出（不显示也不保存）
    ```bash
    command > /dev/null 2>&1
    ```

59. 使用Here Document创建多行文件
    ```bash
    cat > file.txt << EOF
    第一行
    第二行
    第三行
    EOF
    ```

60. 将文件内容作为命令的输入
    ```bash
    command < input.txt
    ```

61. 统计文件中的行数（使用输入重定向）
    ```bash
    wc -l < file.txt
    ```

## 六、管道命令（10题）

### 12. 管道基础
62. 列出当前目录文件，并分页显示
    ```bash
    ls -l | less
    ```

63. 统计当前目录有多少个文件和目录
    ```bash
    ls | wc -l
    ```

64. 查找所有包含"error"的日志行
    ```bash
    cat /var/log/syslog | grep error
    ```

65. 列出所有文件，按大小排序
    ```bash
    ls -lh | sort -k5 -h
    ```

66. 统计当前有多少个用户登录
    ```bash
    who | wc -l
    ```

67. 显示最大的5个文件
    ```bash
    du -sh * | sort -h | tail -5
    ```

68. 查看当前目录下所有.txt文件的总行数
    ```bash
    cat *.txt | wc -l
    ```

69. 查找并统计包含"TODO"的代码行数
    ```bash
    grep -r "TODO" . | wc -l
    ```

70. 去除重复行并排序
    ```bash
    cat file.txt | sort | uniq
    ```

71. 显示进程列表中包含"python"的进程数量
    ```bash
    ps aux | grep python | wc -l
    ```

## 七、环境变量（8题）

### 13. 环境变量操作
72. 显示当前用户的家目录
    ```bash
    echo $HOME
    ```

73. 查看PATH环境变量
    ```bash
    echo $PATH
    ```

74. 显示所有环境变量
    ```bash
    env
    # 或
    printenv
    ```

75. 临时设置一个环境变量TEST=hello
    ```bash
    export TEST=hello
    ```

76. 使用环境变量创建目录（在家目录下创建workspace）
    ```bash
    mkdir $HOME/workspace
    ```

77. 显示当前工作目录（使用环境变量）
    ```bash
    echo $PWD
    ```

78. 查看系统语言设置
    ```bash
    echo $LANG
    ```

79. 查看历史命令记录的最大行数
    ```bash
    echo $HISTSIZE
    ```

## 八、帮助系统（6题）

### 14. 查找帮助
80. 查看ls命令的完整手册
    ```bash
    man ls
    ```

81. 快速查看cp命令的使用方法
    ```bash
    cp --help
    ```

82. 查看命令的简短描述
    ```bash
    whatis ls
    ```

83. 搜索与"network"相关的所有命令
    ```bash
    man -k network
    # 或
    apropos network
    ```

84. 查看命令是内置命令还是外部命令
    ```bash
    type cd
    type ls
    ```

85. 查找命令的可执行文件位置
    ```bash
    which python3
    ```

## 九、命令组合与技巧（8题）

### 15. 命令组合
86. 创建目录并立即进入该目录（一行命令）
    ```bash
    mkdir test && cd test
    ```

87. 尝试切换目录，如果失败则显示错误信息
    ```bash
    cd /nonexistent || echo "目录不存在"
    ```

88. 依次执行三个命令（无论成功失败）
    ```bash
    command1 ; command2 ; command3
    ```

89. 创建临时别名ll
    ```bash
    alias ll='ls -lah'
    ```

90. 查看当前定义的所有别名
    ```bash
    alias
    ```

91. 在后台运行一个长时间命令
    ```bash
    sleep 100 &
    ```

92. 查看后台任务列表
    ```bash
    jobs
    ```

93. 将后台任务调到前台
    ```bash
    fg %1
    ```

## 十、实战项目（3个）

### 项目1：创建项目目录结构
**任务**：为一个Web项目创建标准目录结构

**要求**：
1. 在家目录创建项目根目录`mywebapp`
2. 创建子目录：src, tests, docs, config, logs
3. 在src下创建：frontend, backend, database
4. 创建一个README.md文件，内容为项目名称和创建日期

**参考答案**：
```bash
# 1. 创建项目目录结构
mkdir -p ~/mywebapp/{src/{frontend,backend,database},tests,docs,config,logs}

# 2. 进入项目目录
cd ~/mywebapp

# 3. 创建README.md
cat > README.md << EOF
# My Web App
Created: $(date '+%Y-%m-%d')
EOF

# 4. 验证目录结构
tree .
# 或
ls -R
```

### 项目2：系统信息收集脚本
**任务**：收集系统信息并保存到文件

**要求**：
1. 创建文件system_info.txt
2. 记录以下信息：
   - 当前日期时间
   - 系统内核版本
   - 主机名
   - 当前用户
   - 家目录路径
   - 磁盘使用情况
   - 内存使用情况

**参考答案**：
```bash
cat > system_info.txt << EOF
=== 系统信息报告 ===
生成时间: $(date '+%Y-%m-%d %H:%M:%S')
内核版本: $(uname -r)
主机名: $(hostname)
当前用户: $(whoami)
家目录: $HOME
---
磁盘使用:
$(df -h)
---
内存使用:
$(free -h)
EOF

# 查看生成的文件
cat system_info.txt
```

### 项目3：日志文件分析
**任务**：分析日志文件并生成报告

**要求**：
1. 创建一个测试日志文件（包含不同级别的日志）
2. 统计ERROR日志的数量
3. 提取所有WARNING日志保存到单独文件
4. 显示最后10条日志

**参考答案**：
```bash
# 1. 创建测试日志文件
cat > app.log << EOF
2025-01-10 10:00:01 INFO Application started
2025-01-10 10:00:05 DEBUG Loading configuration
2025-01-10 10:01:12 WARNING Low memory
2025-01-10 10:02:34 ERROR Database connection failed
2025-01-10 10:02:35 ERROR Retry failed
2025-01-10 10:03:00 INFO Retry successful
2025-01-10 10:05:00 WARNING High CPU usage
2025-01-10 10:10:00 INFO Request processed
2025-01-10 10:15:00 ERROR File not found
2025-01-10 10:20:00 INFO Application stopped
EOF

# 2. 统计ERROR数量
echo "ERROR日志数量:"
grep ERROR app.log | wc -l

# 3. 提取WARNING日志
grep WARNING app.log > warnings.log
echo "WARNING日志已保存到warnings.log"

# 4. 显示最后10条日志
echo "最后10条日志:"
tail -10 app.log

# 5. 按级别统计
echo "各级别日志统计:"
cut -d' ' -f3 app.log | sort | uniq -c
```

## 十一、故障排查（5题）

### 16. 常见问题解决
94. **问题**：输入命令后提示"command not found"

    **可能原因和解决方案**：
    ```bash
    # 1. 检查命令是否存在
    which command_name

    # 2. 查看PATH
    echo $PATH

    # 3. 检查命令是否需要安装
    apt search command_name

    # 4. 如果是自定义脚本，使用完整路径或./
    ./myscript.sh
    ```

95. **问题**：终端突然卡住，无法输入

    **解决方案**：
    ```bash
    # 原因：可能按了Ctrl+S（冻结终端输出）
    # 解决：按Ctrl+Q恢复

    # 如果是命令在运行
    # 按Ctrl+C终止
    ```

96. **问题**：Tab补全不工作

    **检查方法**：
    ```bash
    # 1. 检查是否安装bash-completion
    dpkg -l | grep bash-completion

    # 2. 检查配置文件
    cat ~/.bashrc | grep bash_completion

    # 3. 重新加载配置
    source ~/.bashrc
    ```

97. **问题**：执行脚本提示"Permission denied"

    **解决方案**：
    ```bash
    # 1. 检查文件权限
    ls -l script.sh

    # 2. 添加执行权限
    chmod +x script.sh

    # 3. 执行
    ./script.sh
    ```

98. **问题**：历史命令无法保存

    **检查和解决**：
    ```bash
    # 1. 检查历史文件权限
    ls -la ~/.bash_history

    # 2. 检查HISTSIZE设置
    echo $HISTSIZE
    echo $HISTFILESIZE

    # 3. 手动保存历史
    history -a

    # 4. 检查磁盘空间
    df -h ~
    ```

## 十二、一行命令挑战（5题）

### 17. 高级命令组合
99. 找出当前目录最大的3个文件（显示文件名和大小）
    ```bash
    du -ah . | sort -rh | head -3
    ```

100. 统计当前目录下所有.py文件的总行数
     ```bash
     find . -name "*.py" -exec wc -l {} + | tail -1
     # 或
     cat *.py | wc -l  # 只统计当前目录
     ```

101. 创建一个备份目录，命名为backup_当前日期
     ```bash
     mkdir backup_$(date +%Y%m%d)
     ```

102. 查找并删除所有空文件（先用echo查看，确认后再删除）
     ```bash
     # 查看
     find . -type f -empty

     # 删除
     find . -type f -empty -delete
     ```

103. 显示系统中占用内存最多的5个进程
     ```bash
     ps aux --sort=-%mem | head -6
     ```

## 十三、综合挑战（+5题）

### 18. 高级应用
104. 创建一个命令别名，用于快速查看最近修改的5个文件
     ```bash
     alias recent='ls -lt | head -6'
     ```

105. 在历史命令中查找所有包含"git commit"的命令
     ```bash
     history | grep "git commit"
     ```

106. 递归统计当前目录下所有文件类型的数量
     ```bash
     find . -type f | xargs file | cut -d: -f2 | sort | uniq -c
     ```

107. 监控某个目录的大小变化（每5秒更新一次）
     ```bash
     watch -n 5 'du -sh /path/to/directory'
     ```

108. 批量重命名：为当前目录所有图片文件名添加"photo_"前缀
     ```bash
     for file in *.jpg; do mv "$file" "photo_$file"; done
     ```

## 学习建议

### 初级学习者（第1-50题）
- 重点掌握基础命令和快捷键
- 每天练习10-15道题
- 建议使用Tab补全减少输入

### 中级学习者（第51-85题）
- 重点掌握通配符、管道和重定向
- 尝试一行命令解决问题
- 学会使用man手册自学

### 高级学习者（第86-108题+实战项目）
- 完成所有实战项目
- 自己设计练习场景
- 探索命令的高级用法

## 扩展练习

1. **自定义提示符**：修改PS1环境变量
2. **配置别名**：编辑~/.bashrc添加常用别名
3. **快捷键速记卡**：制作快捷键备忘清单
4. **命令链挑战**：尝试用一行命令完成复杂任务

---

**完成本练习后**：
- 应该能熟练使用20+个基础命令
- 掌握10+个常用快捷键
- 能够使用管道和重定向组合命令
- 可以开始Hour 2的学习
