"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
exports.__esModule = true;
var better_sqlite3_1 = __importDefault(require("better-sqlite3"));
var db = new better_sqlite3_1["default"]('escola.db');
db.exec("\n  CREATE TABLE IF NOT EXISTS cursos (\n    id INTEGER PRIMARY KEY AUTOINCREMENT,\n    nome TEXT NOT NULL,\n    carga_horaria INTEGER NOT NULL\n  );\n");
console.log('Banco e tabela cursos criados/verificados!');
var tabelas = db.prepare("\n  SELECT name FROM sqlite_master\n  WHERE type = 'table'\n").all();
console.log(tabelas);
db.close();
