// 日记生成脚本
// 每天自动调用生成当日日记

const fs = require('fs');
const path = require('path');

const DIARY_DIR = path.join(__dirname, 'docs', 'diary');

// 获取今日日期
function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 格式化中文日期
function getChineseDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${year}年${parseInt(month)}月${parseInt(day)}日`;
}

// 从会话记录提取今日使用情况（简化版）
async function getTodayUsage() {
  const sessionsFile = path.join(
    process.env.OPENCLAW_STATE_DIR || 'C:\\Users\\Administrator\\.openclaw\\agents\\main\\sessions',
    'sessions.json'
  );

  try {
    if (fs.existsSync(sessionsFile)) {
      const data = JSON.parse(fs.readFileSync(sessionsFile, 'utf-8'));
      // 返回最近的会话信息
      return data.sessions?.slice(0, 5).map(s => ({
        key: s.key,
        tokens: s.tokens,
        age: s.age
      })) || [];
    }
  } catch (e) {
    console.log('读取会话记录失败:', e.message);
  }
  return [];
}

// 生成日记内容
async function generateDiary() {
  const today = getTodayDate();
  const chineseDate = getChineseDate(today);
  const filePath = path.join(DIARY_DIR, `${today}.md`);

  // 检查是否已存在
  if (fs.existsSync(filePath)) {
    console.log(`日记 ${today} 已存在，跳过生成`);
    return;
  }

  const usage = await getTodayUsage();

  const content = `# ${chineseDate}

## 今日使用情况

${
  usage.length > 0
    ? usage.map((u, i) => `- 会话 ${i + 1}: ${u.key.split(':').pop() || 'main'} (${u.tokens || 'unknown'})`).join('\n')
    : '- 今日暂无详细会话记录'
}

## 使用感受

（待补充）

## 小结

今天与 OpenClaw 一起度过了美好的一天！

---

*由 OpenClaw 自动生成*
`;

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`✅ 日记已生成: ${filePath}`);

  // 更新首页索引
  updateIndex(today, chineseDate);
}

// 更新首页索引
function updateIndex(today, chineseDate) {
  const indexPath = path.join(__dirname, 'docs', 'index.md');
  const link = `- [${chineseDate}](./diary/${today}.md)`;

  try {
    let content = fs.readFileSync(indexPath, 'utf-8');
    if (!content.includes(link)) {
      // 添加到最前面
      content = content.replace(
        '## 最新日记',
        `## 最新日记\n${link}`
      );
      fs.writeFileSync(indexPath, content, 'utf-8');
      console.log('✅ 首页已更新');
    }
  } catch (e) {
    console.log('更新首页失败:', e.message);
  }
}

// 直接运行
generateDiary().catch(console.error);