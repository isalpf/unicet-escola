const db = require('../database/db');

class TurmaController {
  // Listar Todos
  static listarTodos(req, res) {
    // #swagger.tags = ['Turmas']
    // #swagger.summary = 'Lista todas as turmas com disciplina e professor'
    const sql = `
      SELECT
        turmas.*,
        disciplinas.nome AS nomeDisciplina,
        professores.nome AS nomeProfessor
      FROM turmas
      INNER JOIN disciplinas ON disciplinas.id = turmas.disciplina_id
      INNER JOIN professores ON professores.id = turmas.professor_id
    `;
    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ erro: err.message });
      return res.status(200).json(rows);
    });
  }

  // Listar por ID
  static listarPorId(req, res) {
    // #swagger.tags = ['Turmas']
    // #swagger.summary = 'Busca uma turma pelo ID com disciplina e professor'
    const { id } = req.params;
    const sql = `
      SELECT
        turmas.*,
        disciplinas.nome AS nomeDisciplina,
        professores.nome AS nomeProfessor
      FROM turmas
      INNER JOIN disciplinas ON disciplinas.id = turmas.disciplina_id
      INNER JOIN professores ON professores.id = turmas.professor_id
      WHERE turmas.id = ?
    `;
    db.get(sql, [id], (err, row) => {
      if (err) return res.status(500).json({ erro: err.message });
      if (!row) return res.status(404).json({ erro: "Turma não encontrada." });
      return res.status(200).json(row);
    });
  }

  // Salvar Turma
  static salvar(req, res) {
    // #swagger.tags = ['Turmas']
    // #swagger.summary = 'Cadastra uma nova turma'
    const { codigoTurma, semestre, horario, disciplina_id, professor_id } = req.body;
    if (!codigoTurma || !semestre || !horario || !disciplina_id || !professor_id) {
      return res.status(400).json({ erro: "codigoTurma, semestre, horario, disciplina_id e professor_id são obrigatórios." });
    }
    

    const sql = `INSERT INTO turmas (codigoTurma, semestre, horario, disciplina_id, professor_id) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [codigoTurma, semestre, horario, disciplina_id, professor_id], function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') {
          return res.status(400).json({ erro: 'Violação de restrição (código duplicado ou disciplina/professor inexistente).' });
        }
        return res.status(500).json({ erro: err.message });
      }

      // this.lastID retorna o ID gerado pelo banco
      return res.status(201).json({
        id: this.lastID,
        codigoTurma,
        semestre,
        horario,
        disciplina_id,
        professor_id
      });
    });
  }

  // Editar Turma
  static editar(req, res) {
    // #swagger.tags = ['Turmas']
    // #swagger.summary = 'Atualiza os dados de uma turma existente'
    const { id } = req.params;
    const { codigoTurma, semestre, horario, disciplina_id, professor_id } = req.body;
    

    const sql = `UPDATE turmas SET codigoTurma = ?, semestre = ?, horario = ?, disciplina_id = ?, professor_id = ? WHERE id = ?`;
    db.run(sql, [codigoTurma, semestre, horario, disciplina_id, professor_id, id], function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') {
          return res.status(400).json({ erro: 'Violação de restrição (código duplicado ou disciplina/professor inexistente).' });
        }
        return res.status(500).json({ erro: err.message });
      }
      if (this.changes === 0) return res.status(404).json({ erro: 'Turma não encontrada.' });
      return res.status(200).json({ id: Number(id), codigoTurma, semestre, horario, disciplina_id, professor_id });
    });
  }

  // Deletar Turma
  static deletar(req, res) {
    // #swagger.tags = ['Turmas']
    // #swagger.summary = 'Remove uma turma pelo ID'
    const { id } = req.params;
    db.run("DELETE FROM turmas WHERE id = ?", [id], function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      if (this.changes === 0) return res.status(404).json({ erro: "Turma não encontrada." });
      return res.status(200).json({ mensagem: "Turma removida com sucesso!" });
    });
  }
}
module.exports = TurmaController;
