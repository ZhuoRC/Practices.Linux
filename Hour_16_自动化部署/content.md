# 第16小时：自动化部署 - Ansible基础

## 学习目标
- 掌握Ansible安装和基础配置
- 理解Inventory清单管理
- 学会使用核心模块
- 能够编写基本Playbook
- 实现简单的自动化部署

## 1. Ansible简介

Ansible是一款无代理的自动化工具，使用SSH连接远程主机，通过YAML编写配置。

### 核心优势
- 无需在目标主机安装代理
- 使用声明式语言，易于理解
- 幂等性操作，可重复执行
- 丰富的模块库

## 2. 安装Ansible

### 在Linux Mint上安装
```bash
# 添加官方PPA
sudo apt-add-repository ppa:ansible/ansible -y

# 更新并安装
sudo apt update
sudo apt install ansible -y

# 验证安装
ansible --version
```

### 验证SSH连接
```bash
# 生成SSH密钥（如果没有）
ssh-keygen -t rsa -b 4096

# 复制公钥到目标主机
ssh-copy-id user@remote-host

# 测试连接
ssh user@remote-host "echo 'Connection successful'"
```

## 3. Inventory清单管理

### 基本清单文件 (/etc/ansible/hosts)
```ini
# 单个主机
web1.example.com

# 主机组
[webservers]
web1.example.com
web2.example.com
192.168.1.10

[databases]
db1.example.com
db2.example.com

# 变量定义
[webservers:vars]
ansible_user=ubuntu
ansible_port=22
http_port=80
```

### 项目级Inventory (inventory.ini)
```ini
[local]
localhost ansible_connection=local

[production]
prod-web ansible_host=192.168.1.20 ansible_user=deploy
prod-db ansible_host=192.168.1.21 ansible_user=deploy

[staging]
stage-web ansible_host=192.168.1.30

# 组变量
[production:vars]
env=production
domain=example.com
```

### 测试Inventory
```bash
# 列出所有主机
ansible all --list-hosts -i inventory.ini

# Ping测试
ansible all -m ping -i inventory.ini

# 指定组测试
ansible webservers -m ping
```

## 4. 核心模块详解

### 4.1 apt模块 - 软件包管理
```bash
# 安装单个软件包
ansible webservers -m apt -a "name=nginx state=present" --become

# 安装多个软件包
ansible all -m apt -a "name=vim,git,curl state=present update_cache=yes" --become

# 升级所有软件包
ansible all -m apt -a "upgrade=dist" --become

# 卸载软件包
ansible all -m apt -a "name=apache2 state=absent purge=yes" --become
```

### 4.2 service模块 - 服务管理
```bash
# 启动服务
ansible webservers -m service -a "name=nginx state=started" --become

# 重启服务
ansible webservers -m service -a "name=nginx state=restarted" --become

# 停止并禁用服务
ansible webservers -m service -a "name=apache2 state=stopped enabled=no" --become

# 重新加载配置
ansible webservers -m service -a "name=nginx state=reloaded" --become
```

### 4.3 copy模块 - 文件复制
```bash
# 复制文件到远程主机
ansible webservers -m copy -a "src=/local/file.txt dest=/remote/path/file.txt mode=0644"

# 复制并设置所有者
ansible webservers -m copy -a "src=index.html dest=/var/www/html/ owner=www-data group=www-data" --become

# 复制目录
ansible webservers -m copy -a "src=/local/dir/ dest=/remote/dir/ mode=0755" --become

# 备份原文件
ansible webservers -m copy -a "src=config.conf dest=/etc/app/config.conf backup=yes" --become
```

### 4.4 file模块 - 文件操作
```bash
# 创建目录
ansible webservers -m file -a "path=/var/www/app state=directory mode=0755" --become

# 创建符号链接
ansible webservers -m file -a "src=/var/www/app/current dest=/var/www/live state=link" --become

# 删除文件/目录
ansible webservers -m file -a "path=/tmp/old state=absent" --become

# 修改权限
ansible webservers -m file -a "path=/var/log/app.log mode=0644 owner=www-data" --become
```

### 4.5 template模块 - 模板文件
创建模板文件 nginx.conf.j2:
```jinja2
server {
    listen {{ http_port }};
    server_name {{ domain }};

    root /var/www/{{ app_name }}/html;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

使用模板：
```bash
ansible webservers -m template -a "src=nginx.conf.j2 dest=/etc/nginx/sites-available/default" --become \
  -e "http_port=80 domain=example.com app_name=myapp"
```

## 5. Playbook编写

### 5.1 基础Playbook结构
创建 webserver-setup.yml:
```yaml
---
- name: Setup Web Server
  hosts: webservers
  become: yes

  vars:
    http_port: 80
    app_name: myapp

  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes
        cache_valid_time: 3600

    - name: Install Nginx
      apt:
        name: nginx
        state: present

    - name: Start Nginx service
      service:
        name: nginx
        state: started
        enabled: yes

    - name: Copy index.html
      copy:
        src: files/index.html
        dest: /var/www/html/index.html
        owner: www-data
        group: www-data
        mode: '0644'
```

运行Playbook：
```bash
# 语法检查
ansible-playbook webserver-setup.yml --syntax-check

# 模拟运行（不实际执行）
ansible-playbook webserver-setup.yml --check

# 执行Playbook
ansible-playbook webserver-setup.yml -i inventory.ini

# 限定特定主机
ansible-playbook webserver-setup.yml --limit web1.example.com
```

### 5.2 多任务Playbook
创建 lamp-stack.yml:
```yaml
---
- name: Install LAMP Stack
  hosts: webservers
  become: yes

  tasks:
    - name: Install Apache, MySQL, PHP
      apt:
        name:
          - apache2
          - mysql-server
          - php
          - php-mysql
          - libapache2-mod-php
        state: present
        update_cache: yes

    - name: Start Apache
      service:
        name: apache2
        state: started
        enabled: yes

    - name: Start MySQL
      service:
        name: mysql
        state: started
        enabled: yes

    - name: Create PHP info page
      copy:
        content: "<?php phpinfo(); ?>"
        dest: /var/www/html/info.php
        owner: www-data
        group: www-data
        mode: '0644'

    - name: Enable Apache modules
      apache2_module:
        name: "{{ item }}"
        state: present
      loop:
        - rewrite
        - ssl
      notify: Restart Apache

  handlers:
    - name: Restart Apache
      service:
        name: apache2
        state: restarted
```

### 5.3 使用变量和循环
创建 users-setup.yml:
```yaml
---
- name: Create Multiple Users
  hosts: all
  become: yes

  vars:
    users:
      - name: alice
        uid: 2001
      - name: bob
        uid: 2002
      - name: charlie
        uid: 2003

  tasks:
    - name: Create users
      user:
        name: "{{ item.name }}"
        uid: "{{ item.uid }}"
        shell: /bin/bash
        state: present
      loop: "{{ users }}"

    - name: Install packages for each user
      apt:
        name:
          - vim
          - tmux
          - git
        state: present
```

## 6. 简单部署案例

### 案例1：部署静态网站
创建 deploy-static-site.yml:
```yaml
---
- name: Deploy Static Website
  hosts: webservers
  become: yes

  vars:
    app_name: mysite
    web_root: /var/www/{{ app_name }}

  tasks:
    - name: Install Nginx
      apt:
        name: nginx
        state: present
        update_cache: yes

    - name: Create web directory
      file:
        path: "{{ web_root }}"
        state: directory
        owner: www-data
        group: www-data
        mode: '0755'

    - name: Copy website files
      copy:
        src: website/
        dest: "{{ web_root }}/"
        owner: www-data
        group: www-data

    - name: Configure Nginx
      template:
        src: templates/nginx-site.conf.j2
        dest: /etc/nginx/sites-available/{{ app_name }}
      notify: Reload Nginx

    - name: Enable site
      file:
        src: /etc/nginx/sites-available/{{ app_name }}
        dest: /etc/nginx/sites-enabled/{{ app_name }}
        state: link
      notify: Reload Nginx

    - name: Ensure Nginx is running
      service:
        name: nginx
        state: started
        enabled: yes

  handlers:
    - name: Reload Nginx
      service:
        name: nginx
        state: reloaded
```

### 案例2：Node.js应用部署
创建 deploy-nodejs-app.yml:
```yaml
---
- name: Deploy Node.js Application
  hosts: appservers
  become: yes

  vars:
    app_name: myapp
    app_port: 3000
    app_dir: /opt/{{ app_name }}
    node_version: "18.x"

  tasks:
    - name: Install Node.js repository
      shell: curl -fsSL https://deb.nodesource.com/setup_{{ node_version }} | bash -
      args:
        creates: /etc/apt/sources.list.d/nodesource.list

    - name: Install Node.js and npm
      apt:
        name:
          - nodejs
          - git
        state: present
        update_cache: yes

    - name: Create app directory
      file:
        path: "{{ app_dir }}"
        state: directory
        owner: www-data
        group: www-data

    - name: Copy application files
      copy:
        src: app/
        dest: "{{ app_dir }}/"
        owner: www-data
        group: www-data

    - name: Install npm dependencies
      npm:
        path: "{{ app_dir }}"
        state: present
      become_user: www-data

    - name: Create systemd service
      template:
        src: templates/nodejs-app.service.j2
        dest: /etc/systemd/system/{{ app_name }}.service
      notify:
        - Reload systemd
        - Restart app

    - name: Enable and start application
      service:
        name: "{{ app_name }}"
        state: started
        enabled: yes

  handlers:
    - name: Reload systemd
      systemd:
        daemon_reload: yes

    - name: Restart app
      service:
        name: "{{ app_name }}"
        state: restarted
```

## 7. 最佳实践

### 目录结构
```
project/
├── ansible.cfg          # Ansible配置
├── inventory.ini        # 主机清单
├── playbooks/          # Playbook文件
│   ├── webserver.yml
│   └── database.yml
├── templates/          # Jinja2模板
│   └── nginx.conf.j2
├── files/             # 静态文件
│   └── index.html
└── group_vars/        # 组变量
    └── webservers.yml
```

### ansible.cfg配置
```ini
[defaults]
inventory = inventory.ini
remote_user = deploy
host_key_checking = False
retry_files_enabled = False
gathering = smart

[privilege_escalation]
become = True
become_method = sudo
become_user = root
```

### 常用命令速查
```bash
# Ad-hoc命令
ansible all -m ping
ansible webservers -m shell -a "uptime"
ansible all -m setup  # 收集主机信息

# Playbook执行
ansible-playbook site.yml --check  # 检查模式
ansible-playbook site.yml --diff   # 显示差异
ansible-playbook site.yml -vvv     # 详细输出

# 限定执行
ansible-playbook site.yml --limit webservers
ansible-playbook site.yml --tags setup
ansible-playbook site.yml --skip-tags database
```

## 实践建议
1. 从简单的ad-hoc命令开始练习
2. 逐步编写小型Playbook，验证每个任务
3. 使用--check模式测试Playbook
4. 善用Ansible Galaxy获取现成角色
5. 保持Playbook幂等性，确保可重复执行

## 参考资源
- [Ansible官方文档](https://docs.ansible.com/)
- [Ansible模块索引](https://docs.ansible.com/ansible/latest/collections/index_module.html)
- [Ansible Galaxy](https://galaxy.ansible.com/)
