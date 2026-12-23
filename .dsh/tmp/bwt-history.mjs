import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('C:/Users/Administrator/AppData/Local/Google/Chrome/User Data/Default/History', { readOnly: true });
db.exec('PRAGMA busy_timeout = 10000;');
const rows = db.prepare("SELECT url, title, last_visit_time FROM urls WHERE url LIKE '%bing.com/webmasters%' ORDER BY last_visit_time DESC LIMIT 60").all();
for (const r of rows) console.log(`${r.title} | ${r.url}`);
db.close();
