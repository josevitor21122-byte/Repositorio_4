
import express = require('express');
import path = require('path')

const app = express()
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }))

interface Produto {
    id: number;
    nome: string;
    categoria: string;
    preco: number;
    quantidade: number;
}

let produtos: Produto[] = [];
let proximoId = 1

app.get('/', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
})

app.post('/produtos', (req, res) => {
    const { nome, categoria, preco, quantidade } = req.body;

    const precoNumero = Number(preco);
    const quantidadeNumero = Number(quantidade);

    if (!nome || !categoria || !String(nome).trim() || !String(categoria).trim()) {
        return res.status(400).send('Preencha o nome e a categoria!')
    }

    if (!Number.isFinite(precoNumero) || precoNumero <= 0) {
        return res.status(400).send('O preço deve ser maior que zero!');
    }

    if (
        quantidade === undefined ||
        quantidade === '' ||
        !Number.isInteger(quantidadeNumero) ||
        quantidadeNumero < 0
    ) {
        return res.status(400).send('A quantidade deve ser inteira e não negativa!')
    }

    const produto: Produto = {
        id: proximoId++,
        nome: String(nome).trim(),
        categoria: String(categoria).trim(),
        preco: precoNumero,
        quantidade: quantidadeNumero
    };

    produtos.push(produto)

    return res.redirect('/');
})

app.get('/produtos', (req, res) => {
    return res.json(produtos)
});

app.get('/produtos/estoque-baixo', (req, res) => {
    const estoqueBaixo = produtos.filter(
        produto => produto.quantidade < 5
    );

    return res.json(estoqueBaixo);
})

app.put('/produtos/:id/quantidade', (req, res) => {
    const id = Number(req.params.id)
    const quantidade = req.body.quantidade;

    if (
        typeof quantidade !== 'number' ||
        !Number.isInteger(quantidade) ||
        quantidade < 0
    ) {
        return res.status(400).json({
            mensagem: 'Quantidade inválida!'
        });
    }

    const produto = produtos.find(p => p.id === id);

    if (!produto) {
        return res.status(404).json({
            mensagem: 'Produto não encontrado!'
        });
    }

    produto.quantidade = quantidade

    return res.json({
        mensagem: 'Quantidade atualizada com sucesso!',
        produto
    })
})

app.listen(PORT, () => {
    console.log(`Acesse: http://localhost:${PORT}`);
});
