
import express, { Request, Response } from 'express';
import Database from 'better-sqlite3'
import path from 'path';

const app = express();
const PORT = 3000

const banco = new Database('loja.db')

banco.exec(`
    CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        descricao TEXT,
        preco REAL NOT NULL,
        quantidade INTEGER NOT NULL,
        categoria TEXT NOT NULL
    )
`);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

class Produto {
    constructor(
        public nome: string,
        public descricao: string,
        public preco: number,
        public quantidade: number,
        public categoria: string
    ) {}
}

class ProdutoRepository {
    cadastrar(produto: Produto) {

        const comando = banco.prepare(`
            INSERT INTO produtos (
                nome,
                descricao,
                preco,
                quantidade,
                categoria
            )
            VALUES (?, ?, ?, ?, ?)
        `)

        return comando.run(
            produto.nome,
            produto.descricao,
            produto.preco,
            produto.quantidade,
            produto.categoria
        );

    }

    listar() {

        return banco.prepare(`
            SELECT * FROM produtos
        `).all()

    }

}

const produtoRepository = new ProdutoRepository();

app.get('/', (req: Request, res: Response) => {

    res.sendFile(
        path.join(process.cwd(), 'public', 'index.html')
    )

});

app.post('/produtos', (req: Request, res: Response) => {

    const {
        nome,
        descricao,
        preco,
        quantidade,
        categoria
    } = req.body

    const precoNumero = Number(preco);
    const quantidadeNumero = Number(quantidade);

    if (!nome || !String(nome).trim()) {
        return res.status(400).send('O nome é obrigatório!');
    }

    if (!categoria) {
        return res.status(400).send('Selecione uma categoria!')
    }

    if (
        preco === undefined ||
        preco === '' ||
        !Number.isFinite(precoNumero) ||
        precoNumero < 0
    ) {
        return res.status(400).send('Preço inválido!')
    }

    if (
        quantidade === undefined ||
        quantidade === '' ||
        !Number.isInteger(quantidadeNumero) ||
        quantidadeNumero < 0
    ) {
        return res.status(400).send('Quantidade inválida!');
    }

    const produto = new Produto(
        String(nome).trim(),
        descricao || '',
        precoNumero,
        quantidadeNumero,
        String(categoria)
    )

    produtoRepository.cadastrar(produto)

    return res.send(`
        <h1>Produto cadastrado com sucesso!</h1>
        <a href="/">Cadastrar outro produto</a>
        <br><br>
        <a href="/produtos">Consultar produtos</a>
    `);

})

app.get('/produtos', (req: Request, res: Response) => {

    const produtos = produtoRepository.listar()

    return res.json(produtos);

})

app.listen(PORT, () => {
    console.log(`Acesse: http://localhost:${PORT}`)

});
