<?php
/**
 * Sistema de Gerenciamento de Conteúdo Educativo - Edu Finace
 * Autor: JB Gestão Financeira
 * Descrição: Classes e funções para gerenciamento de conteúdo educacional
 */

require_once 'conexao.php';

class ConteudoEducativo {
    private $db;
    
    public function __construct($pdo) {
        $this->db = $pdo;
    }
    
    // CRUD para Materiais Educativos
    public function criarMaterial($dados) {
        try {
            $sql = "INSERT INTO materiais_educativos 
                    (modulo_id, categoria_id, tipo_conteudo_id, titulo, descricao, 
                     conteudo, duracao_estimada_minutos, ordem_apresentacao, 
                     nivel_dificuldade, status, autor) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $dados['modulo_id'],
                $dados['categoria_id'] ?? null,
                $dados['tipo_conteudo_id'],
                $dados['titulo'],
                $dados['descricao'],
                $dados['conteudo'],
                $dados['duracao_estimada_minutos'] ?? null,
                $dados['ordem_apresentacao'] ?? 1,
                $dados['nivel_dificuldade'] ?? 'medio',
                $dados['status'] ?? 'rascunho',
                $dados['autor'] ?? 'Sistema'
            ]);
            
            return $this->db->lastInsertId();
        } catch (PDOException $e) {
            throw new Exception("Erro ao criar material: " . $e->getMessage());
        }
    }
    
    public function atualizarMaterial($id, $dados) {
        try {
            $sql = "UPDATE materiais_educativos SET 
                    titulo = ?, descricao = ?, conteudo = ?, 
                    duracao_estimada_minutos = ?, nivel_dificuldade = ?, 
                    status = ?, autor = ?, data_atualizacao = NOW()
                    WHERE id = ?";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $dados['titulo'],
                $dados['descricao'],
                $dados['conteudo'],
                $dados['duracao_estimada_minutos'] ?? null,
                $dados['nivel_dificuldade'] ?? 'medio',
                $dados['status'] ?? 'rascunho',
                $dados['autor'] ?? 'Sistema',
                $id
            ]);
            
            return true;
        } catch (PDOException $e) {
            throw new Exception("Erro ao atualizar material: " . $e->getMessage());
        }
    }
    
    public function listarMateriais($filtros = []) {
        try {
            $sql = "SELECT me.*, mc.nome as categoria_nome, tc.nome as tipo_conteudo_nome,
                    mo.nome as modulo_nome 
                    FROM materiais_educativos me
                    LEFT JOIN categorias_conteudo mc ON me.categoria_id = mc.id
                    LEFT JOIN tipos_conteudo tc ON me.tipo_conteudo_id = tc.id
                    LEFT JOIN modulos_educacionais mo ON me.modulo_id = mo.id";
            
            $where = [];
            $params = [];
            
            if (!empty($filtros['modulo_id'])) {
                $where[] = "me.modulo_id = ?";
                $params[] = $filtros['modulo_id'];
            }
            
            if (!empty($filtros['status'])) {
                $where[] = "me.status = ?";
                $params[] = $filtros['status'];
            }
            
            if (!empty($filtros['nivel_dificuldade'])) {
                $where[] = "me.nivel_dificuldade = ?";
                $params[] = $filtros['nivel_dificuldade'];
            }
            
            if (!empty($where)) {
                $sql .= " WHERE " . implode(" AND ", $where);
            }
            
            $sql .= " ORDER BY me.modulo_id, me.ordem_apresentacao";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao listar materiais: " . $e->getMessage());
        }
    }
    
    public function getMaterialPorId($id) {
        try {
            $sql = "SELECT me.*, mc.nome as categoria_nome, tc.nome as tipo_conteudo_nome,
                    mo.nome as modulo_nome 
                    FROM materiais_educativos me
                    LEFT JOIN categorias_conteudo mc ON me.categoria_id = mc.id
                    LEFT JOIN tipos_conteudo tc ON me.tipo_conteudo_id = tc.id
                    LEFT JOIN modulos_educacionais mo ON me.modulo_id = mo.id
                    WHERE me.id = ?";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$id]);
            
            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao obter material: " . $e->getMessage());
        }
    }
    
    // Gerenciamento de Mídias
    public function adicionarMidia($material_id, $dados) {
        try {
            $sql = "INSERT INTO midias_conteudo 
                    (material_id, tipo_midia, url_arquivo, titulo, descricao, ordem_apresentacao) 
                    VALUES (?, ?, ?, ?, ?, ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $material_id,
                $dados['tipo_midia'],
                $dados['url_arquivo'],
                $dados['titulo'] ?? '',
                $dados['descricao'] ?? '',
                $dados['ordem_apresentacao'] ?? 0
            ]);
            
            return $this->db->lastInsertId();
        } catch (PDOException $e) {
            throw new Exception("Erro ao adicionar mídia: " . $e->getMessage());
        }
    }
    
    public function listarMidias($material_id) {
        try {
            $sql = "SELECT * FROM midias_conteudo 
                    WHERE material_id = ? 
                    ORDER BY ordem_apresentacao, id";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$material_id]);
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao listar mídias: " . $e->getMessage());
        }
    }
    
    // Gerenciamento de Tópicos
    public function adicionarTopico($material_id, $dados) {
        try {
            $sql = "INSERT INTO topicos_conteudo 
                    (material_id, titulo, descricao, ordem_topico) 
                    VALUES (?, ?, ?, ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $material_id,
                $dados['titulo'],
                $dados['descricao'] ?? '',
                $dados['ordem_topico'] ?? 1
            ]);
            
            return $this->db->lastInsertId();
        } catch (PDOException $e) {
            throw new Exception("Erro ao adicionar tópico: " . $e->getMessage());
        }
    }
    
    public function listarTopicos($material_id) {
        try {
            $sql = "SELECT * FROM topicos_conteudo 
                    WHERE material_id = ? 
                    ORDER BY ordem_topico, id";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$material_id]);
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao listar tópicos: " . $e->getMessage());
        }
    }
    
    // Gerenciamento de Exercícios Complementares
    public function criarExercicio($material_id, $dados) {
        try {
            $sql = "INSERT INTO exercicios_complementares 
                    (material_id, tipo_exercicio, titulo, descricao, instrucoes, 
                     dados_exercicio, peso_avaliacao, tempo_limite_segundos, tentativas_maximas) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $material_id,
                $dados['tipo_exercicio'],
                $dados['titulo'],
                $dados['descricao'] ?? '',
                $dados['instrucoes'] ?? '',
                $dados['dados_exercicio'] ?? '{}',
                $dados['peso_avaliacao'] ?? 1.0,
                $dados['tempo_limite_segundos'] ?? 300,
                $dados['tentativas_maximas'] ?? 3
            ]);
            
            return $this->db->lastInsertId();
        } catch (PDOException $e) {
            throw new Exception("Erro ao criar exercício: " . $e->getMessage());
        }
    }
    
    // Gerenciamento de Glossário
    public function criarTermoGlossario($dados) {
        try {
            $sql = "INSERT INTO glossario_termos 
                    (termo, definicao, modulo_id, exemplo, fonte) 
                    VALUES (?, ?, ?, ?, ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $dados['termo'],
                $dados['definicao'],
                $dados['modulo_id'] ?? null,
                $dados['exemplo'] ?? '',
                $dados['fonte'] ?? ''
            ]);
            
            return $this->db->lastInsertId();
        } catch (PDOException $e) {
            throw new Exception("Erro ao criar termo do glossário: " . $e->getMessage());
        }
    }
    
    public function buscarTermos($termo_busca = '', $modulo_id = null) {
        try {
            $sql = "SELECT gt.*, me.nome as modulo_nome 
                    FROM glossario_termos gt
                    LEFT JOIN modulos_educacionais me ON gt.modulo_id = me.id
                    WHERE gt.ativo = TRUE";
            
            $params = [];
            
            if (!empty($termo_busca)) {
                $sql .= " AND (gt.termo LIKE ? OR gt.definicao LIKE ?)";
                $params[] = "%$termo_busca%";
                $params[] = "%$termo_busca%";
            }
            
            if (!empty($modulo_id)) {
                $sql .= " AND gt.modulo_id = ?";
                $params[] = $modulo_id;
            }
            
            $sql .= " ORDER BY gt.termo, gt.utilizacao DESC";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao buscar termos: " . $e->getMessage());
        }
    }
    
    // Relatórios e Estatísticas
    public function getEstatisticasConteudo() {
        try {
            $sql = "SELECT 
                    COUNT(*) as total_materiais,
                    SUM(CASE WHEN status = 'publicado' THEN 1 ELSE 0 END) as publicados,
                    SUM(CASE WHEN status = 'rascunho' THEN 1 ELSE 0 END) as rascunhos,
                    SUM(CASE WHEN status = 'revisao' THEN 1 ELSE 0 END) as revisao,
                    SUM(duracao_estimada_minutos) as duracao_total,
                    COUNT(DISTINCT modulo_id) as modulos_com_conteudo
                    FROM materiais_educativos 
                    WHERE ativo = TRUE";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute();
            
            return $stmt->fetch(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao obter estatísticas: " . $e->getMessage());
        }
    }
    
    public function getProgressoUsuario($usuario_id, $modulo_id = null) {
        try {
            $sql = "SELECT me.*, pc.status as progresso_status, 
                    pc.progresso_percentual, pc.tempo_gasto_segundos,
                    pc.data_conclusao
                    FROM materiais_educativos me
                    LEFT JOIN progresso_conteudo pc ON me.id = pc.material_id 
                                       AND pc.usuario_id = ?
                    WHERE me.status = 'publicado' AND me.ativo = TRUE";
            
            $params = [$usuario_id];
            
            if ($modulo_id) {
                $sql .= " AND me.modulo_id = ?";
                $params[] = $modulo_id;
            }
            
            $sql .= " ORDER BY me.modulo_id, me.ordem_apresentacao";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao obter progresso: " . $e->getMessage());
        }
    }
    
    // Importação/Exportação
    public function exportarMaterial($material_id) {
        try {
            $material = $this->getMaterialPorId($material_id);
            $midias = $this->listarMidias($material_id);
            $topicos = $this->listarTopicos($material_id);
            $exercicios = $this->getExerciciosPorMaterial($material_id);
            
            $export_data = [
                'material' => $material,
                'midias' => $midias,
                'topicos' => $topicos,
                'exercicios' => $exercicios,
                'exportado_em' => date('Y-m-d H:i:s')
            ];
            
            return json_encode($export_data, JSON_PRETTY_PRINT);
        } catch (PDOException $e) {
            throw new Exception("Erro ao exportar material: " . $e->getMessage());
        }
    }
    
    public function importarQuestoes($modulo_id, $questoes_json) {
        try {
            $sql = "CALL importar_questoes_lote(?, ?)";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$modulo_id, $questoes_json]);
            
            return true;
        } catch (PDOException $e) {
            throw new Exception("Erro ao importar questões: " . $e->getMessage());
        }
    }
    
    private function getExerciciosPorMaterial($material_id) {
        try {
            $sql = "SELECT * FROM exercicios_complementares 
                    WHERE material_id = ? 
                    ORDER BY id";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$material_id]);
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao obter exercícios: " . $e->getMessage());
        }
    }
}

// Classe para Gerenciamento de Categorias e Tipos
class GerenciamentoCategorias {
    private $db;
    
    public function __construct($pdo) {
        $this->db = $pdo;
    }
    
    public function listarCategorias() {
        try {
            $sql = "SELECT * FROM categorias_conteudo WHERE ativo = TRUE ORDER BY nome";
            $stmt = $this->db->query($sql);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao listar categorias: " . $e->getMessage());
        }
    }
    
    public function listarTiposConteudo() {
        try {
            $sql = "SELECT * FROM tipos_conteudo WHERE ativo = TRUE ORDER BY nome";
            $stmt = $this->db->query($sql);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao listar tipos de conteúdo: " . $e->getMessage());
        }
    }
    
    public function listarModulos() {
        try {
            $sql = "SELECT * FROM modulos_educacionais WHERE ativo = TRUE ORDER BY ordem";
            $stmt = $this->db->query($sql);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro ao listar módulos: " . $e->getMessage());
        }
    }
}

// Classe para Sistema de Favoritos
class SistemaFavoritos {
    private $db;
    
    public function __construct($pdo) {
        $this->db = $pdo;
    }
    
    public function adicionarFavorito($usuario_id, $material_id) {
        try {
            $sql = "INSERT INTO favoritos_conteudo (usuario_id, material_id) VALUES (?, ?)";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$usuario_id, $material_id]);
            return true;
        } catch (PDOException $e) {
            if ($e->getCode() == 23000) { // Duplicate entry
                return true; // Já é favorito
            }
            throw new Exception("Erro ao adicionar favorito: " . $e->getMessage());
        }
    }
    
    public function removerFavorito($usuario_id, $material_id) {
        try {
            $sql = "DELETE FROM favoritos_conteudo WHERE usuario_id = ? AND material_id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$usuario_id, $material_id]);
            return true;
        } catch (PDOException $e) {
            throw new Exception("Erro ao remover favorito: " . $e->getMessage());
        }
    }
    
    public function listarFavoritos($usuario_id) {
        try {
            $sql = "SELECT me.*, mc.nome as categoria_nome, tc.nome as tipo_conteudo_nome,
                    mo.nome as modulo_nome, pc.progresso_percentual
                    FROM favoritos_conteudo fc
                    JOIN materiais_educativos me ON fc.material_id = me.id
                    LEFT JOIN categorias_conteudo mc ON me.categoria_id = mc.id
                    LEFT JOIN tipos_conteudo tc ON me.tipo_conteudo_id = tc.id
                    LEFT JOIN modulos_educacionais mo ON me.modulo_id = mo.id
                    LEFT JOIN progresso_conteudo pc ON me.id = pc.material_id 
                                                   AND pc.usuario_id = fc.usuario_id
                    WHERE fc.usuario_id = ? AND me.status = 'publicado'
                    ORDER BY fc.data_adicionado DESC";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$usuario_id]);
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            throw new Exception("Erro a listar favoritos: " . $e->getMessage());
        }
    }
}
?>