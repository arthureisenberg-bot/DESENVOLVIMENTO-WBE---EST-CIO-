<?php
/**
 * Conexão com o Banco de Dados MySQL utilizando PDO
 */

$host = 'localhost';
$dbname = 'aquaauto_db';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Erro na conexão com o banco de dados MySQL via PDO: ' . $e->getMessage()
    ]);
    exit;
}
?>
