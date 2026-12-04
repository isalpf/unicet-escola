const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Cria ou abre o arquivo escola.db na raiz do projeto
const dbPath = path.resolve(__dirname, '../../escola.db');
const db = new sqlite3.Database(dbPath);

// Inicializa a tabela caso ela não exista
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS estudantes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      dataNascimento TEXT NOT NULL,
      telefone TEXT
    )
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS cursos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      cargaHoraria INTEGER,
      turno TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS disciplinas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      codigo TEXT NOT NULL UNIQUE,
      cargaHoraria INTEGER NOT NULL,
      curso_id INTEGER NOT NULL, FOREIGN KEY (curso_id) REFERENCES cursos(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS matriculas (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    estudante_id INTEGER NOT NULL,
    curso_id INTEGER NOT NULL, 
    numeroMatricula TEXT NOT NULL UNIQUE,
    dataMatricula TEXT NOT NULL, 
    status TEXT DEFAULT 'ATIVA',
    FOREIGN KEY (estudante_id) REFERENCES estudantes(id),
    FOREIGN KEY (curso_id) REFERENCES cursos(id) 
    )
 `);

 // 5. Tabela de Professores
  db.run(`
    CREATE TABLE IF NOT EXISTS professores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      titulacao TEXT NOT NULL,
      telefone TEXT
    )
  `);

  // 6. Tabela de Notas (Avaliações)
  db.run(`
    CREATE TABLE IF NOT EXISTS notas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      matricula_id INTEGER NOT NULL,
      disciplina_id INTEGER NOT NULL,
      valor REAL NOT NULL,
      tipoAvaliacao TEXT NOT NULL,
      dataLancamento TEXT NOT NULL,
      FOREIGN KEY (matricula_id) REFERENCES matriculas(id),
      FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id)
    )
  `);

  // 7. Tabela de Turmas (vincula Disciplina e Professor em um período letivo)
  db.run(`
    CREATE TABLE IF NOT EXISTS turmas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      codigoTurma TEXT NOT NULL UNIQUE,
      semestre TEXT NOT NULL,
      horario TEXT NOT NULL,
      disciplina_id INTEGER NOT NULL,
      professor_id INTEGER NOT NULL,
      FOREIGN KEY (disciplina_id) REFERENCES disciplinas(id),
      FOREIGN KEY (professor_id) REFERENCES professores(id)
    )
  `);

  // 8. Tabela de Frequência (registra presença/falta do aluno matriculado na turma)
  db.run(`
    CREATE TABLE IF NOT EXISTS frequencias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      matricula_id INTEGER NOT NULL,
      turma_id INTEGER NOT NULL,
      dataAula TEXT NOT NULL,
      presente INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (matricula_id) REFERENCES matriculas(id),
      FOREIGN KEY (turma_id) REFERENCES turmas(id)
    )
  `);

  // 9. Tabela de Ocorrrências (registra eventos ou observações sobre o aluno)
  db.run(`
    CREATE TABLE IF NOT EXISTS ocorrencias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      estudante_id INTEGER NOT NULL,
      dataOcorrencia TEXT NOT NULL,
      tipo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      FOREIGN KEY (estudante_id) REFERENCES estudantes(id)
    )
  `);

});

module.exports = db;