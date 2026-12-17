import express, { Request, Response } from 'express'
import Database from 'better-sqlite3'
import path from 'path'

const app = express()
const PORT = 3000

const banco = new Database('alunos.db')

banco.pragma('foreign_keys = ON')

banco.exec(`
    CREATE TABLE IF NOT EXISTS alunos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL
    )
`)

banco.exec(`
    CREATE TABLE IF NOT EXISTS notas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        aluno_id INTEGER NOT NULL,
        disciplina TEXT NOT NULL,
        nota REAL NOT NULL CHECK (nota BETWEEN 0 AND 10),

        FOREIGN KEY (aluno_id)
        REFERENCES alunos(id)
    )
`)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/', (req: Request, res: Response) => {
    res.sendFile(path.join(process.cwd(), 'public', 'index.html'))
})

app.post('/alunos', (req: Request, res: Response) => {
    const { nome, email } = req.body;

    if (!nome || !email || !String(nome).trim() || !String(email).trim()) {
        res.status(400).json({
            mensagem: 'Preencha o nome e o email!'
        })
        return
    }

    const resultado = banco.prepare(`
        INSERT INTO alunos (nome, email)
        VALUES (?, ?)
    `).run(String(nome).trim(), String(email).trim())

    res.status(201).json({
        mensagem: 'Aluno cadastrado com sucesso!',
        id: resultado.lastInsertRowid
    })
})

app.get('/alunos', (req: Request, res: Response) => {
    const alunos = banco.prepare(`
        SELECT * FROM alunos
    `).all()

    res.json(alunos)
})

app.post('/notas', (req: Request, res: Response) => {
    const { aluno_id, disciplina, nota } = req.body

    const alunoIdNumero = Number(aluno_id)
    const notaNumero = Number(nota)

    if (
        aluno_id === undefined ||
        aluno_id === '' ||
        !Number.isInteger(alunoIdNumero) ||
        alunoIdNumero <= 0
    ) {
        res.status(400).json({
            mensagem: 'Informe um aluno válido!'
        })
        return
    }

    if (!disciplina || !String(disciplina).trim()) {
        res.status(400).json({
            mensagem: 'Informe a disciplina!'
        })
        return
    }

    if (
        nota === undefined ||
        nota === '' ||
        !Number.isFinite(notaNumero) ||
        notaNumero < 0 ||
        notaNumero > 10
    ) {
        res.status(400).json({
            mensagem: 'A nota deve estar entre 0 e 10!'
        })
        return
    }

    try {
        const resultado = banco.prepare(`
            INSERT INTO notas (aluno_id, disciplina, nota)
            VALUES (?, ?, ?)
        `).run(
            alunoIdNumero,
            String(disciplina).trim(),
            notaNumero
        )

        res.status(201).json({
            mensagem: 'Nota registrada com sucesso!',
            id: resultado.lastInsertRowid
        })

    } catch (erro) {
        res.status(400).json({
            mensagem: 'Aluno não encontrado ou dados inválidos!'
        })
    }
})

// Consultar notas utilizando INNER JOIN
app.get('/notas', (req: Request, res: Response) => {
    const notas = banco.prepare(`
        SELECT
            alunos.nome,
            notas.disciplina,
            notas.nota
        FROM notas
        INNER JOIN alunos
        ON notas.aluno_id = alunos.id
        ORDER BY alunos.nome
    `).all()

    res.json(notas)
})

app.get('/medias', (req: Request, res: Response) => {
    const medias = banco.prepare(`
        SELECT
            alunos.id,
            alunos.nome,
            AVG(notas.nota) AS media
        FROM alunos
        INNER JOIN notas
        ON alunos.id = notas.aluno_id
        GROUP BY alunos.id, alunos.nome
        ORDER BY alunos.nome
    `).all()

    res.json(medias)
})

app.listen(PORT, () => {
    console.log('Sistema de Cadastro de Alunos iniciado!')
    console.log(`Acesse: http://localhost:${PORT}`)
})
