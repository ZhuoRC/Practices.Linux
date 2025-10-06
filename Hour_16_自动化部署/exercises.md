# 第16小时：自动化部署 - 练习题

## 基础练习

### 练习1：Ansible安装和配置
```bash
# 1. 安装Ansible
sudo apt-add-repository ppa:ansible/ansible -y
sudo apt update
sudo apt install ansible -y

# 2. 验证安装
ansible --version

# 3. 创建本地inventory文件
mkdir -p ~/ansible-lab
cat > ~/ansible-lab/inventory.ini << 'EOF'
[local]
localhost ansible_connection=local

[webservers]
localhost ansible_connection=local
EOF

# 4. 测试连接
ansible all -i ~/ansible-lab/inventory.ini -m ping

# 5. 收集系统信息
ansible localhost -m setup -i ~/ansible-lab/inventory.ini | grep ansible_distribution
```

### 练习2：使用核心模块
```bash
# 1. 使用apt模块安装软件
ansible localhost -m apt -a "name=tree state=present update_cache=yes" --become

# 2. 创建测试目录
ansible localhost -m file -a "path=/tmp/ansible-test state=directory mode=0755"

# 3. 复制文件
echo "Hello Ansible" > /tmp/test.txt
ansible localhost -m copy -a "src=/tmp/test.txt dest=/tmp/ansible-test/hello.txt mode=0644"

# 4. 验证文件内容
ansible localhost -m shell -a "cat /tmp/ansible-test/hello.txt"

# 5. 清理
ansible localhost -m file -a "path=/tmp/ansible-test state=absent"
```

### 练习3：编写第一个Playbook
```bash
# 1. 创建Playbook目录
mkdir -p ~/ansible-lab/playbooks
cd ~/ansible-lab

# 2. 创建简单的Playbook
cat > playbooks/setup-tools.yml << 'EOF'
---
- name: Install Development Tools
  hosts: localhost
  become: yes

  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes
        cache_valid_time: 3600

    - name: Install basic tools
      apt:
        name:
          - vim
          - git
          - curl
          - wget
          - htop
        state: present

    - name: Create workspace directory
      file:
        path: /home/{{ ansible_user }}/workspace
        state: directory
        mode: '0755'
        owner: "{{ ansible_user }}"

    - name: Display completion message
      debug:
        msg: "Tools installed successfully!"
EOF

# 3. 语法检查
ansible-playbook playbooks/setup-tools.yml --syntax-check

# 4. 执行Playbook（dry-run）
ansible-playbook playbooks/setup-tools.yml --check

# 5. 实际执行
ansible-playbook playbooks/setup-tools.yml
```

### 练习4：使用变量和循环
```bash
# 创建用户管理Playbook
cat > ~/ansible-lab/playbooks/create-users.yml << 'EOF'
---
- name: Create Test Users
  hosts: localhost
  become: yes

  vars:
    users:
      - testuser1
      - testuser2
      - testuser3

  tasks:
    - name: Create user accounts
      user:
        name: "{{ item }}"
        shell: /bin/bash
        create_home: yes
        state: present
      loop: "{{ users }}"

    - name: Set up SSH directory for each user
      file:
        path: "/home/{{ item }}/.ssh"
        state: directory
        mode: '0700'
        owner: "{{ item }}"
        group: "{{ item }}"
      loop: "{{ users }}"

    - name: Display created users
      debug:
        msg: "Created user: {{ item }}"
      loop: "{{ users }}"
EOF

# 执行
ansible-playbook ~/ansible-lab/playbooks/create-users.yml

# 验证
grep -E "testuser[1-3]" /etc/passwd

# 清理
ansible localhost -m user -a "name=testuser1 state=absent remove=yes" --become
ansible localhost -m user -a "name=testuser2 state=absent remove=yes" --become
ansible localhost -m user -a "name=testuser3 state=absent remove=yes" --become
```

### 练习5：使用Handlers
```bash
# 创建Nginx配置Playbook
cat > ~/ansible-lab/playbooks/nginx-setup.yml << 'EOF'
---
- name: Setup Nginx Web Server
  hosts: localhost
  become: yes

  tasks:
    - name: Install Nginx
      apt:
        name: nginx
        state: present
        update_cache: yes

    - name: Create custom index page
      copy:
        content: |
          <!DOCTYPE html>
          <html>
          <head><title>Ansible Deployed</title></head>
          <body>
            <h1>This page was deployed by Ansible!</h1>
            <p>Timestamp: {{ ansible_date_time.iso8601 }}</p>
          </body>
          </html>
        dest: /var/www/html/index.html
        mode: '0644'
      notify: Restart Nginx

    - name: Ensure Nginx is started
      service:
        name: nginx
        state: started
        enabled: yes

  handlers:
    - name: Restart Nginx
      service:
        name: nginx
        state: restarted
EOF

# 执行
ansible-playbook ~/ansible-lab/playbooks/nginx-setup.yml

# 测试
curl http://localhost
```

## 进阶练习

### 练习6：使用Templates
```bash
# 1. 创建templates目录
mkdir -p ~/ansible-lab/templates

# 2. 创建Nginx虚拟主机模板
cat > ~/ansible-lab/templates/nginx-vhost.conf.j2 << 'EOF'
server {
    listen {{ http_port | default(80) }};
    server_name {{ server_name | default('localhost') }};

    root {{ document_root }};
    index index.html index.htm;

    location / {
        try_files $uri $uri/ =404;
    }

    access_log /var/log/nginx/{{ app_name }}_access.log;
    error_log /var/log/nginx/{{ app_name }}_error.log;
}
EOF

# 3. 创建部署Playbook
cat > ~/ansible-lab/playbooks/deploy-website.yml << 'EOF'
---
- name: Deploy Website with Template
  hosts: localhost
  become: yes

  vars:
    app_name: mywebsite
    http_port: 8080
    server_name: mysite.local
    document_root: /var/www/{{ app_name }}

  tasks:
    - name: Create document root
      file:
        path: "{{ document_root }}"
        state: directory
        mode: '0755'

    - name: Deploy website content
      copy:
        content: |
          <h1>Welcome to {{ app_name }}</h1>
          <p>Running on port {{ http_port }}</p>
        dest: "{{ document_root }}/index.html"
        mode: '0644'

    - name: Deploy Nginx configuration from template
      template:
        src: ../templates/nginx-vhost.conf.j2
        dest: /etc/nginx/sites-available/{{ app_name }}
      notify: Reload Nginx

    - name: Enable site
      file:
        src: /etc/nginx/sites-available/{{ app_name }}
        dest: /etc/nginx/sites-enabled/{{ app_name }}
        state: link
      notify: Reload Nginx

  handlers:
    - name: Reload Nginx
      service:
        name: nginx
        state: reloaded
EOF

# 4. 执行
ansible-playbook ~/ansible-lab/playbooks/deploy-website.yml

# 5. 测试
curl http://localhost:8080
```

### 练习7：条件执行和错误处理
```bash
cat > ~/ansible-lab/playbooks/system-check.yml << 'EOF'
---
- name: System Health Check
  hosts: localhost
  become: yes

  tasks:
    - name: Check disk space
      shell: df -h / | tail -1 | awk '{print $5}' | sed 's/%//'
      register: disk_usage
      changed_when: false

    - name: Display disk usage
      debug:
        msg: "Disk usage: {{ disk_usage.stdout }}%"

    - name: Warn if disk usage is high
      debug:
        msg: "WARNING: Disk usage is above 80%!"
      when: disk_usage.stdout | int > 80

    - name: Check if service exists
      stat:
        path: /lib/systemd/system/nginx.service
      register: nginx_service

    - name: Start Nginx only if it exists
      service:
        name: nginx
        state: started
      when: nginx_service.stat.exists

    - name: Install package with error handling
      apt:
        name: nonexistent-package
        state: present
      ignore_errors: yes
      register: install_result

    - name: Display error message
      debug:
        msg: "Package installation failed as expected"
      when: install_result is failed
EOF

# 执行
ansible-playbook ~/ansible-lab/playbooks/system-check.yml
```

## 实战项目

### 项目1：完整的LEMP栈部署
```bash
# 创建完整的LEMP部署项目
mkdir -p ~/ansible-lab/lemp-project/{playbooks,templates,files}
cd ~/ansible-lab/lemp-project

# 1. 创建主Playbook
cat > playbooks/deploy-lemp.yml << 'EOF'
---
- name: Deploy LEMP Stack
  hosts: localhost
  become: yes

  vars:
    mysql_root_password: "SecurePassword123!"
    php_version: "8.1"
    app_name: "lemp-app"
    web_root: "/var/www/{{ app_name }}"

  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes
        cache_valid_time: 3600

    - name: Install Nginx
      apt:
        name: nginx
        state: present

    - name: Install MySQL
      apt:
        name:
          - mysql-server
          - python3-pymysql
        state: present

    - name: Install PHP and extensions
      apt:
        name:
          - php-fpm
          - php-mysql
          - php-curl
          - php-gd
          - php-mbstring
          - php-xml
          - php-zip
        state: present

    - name: Create web root directory
      file:
        path: "{{ web_root }}"
        state: directory
        owner: www-data
        group: www-data
        mode: '0755'

    - name: Deploy PHP info page
      copy:
        content: |
          <?php
          phpinfo();
          ?>
        dest: "{{ web_root }}/info.php"
        owner: www-data
        group: www-data
        mode: '0644'

    - name: Deploy index page
      copy:
        content: |
          <?php
          echo "<h1>LEMP Stack Deployed by Ansible</h1>";
          echo "<p>PHP Version: " . phpversion() . "</p>";
          $conn = new mysqli("localhost", "root", "");
          if ($conn->connect_error) {
              echo "<p>MySQL: Not connected</p>";
          } else {
              echo "<p>MySQL: Connected successfully</p>";
          }
          ?>
        dest: "{{ web_root }}/index.php"
        owner: www-data
        group: www-data
        mode: '0644'

    - name: Configure Nginx site
      template:
        src: ../templates/nginx-php.conf.j2
        dest: /etc/nginx/sites-available/{{ app_name }}
      notify:
        - Reload Nginx

    - name: Enable site
      file:
        src: /etc/nginx/sites-available/{{ app_name }}
        dest: /etc/nginx/sites-enabled/{{ app_name }}
        state: link
      notify:
        - Reload Nginx

    - name: Remove default site
      file:
        path: /etc/nginx/sites-enabled/default
        state: absent
      notify:
        - Reload Nginx

    - name: Ensure services are running
      service:
        name: "{{ item }}"
        state: started
        enabled: yes
      loop:
        - nginx
        - mysql
        - php8.1-fpm

  handlers:
    - name: Reload Nginx
      service:
        name: nginx
        state: reloaded
EOF

# 2. 创建Nginx PHP模板
cat > templates/nginx-php.conf.j2 << 'EOF'
server {
    listen 80;
    server_name localhost;

    root {{ web_root }};
    index index.php index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
    }

    location ~ /\.ht {
        deny all;
    }
}
EOF

# 3. 执行部署
ansible-playbook playbooks/deploy-lemp.yml

# 4. 测试
curl http://localhost
curl http://localhost/info.php | grep "PHP Version"
```

### 项目2：多环境应用部署
```bash
# 创建多环境部署项目
mkdir -p ~/ansible-lab/multi-env/{inventories,playbooks,templates,group_vars}
cd ~/ansible-lab/multi-env

# 1. 创建开发环境inventory
cat > inventories/development.ini << 'EOF'
[webservers]
localhost ansible_connection=local

[webservers:vars]
env=development
debug_mode=true
EOF

# 2. 创建生产环境inventory
cat > inventories/production.ini << 'EOF'
[webservers]
localhost ansible_connection=local

[webservers:vars]
env=production
debug_mode=false
EOF

# 3. 创建部署Playbook
cat > playbooks/deploy-app.yml << 'EOF'
---
- name: Deploy Application
  hosts: webservers
  become: yes

  vars:
    app_name: "myapp"
    app_port: "{{ 3000 if env == 'development' else 8080 }}"
    app_dir: "/opt/{{ app_name }}/{{ env }}"

  tasks:
    - name: Display environment
      debug:
        msg: "Deploying to {{ env }} environment on port {{ app_port }}"

    - name: Create application directory
      file:
        path: "{{ app_dir }}"
        state: directory
        mode: '0755'

    - name: Deploy application configuration
      template:
        src: ../templates/app-config.json.j2
        dest: "{{ app_dir }}/config.json"
        mode: '0644'

    - name: Deploy environment-specific settings
      copy:
        content: |
          ENV={{ env }}
          DEBUG={{ debug_mode }}
          PORT={{ app_port }}
        dest: "{{ app_dir }}/.env"
        mode: '0644'

    - name: Display deployment info
      debug:
        msg:
          - "Application deployed to: {{ app_dir }}"
          - "Configuration: {{ env }}"
          - "Debug mode: {{ debug_mode }}"
EOF

# 4. 创建配置模板
cat > templates/app-config.json.j2 << 'EOF'
{
  "environment": "{{ env }}",
  "port": {{ app_port }},
  "debug": {{ debug_mode | lower }},
  "database": {
    "host": "localhost",
    "name": "{{ app_name }}_{{ env }}"
  }
}
EOF

# 5. 部署到开发环境
ansible-playbook playbooks/deploy-app.yml -i inventories/development.ini

# 6. 部署到生产环境
ansible-playbook playbooks/deploy-app.yml -i inventories/production.ini

# 7. 验证部署
cat /opt/myapp/development/config.json
cat /opt/myapp/production/config.json
```

## 挑战项目

### 完整自动化部署流程
```bash
# 创建端到端部署项目
cat > ~/ansible-lab/playbooks/full-deployment.yml << 'EOF'
---
- name: Complete Application Deployment
  hosts: localhost
  become: yes

  vars:
    app_name: webapp
    git_repo: https://github.com/example/app.git
    deploy_user: deploy
    deploy_path: /var/www/{{ app_name }}

  tasks:
    - name: Create deployment user
      user:
        name: "{{ deploy_user }}"
        shell: /bin/bash
        create_home: yes

    - name: Install dependencies
      apt:
        name:
          - git
          - nginx
          - nodejs
          - npm
        state: present
        update_cache: yes

    - name: Create deployment directory
      file:
        path: "{{ deploy_path }}"
        state: directory
        owner: "{{ deploy_user }}"
        mode: '0755'

    - name: Clone/Update application
      git:
        repo: "{{ git_repo }}"
        dest: "{{ deploy_path }}"
        version: main
      become_user: "{{ deploy_user }}"
      ignore_errors: yes

    - name: Install Node.js dependencies
      npm:
        path: "{{ deploy_path }}"
      become_user: "{{ deploy_user }}"
      when: false  # Skip if no package.json

    - name: Configure reverse proxy
      template:
        src: ../templates/nginx-proxy.conf.j2
        dest: /etc/nginx/sites-available/{{ app_name }}
      notify: Reload Nginx

    - name: Enable site
      file:
        src: /etc/nginx/sites-available/{{ app_name }}
        dest: /etc/nginx/sites-enabled/{{ app_name }}
        state: link
      notify: Reload Nginx

    - name: Final health check
      wait_for:
        port: 80
        timeout: 30

  handlers:
    - name: Reload Nginx
      service:
        name: nginx
        state: reloaded
EOF

# 执行完整部署
ansible-playbook ~/ansible-lab/playbooks/full-deployment.yml
```

## 练习总结

完成以上练习后，你应该能够：
1. 安装和配置Ansible环境
2. 使用Ansible核心模块管理系统
3. 编写和执行Playbook
4. 使用变量、循环和条件
5. 创建和使用Jinja2模板
6. 实现完整的应用部署流程
7. 管理多环境部署配置

## 清理命令
```bash
# 清理所有练习创建的资源
sudo apt remove nginx mysql-server php-fpm -y
sudo rm -rf /var/www/mywebsite /var/www/lemp-app /opt/myapp /opt/webapp
sudo rm -f /etc/nginx/sites-enabled/mywebsite /etc/nginx/sites-enabled/lemp-app
sudo userdel -r deploy 2>/dev/null
rm -rf ~/ansible-lab
```
