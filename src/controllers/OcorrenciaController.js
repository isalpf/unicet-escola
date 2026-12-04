const db = require('../database/db');

class OcorrenciaController {
  // Listar Todas
  static listarTodos(req, res) {
    // #swagger.tags = ['Ocorrências']
    // #swagger.summary = 'Lista todas as ocorrências cadastradas'
    const sql = "SELECT * FROM ocorrencias";
    db.all(sql,[], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    return res.status(200).json(rows);
    });
  }

  // Listar por ID
  static listarPorId(req, res) {
    // #swagger.tags = ['Ocorrências']
    // #swagger.summary = 'Busca uma ocorrência pelo ID'
    const { id } = req.params;
    const sql = "SELECT * FROM ocorrencias WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      if (err) return res.status(500).json({ erro: err.message });
      if (!row) return res.status(404).json({ erro: "Ocorrência não encontrada." });
      return res.status(200).json(row);
    });
  }

  // Salvar Ocorrência
  static salvar(req, res) {
    // #swagger.tags = ['Ocorrências']
    // #swagger.summary = 'Registra uma nova ocorrência para um estudante'
    const { estudante_id, dataOcorrencia, tipo, descricao } = req.body;
    
    if (!estudante_id || !dataOcorrencia || !tipo || !descricao) {
      return res.status(400).json({ erro: "Todos os campos são obrigatórios." });
    }

    const sql = `INSERT INTO ocorrencias (estudante_id, dataOcorrencia, tipo, descricao) VALUES (?, ?, ?, ?)`;
    db.run(sql, [estudante_id, dataOcorrencia, tipo, descricao], function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') {
          return res.status(400).json({ erro: "Violação de restrição. estudante_id não encontrado." });
        }
        return res.status(500).json({ erro: err.message });
      } 

      // this.lastID retorna o ID gerado pelo banco
      return res.status(201).json({
        id: this.lastID,
        estudante_id,
        dataOcorrencia,
        tipo,
        descricao
      });
    });
  }

  // Editar Ocorrência
  static editar(req, res) {
    // #swagger.tags = ['Ocorrências']
    // #swagger.summary = 'Atualiza os dados de uma ocorrência existente'
    const { id } = req.params;
    const { estudante_id, dataOcorrencia, tipo, descricao } = req.body;

    const sql = `UPDATE ocorrencias SET estudante_id = ?, dataOcorrencia = ?, tipo = ?, descricao = ? WHERE id = ?`;
    db.run(sql, [estudante_id, dataOcorrencia, tipo, descricao, id], function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      if (this.changes === 0) return res.status(404).json({ erro: "Ocorrência não encontrada." });
      return res.status(200).json({ id, estudante_id, dataOcorrencia, tipo, descricao });
    });
  }

  // Deletar Ocorrência
  static deletar(req, res) {
    // #swagger.tags = ['Ocorrências']
    // #swagger.summary = 'Remove uma ocorrência pelo ID'
    const { id } = req.params;
    db.run("DELETE FROM ocorrencias WHERE id = ?", [id], function(err) {
      if (err) return res.status(500).json({ erro: err.message });
      if (this.changes === 0) return res.status(404).json({ erro: "Ocorrência não encontrada." });
      return res.status(200).json({ mensagem: "Ocorrência removida com sucesso!" });
    });
  }
}
module.exports = OcorrenciaController;
