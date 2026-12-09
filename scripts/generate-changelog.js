const fs = require("fs");
const { execSync } = require("child_process");

function runGit(cmd) {
  try {
    return execSync(cmd, { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

const dataPath = "js/core/data.js";
if (!fs.existsSync(dataPath)) process.exit(0);

const changedFilesRaw = runGit("git diff --name-only HEAD~1 HEAD");
const changedFiles = changedFilesRaw.split("\n").map(s => s.trim()).filter(Boolean);
const relevantFiles = changedFiles.filter(f => !f.startsWith(".github/") && !f.startsWith("scripts/"));
if (relevantFiles.length === 0) process.exit(0);

const diffText = runGit("git diff -U0 HEAD~1 HEAD");
const addedLines = diffText
  .split("\n")
  .filter(line => line.startsWith("+") && !line.startsWith("+++"))
  .map(line => line.slice(1));

const items = new Set();

// 1. Поиск новых добавленных сущностей в data.js (тракторы, навеска, заказчики, достижения)
const dataDiff = runGit("git diff -U0 HEAD~1 HEAD -- js/core/data.js");
const addedDataLines = dataDiff.split("\n").filter(l => l.startsWith("+") && !l.startsWith("+++"));
for (const line of addedDataLines) {
  const nameMatch = line.match(/name:\s*"([^"]+)"/);
  if (!nameMatch) continue;
  const entityName = nameMatch[1];
  if (line.includes("lineId:") || line.includes("sellPrice:")) {
    items.add(`🚜 В линейку завода добавлена новая техника: ${entityName}.`);
  } else if (line.includes("priceBonus:") || line.includes("compatibleModels:")) {
    items.add(`🔧 В цехе дооснащения доступно новое оборудование: ${entityName}.`);
  } else if (line.includes("priceMultMin:") || line.includes("customer")) {
    items.add(`🏛️ На биржу контрактов вышел новый заказчик: ${entityName}.`);
  } else if (line.includes("statKey:") && line.includes("tiers:")) {
    items.add(`🎖️ Добавлено новое заводское достижение: «${entityName}».`);
  }
}

// 2. Анализ изменённых функций и модулей по всему проекту
const rules = [
  { test: () => /calculateOfflineEarnings|openOfflineReportModal|getOfflineHourlyRate/.test(diffText), text: "🌙 Доработан расчёт ночного офлайн-дохода дежурной смены." },
  { test: () => /updateFinalInspection|renderOtk|INSPECTION_/.test(diffText), text: "🔍 Улучшена логика проверки и ремонта техники на стенде ОТК." },
  { test: () => /syncLeaderboardScore|renderLeaderboardTab|LEADERBOARD_/.test(diffText), text: "🌐 Обновлена синхронизация и отображение онлайн-рейтинга игроков." },
  { test: () => /openNickPromptModal|profEditNickInput/.test(diffText), text: "✏️ Улучшен редактор позывного и портрета директора ЧТМЗ." },
  { test: () => /sellPrice:|xpReward:|paintDuration:|upgradeCost:/.test(dataDiff), text: "⚖️ Скорректирован экономический баланс цен, опыта и скорости производства." },
  { test: () => relevantFiles.some(f => f.includes("contracts.js")), text: "📑 Обновлена система генерации и выполнения контрактов на бирже." },
  { test: () => relevantFiles.some(f => f.includes("retrofit")), text: "🔧 Доработаны процессы цеха дооснащения спецтехники." },
  { test: () => relevantFiles.some(f => f.includes("daily-retention")), text: "📅 Обновлены награды табеля посещаемости и ежедневного плана дня." },
  { test: () => relevantFiles.some(f => f.includes("logistics.js")), text: "🚚 Улучшена логистика доставки деталей и работа погрузчика." },
  { test: () => relevantFiles.some(f => f.includes("audio.js")), text: "🔊 Обновлено звуковое и музыкальное сопровождение цеха." },
  { test: () => relevantFiles.some(f => f.startsWith("js/sprites/") || f.startsWith("js/scene/")), text: "🎨 Улучшена графика, детализация и анимация сборочного цеха." },
  { test: () => relevantFiles.some(f => f.startsWith("css/") || f.startsWith("js/ui/") || f === "index.html"), text: "🖥️ Улучшено оформление интерфейса и удобство игровых окон." }
];

for (const rule of rules) {
  if (rule.test()) items.add(rule.text);
}

if (items.size === 0) {
  items.add("⚙️ Внесены технические улучшения и оптимизация стабильности работы завода.");
}
const content = fs.readFileSync(dataPath, "utf8");
const startMarker = "/* AUTO_CHANGELOG_START */";
const endMarker = "/* AUTO_CHANGELOG_END */";
const startIdx = content.indexOf(startMarker);
const endIdx = content.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  console.log("Маркеры AUTO_CHANGELOG не найдены.");
  process.exit(0);
}

const block = content.slice(startIdx + startMarker.length, endIdx);
const jsonMatch = block.match(/const GAME_CHANGELOG\s*=\s*(\[[\s\S]*?\]);/);
let changelog = [];
if (jsonMatch) {
  try {
    changelog = Function(`"use strict"; return (${jsonMatch[1]});`)();
  } catch (e) {
    console.error("Ошибка разбора GAME_CHANGELOG:", e);
    process.exit(1);
  }
}

const now = new Date();
const dd = String(now.getDate()).padStart(2, "0");
const mm = String(now.getMonth() + 1).padStart(2, "0");
const yyyy = now.getFullYear();
const todayStr = `${dd}.${mm}.${yyyy}`;

const commitMsg = runGit("git log -1 --pretty=%B").split("\n")[0].trim();
const isCustomTitle = commitMsg &&
  !/^(add files via upload|update |create |delete |merge |initial commit)/i.test(commitMsg);
const releaseTitle = isCustomTitle
  ? commitMsg.replace(/^(feat|fix|chore|refactor)(\([^)]+\))?:\s*/i, "")
  : "Плановое обновление сборочного производства ЧТМЗ";

const newItemsList = Array.from(items).slice(0, 6);
const latest = changelog[0];

// Если сегодня уже был авто-релиз, объединяем пункты без лишнего накручивания версии
if (latest && latest.date === todayStr && latest.autoGenerated) {
  const merged = new Set([...newItemsList, ...(latest.items || [])]);
  latest.items = Array.from(merged).slice(0, 8);
  if (isCustomTitle) latest.title = releaseTitle;
} else {
  const prevVer = latest?.version || "beta v1.1.0";
  const verMatch = prevVer.match(/^(.*?)(\d+)\.(\d+)\.(\d+)$/);
  let nextVersion = "beta v1.1.1";
  if (verMatch) {
    const [, prefix, maj, min, pat] = verMatch;
    const isBigUpdate = newItemsList.length >= 3 || /новая техника|онлайн-рейтинг|цех/i.test(newItemsList.join(" "));
    nextVersion = isBigUpdate
      ? `${prefix}${maj}.${Number(min) + 1}.0`
      : `${prefix}${maj}.${min}.${Number(pat) + 1}`;
  }

  changelog.unshift({
    version: nextVersion,
    date: todayStr,
    title: releaseTitle,
    isMajor: true,
    autoGenerated: true,
    items: newItemsList
  });
}

const formattedArray = JSON.stringify(changelog.slice(0, 12), null, 2);
const updatedBlock = `\nconst GAME_CHANGELOG = ${formattedArray};\n`;
const nextContent = content.slice(0, startIdx + startMarker.length) + updatedBlock + content.slice(endIdx);

fs.writeFileSync(dataPath, nextContent, "utf8");
console.log("Журнал обновлений успешно сгенерирован:", changelog[0].version);
