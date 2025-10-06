const fs = require('fs');
const path = require('path');

// Get root directory (parent of learning_status)
const rootDir = path.join(__dirname, '..');

// Read 24h_learning_plan.md to get course titles and descriptions
function parseLearningPlan() {
    const planPath = path.join(rootDir, '24h_learning_plan.md');
    const content = fs.readFileSync(planPath, 'utf-8');
    const lines = content.split('\n');

    const courses = [];
    lines.forEach(line => {
        // Match lines like: - [第1小时：终端基础](Hour_1_终端基础/content.md) - 终端基础操作
        const match = line.match(/- \[第(\d+)小时：(.+?)\]\((.+?)\/content\.md\) - (.+)/);
        if (match) {
            const [, hourNum, title, folder, description] = match;
            courses.push({
                id: parseInt(hourNum),
                title: title,
                folder: folder,
                description: description
            });
        }
    });

    return courses;
}

// Scan Hour directories and read content.md for objectives and topics
async function generateCourses() {
    const planCourses = parseLearningPlan();
    const courses = [];

    for (const planCourse of planCourses) {
        const { id, title, folder, description } = planCourse;

        const contentPath = path.join(rootDir, folder, 'content.md');
        let objectives = [];
        let topics = [];

        // Try to read content.md to extract objectives and topics
        if (fs.existsSync(contentPath)) {
            try {
                const content = fs.readFileSync(contentPath, 'utf-8');
                const lines = content.split('\n');

                let inObjectives = false;
                let inTopics = false;

                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i];

                    // Check for objectives section
                    if (line.includes('## 学习目标') || line.includes('学习目标')) {
                        inObjectives = true;
                        inTopics = false;
                        continue;
                    }

                    // Check for topics/concepts section
                    if (line.includes('## 核心概念') || line.includes('核心主题') || line.includes('## 详细学习内容')) {
                        inTopics = true;
                        inObjectives = false;
                        continue;
                    }

                    // Check for section end
                    if (line.startsWith('## ') && !line.includes('学习目标') && !line.includes('核心概念') && !line.includes('核心主题')) {
                        inObjectives = false;
                        inTopics = false;
                    }

                    // Extract objectives
                    if (inObjectives && line.startsWith('- ')) {
                        objectives.push(line.substring(2).trim());
                    }

                    // Extract topics
                    if (inTopics && line.trim().startsWith('-')) {
                        const topic = line.trim().substring(1).trim();
                        if (topic && !topic.startsWith('**')) {
                            topics.push(topic);
                        } else if (topic.startsWith('**')) {
                            // Extract text between ** **
                            const match = topic.match(/\*\*(.+?)\*\*/);
                            if (match) {
                                topics.push(match[1]);
                            }
                        }
                    }
                }
            } catch (error) {
                console.warn(`Warning: Could not read ${contentPath}:`, error.message);
            }
        }

        // If no objectives/topics found, use defaults
        if (objectives.length === 0) {
            objectives = [`掌握${title}相关知识`, '理解核心概念', '能够实践应用'];
        }

        if (topics.length === 0) {
            topics = [`${title}基础知识`, `${title}实践应用`, `${title}常见问题`];
        }

        // Limit to first 4-5 items to keep UI clean
        objectives = objectives.slice(0, 4);
        topics = topics.slice(0, 5);

        courses.push({
            id,
            title,
            folder,
            description,
            objectives,
            topics
        });
    }

    return courses;
}

// Main execution
(async () => {
    try {
        console.log('Scanning course directories...');
        const courses = await generateCourses();

        console.log(`Found ${courses.length} courses`);

        // Write to courses.json in learning_status directory
        const outputPath = path.join(__dirname, 'courses.json');
        fs.writeFileSync(outputPath, JSON.stringify(courses, null, 2), 'utf-8');

        console.log('✅ courses.json generated successfully!');
        console.log(`   Output: ${outputPath}`);
        console.log(`Total courses: ${courses.length}`);
    } catch (error) {
        console.error('❌ Error generating courses.json:', error);
        process.exit(1);
    }
})();
