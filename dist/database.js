"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
exports.__esModule = true;
var better_sqlite3_1 = __importDefault(require("better-sqlite3"));
// O arquivo escola.db será criado na raiz do projeto,
// caso ainda não exista.
var db = new better_sqlite3_1["default"]("escola.db");
db.exec("\nCREATE TABLE IF NOT EXISTS alunos (\nid INTEGER PRIMARY KEY AUTOINCREMENT,\nnome TEXT NOT NULL,\nemail TEXT UNIQUE\n);\n");
console.log("Banco de dados conectado e tabela verificada!");
exports["default"] = db;
