
import express, { Request, Response } from 'express'
import Database from 'better-sqlite3';
import path from 'path'

const app = express();
const PORT = 3000

const banco = new Database('tarefas.db');

banco.exec(`
    CREATE TABLE IF NOT EXISTS tarefas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        descricao TEXT,
        data_limite TEXT,
        status TEXT NOT NULL DEFAULT 'Pendente'
        CHECK (status IN ('Pendente', 'Em andamento', 'Concluída'))
    )
`)

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function escaparHTML(texto: unknown): string {
    return String(texto ?? '').replace(/[&<>"']/g, caractere => {
        const entidades: { [key: string]: string } = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }

        return entidades[caractere]
    });
}

app.get('/', (req: Request, res: Response) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'));
})

app.post('/tarefas', (req: Request, res: Response) => {
    const { titulo, descricao, data_limite } = req.body;

    if (!titulo || !String(titulo).trim()) {
        return res.status(400).send('O título é obrigatório!')
    }

    banco.prepare(`
        INSERT INTO tarefas (titulo, descricao, data_limite)
        VALUES (?, ?, ?)
    `).run(
        String(titulo).trim(),
        descricao || '',
        data_limite || ''
    )

    return res.redirect('/tarefas')
})

app.get('/tarefas', (req: Request, res: Response) => {
    const filtro = req.query.status;

    let tarefas;

    if (filtro === 'Pendente' || filtro === 'Concluída') {
        tarefas = banco.prepare(`
            SELECT * FROM tarefas
            WHERE status = ?
            ORDER BY id DESC
        `).all(filtro) as any[]
    } else {
        tarefas = banco.prepare(`
            SELECT * FROM tarefas
            ORDER BY id DESC
        `).all() as any[]
    }

    let linhas = ''

    tarefas.forEach(tarefa => {
        linhas += `
            <tr>
                <td>${tarefa.id}</td>
                <td>${escaparHTML(tarefa.titulo)}</td>
                <td>${escaparHTML(tarefa.descricao)}</td>
                <td>${escaparHTML(tarefa.data_limite)}</td>
                <td>${escaparHTML(tarefa.status)}</td>

                <td>
                    <form action="/tarefas/${tarefa.id}/status" method="POST">
                        <select name="status">
                            <option value="Pendente">Pendente</option>
                            <option value="Em andamento">Em andamento</option>
                            <option value="Concluída">Concluída</option>
                        </select>

                        <button type="submit">Alterar</button>
                    </form>

                    <form action="/tarefas/${tarefa.id}/excluir" method="POST">
                        <button type="submit">Excluir</button>
                    </form>
                </td>
            </tr>`
    });
    if (tarefas.length === 0) {
        linhas = '<tr><td colspan="6">Nenhuma tarefa encontrada.</td></tr>'
    }

    return res.send(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Lista de Tarefas</title>
        </head>
        <body>
            <h1>Lista de Tarefas</h1>

            <a href="/">Cadastrar nova tarefa</a>

            <h2>Filtros</h2>

            <a href="/tarefas">Todas</a> |
            <a href="/tarefas?status=Pendente">Pendentes</a> |
            <a href="/tarefas?status=Concluída">Concluídas</a>

            <table border="1">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Título</th>
                        <th>Descrição</th>
                        <th>Data limite</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    ${linhas}
                </tbody>
            </table>
        </body>
        </html>
    `);
});

// Alterar status da tarefa
app.post('/tarefas/:id/status', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    const statusPermitidos = [
        'Pendente',
        'Em andamento',
        'Concluída'
    ]

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send('ID inválido!')
    }

    if (!statusPermitidos.includes(status)) {
        return res.status(400).send('Status inválido!')
    }

    const resultado = banco.prepare(`
        UPDATE tarefas
        SET status = ?
        WHERE id = ?
    `).run(status, id);

    if (resultado.changes === 0) {
        return res.status(404).send('Tarefa não encontrada!')
    }

    return res.redirect('/tarefas')
})

app.post('/tarefas/:id/excluir', (req: Request, res: Response) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send('ID inválido!')
    }

    const resultado = banco.prepare(`
        DELETE FROM tarefas
        WHERE id = ?
    `).run(id)

    if (resultado.changes === 0) {
        return res.status(404).send('Tarefa não encontrada!');
    }

    return res.redirect('/tarefas')
});

app.listen(PORT, () => {
    console.log(`Acesse: http://localhost:${PORT}`);
});
