<?php
/**
 * API RESTful PHP para Comunicação AJAX e Operações CRUD (PDO)
 */

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    switch ($method) {
        case 'GET':
            $stmt = $pdo->query("SELECT * FROM produtos ORDER BY id DESC");
            $produtos = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $produtos]);
            break;

        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);

            if ($action === 'create' || empty($input['id'])) {
                $stmt = $pdo->prepare("INSERT INTO produtos (nome, categoria, preco, descricao) VALUES (:nome, :categoria, :preco, :descricao)");
                $stmt->execute([
                    ':nome' => $input['nome'],
                    ':categoria' => $input['categoria'],
                    ':preco' => $input['preco'],
                    ':descricao' => $input['descricao'] ?? ''
                ]);
                echo json_encode(['status' => 'success', 'message' => 'Serviço cadastrado com sucesso!', 'id' => $pdo->lastInsertId()]);
            } elseif ($action === 'update' || !empty($input['id'])) {
                $stmt = $pdo->prepare("UPDATE produtos SET nome = :nome, categoria = :categoria, preco = :preco, descricao = :descricao WHERE id = :id");
                $stmt->execute([
                    ':id' => $input['id'],
                    ':nome' => $input['nome'],
                    ':categoria' => $input['categoria'],
                    ':preco' => $input['preco'],
                    ':descricao' => $input['descricao'] ?? ''
                ]);
                echo json_encode(['status' => 'success', 'message' => 'Serviço atualizado com sucesso!']);
            }
            break;

        case 'DELETE':
            $input = json_decode(file_get_contents('php://input'), true);
            if (empty($input['id'])) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'ID não fornecido.']);
                exit;
            }
            $stmt = $pdo->prepare("DELETE FROM produtos WHERE id = :id");
            $stmt->execute([':id' => $input['id']]);
            echo json_encode(['status' => 'success', 'message' => 'Serviço excluído com sucesso!']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['status' => 'error', 'message' => 'Método não permitido.']);
            break;
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Erro no banco de dados: ' . $e->getMessage()]);
}
?>
