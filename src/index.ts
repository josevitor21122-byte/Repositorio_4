import db from "./database";
const tabelas = db.prepare(`
SELECT name FROM sqlite_master
WHERE type = &#39;table&#39;
`).all();
console.log("Tabelas encontradas:", tabelas);