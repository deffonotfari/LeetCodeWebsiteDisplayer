const fs = require('fs');
const path = require('path');

const PROBLEMS_DIR = path.join(__dirname, '../problems');
const OUTPUT_FILE = path.join(__dirname, '../data/stats.json');

function generateStats() {
    const stats = {
        languages: {
            Java: 0,
            JavaScript: 0,
            Python: 0,
            TypeScript: 0,
            Cpp: 0
        },
        topics: {},
        levels: {
            Easy: 0,
            Medium: 0,
            Hard: 0
        }
    };

    try {
        if (!fs.existsSync(PROBLEMS_DIR)) {
            throw new Error(`Problems directory not found at ${PROBLEMS_DIR}`);
        }

        const files = fs.readdirSync(PROBLEMS_DIR);
        files.forEach(file => {
            if (file.endsWith('.html')) {
                const filePath = path.join(PROBLEMS_DIR, file);
                const content = fs.readFileSync(filePath, 'utf8');

                // Detect language usage
                if (content.includes('id="java"')) stats.languages.Java++;
                if (content.includes('id="javascript"')) stats.languages.JavaScript++;
                if (content.includes('id="python"')) stats.languages.Python++;
                if (content.includes('id="typescript"')) stats.languages.TypeScript++;
                if (content.includes('id="cpp"')) stats.languages.Cpp++;

                // Detect problem level
                if (content.includes('class="tag level-tag easy"')) stats.levels.Easy++;
                if (content.includes('class="tag level-tag medium"')) stats.levels.Medium++;
                if (content.includes('class="tag level-tag hard"')) stats.levels.Hard++;

                // Detect topics (improved regex)
                const topicRegex = /<span[^>]*class="[^"]*\btopic-tag\b[^"]*"[^>]*>([^<]+)<\/span>/gi;
                let match;
                while ((match = topicRegex.exec(content)) !== null) {
                    const topic = match[1].trim();
                    if (topic) {
                        stats.topics[topic] = (stats.topics[topic] || 0) + 1;
                    }
                }
            }
        });

        // Create output directory if needed
        const outputDir = path.dirname(OUTPUT_FILE);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        fs.writeFileSync(OUTPUT_FILE, JSON.stringify(stats, null, 2));
        console.log(`✅ Statistics generated: ${OUTPUT_FILE}`);
        console.log(`📊 ${files.length} problems processed`);
    } catch (error) {
        console.error('❌ Error generating statistics:');
        console.error(error);
        process.exit(1);
    }
}

generateStats();
