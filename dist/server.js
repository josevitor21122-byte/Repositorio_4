"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
exports.__esModule = true;
var express_1 = __importDefault(require("express"));
var better_sqlite3_1 = __importDefault(require("better-sqlite3"));
var app = express_1["default"]();
var PORTA = 3000;
var db = new better_sqlite3_1["default"]('escola.db');
db.exec("\n  CREATE TABLE IF NOT EXISTS produtos (\n    id INTEGER PRIMARY KEY AUTOINCREMENT,\n    nome TEXT NOT NULL,\n    preco REAL NOT NULL CHECK (preco > 0),\n    quantidade INTEGER NOT NULL CHECK (quantidade >= 0)\n  );\n");
app.use(express_1["default"].urlencoded({ extended: false }));
app.use(express_1["default"].static('public'));
app.post('/produtos', function (req, res) {
    var nome = String(req.body.nome ?  ? '' :  : ).trim();
    var preco = Number(req.body.preco);
    var quantidade = Number(req.body.quantidade);
    if (!nome || !Number.isFinite(preco) || preco <= 0 ||
        !Number.isInteger(quantidade) || quantidade < 0) {
        return res.status(400).send('Dados inválidos. Volte e confira o formulário.');
    }
    var inserir = db.prepare("\n    INSERT INTO produtos (nome, preco, quantidade)\n    VALUES (?, ?, ?)\n  ");
    inserir.run(nome, preco, quantidade);
    return res.send('Produto cadastrado! <a href="/cadastro.html">Voltar</a>');
});
app.get('/produtos', function (_req, res) {
    var produtos = db.prepare('SELECT * FROM produtos ORDER BY nome').all();
    var linhas = produtos.map(function (p) { return "\n    <tr>\n      <td>" + p.id + "</td>\n      <td>" + escapeHtml(p.nome) + "</td>\n      <td>R$ " + p.preco.toFixed(2) + "</td>\n      <td>" + p.quantidade + "</td>\n    </tr>\n  "; }).join('');
    return res.send("\n    <!DOCTYPE html>\n    <html lang=\"pt-BR\">\n    <head><meta charset=\"UTF-8\"><title>Produtos</title></head>\n    <body>\n      <h1>Produtos cadastrados</h1>\n      <table border=\"1\">\n        <tr><th>ID</th><th>Nome</th><th>Pre\u00E7o</th><th>Quantidade</th></tr>\n        " + linhas + "\n      </table>\n      <p><a href=\"/cadastro.html\">Voltar ao cadastro</a></p>\n    </body>\n    </html>\n  ");
});
app.post('/produtos/excluir', function (req, res) {
    var id = Number(req.body.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send('Código inválido.');
    }
    var resultado = db.prepare('DELETE FROM produtos WHERE id = ?').run(id);
    if (resultado.changes === 0) {
        return res.status(404).send('Produto não encontrado.');
    }
    return res.send('Produto excluído! <a href="/cadastro.html">Voltar</a>');
});
function escapeHtml(valor) {
    return valor.replace(/[&<>"']/g, function (caractere) {
        var mapa = {
            '&': '&amp;', '<': '&lt;', '>': '&gt;',
            '"': '&quot;', "'": '&#39;'
        };
        return mapa[caractere];
    });
}
app.listen(PORTA, function () {
    console.log("Acesse http://localhost:" + PORTA + "/cadastro.html");
});
