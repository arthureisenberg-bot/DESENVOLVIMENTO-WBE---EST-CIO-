-- Script de Criação da Base de Dados e Tabela para AquaAuto Detailing

CREATE DATABASE IF NOT EXISTS aquaauto_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aquaauto_db;

CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  descricao TEXT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO produtos (nome, categoria, preco, descricao) VALUES
('Lavagem Simples / Expressa', 'expressa', 45.00, 'Lavagem externa técnica com shampoo neutro, secagem de microfibra e pretinho nos pneus.'),
('Lavagem Completa com Cera', 'detalhada', 95.00, 'Limpeza externa detalhada, aspiração interna completa e aplicação de cera cristalizadora.'),
('Higienização Interna Profunda', 'higienizacao', 250.00, 'Limpeza de estofados, carpetes, teto e painéis com máquina extratora a quente.'),
('Polimento Comercial & Cera', 'detalhada', 320.00, 'Remoção de riscos superficiais, abrilhantamento e proteção de pintura por 6 meses.'),
('Lavagem de Motor & Oxisanitização', 'higienizacao', 120.00, 'Limpeza técnica do cofre do motor com verniz protetor e eliminação de odores no ar.');
