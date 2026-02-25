-- DATABASE SCHEMA FOR DDOS PROTECTION SYSTEM

CREATE DATABASE IF NOT EXISTS ddos_protection;
USE ddos_protection;

-- 1. Admin Users
CREATE TABLE admin_users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    role ENUM('admin', 'viewer') DEFAULT 'viewer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    INDEX idx_username (username)
) ENGINE=InnoDB;

-- 2. Attack Logs
CREATE TABLE attack_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attack_type ENUM('rate_limit', 'distributed', 'brute_force', 'anomaly', 'reputation') NOT NULL,
    source_ip VARCHAR(45) NOT NULL,
    target_endpoint VARCHAR(255),
    request_count INT DEFAULT 1,
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    blocked BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip (source_ip),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB;

-- 3. Blocked IPs
CREATE TABLE blocked_ips (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ip_address VARCHAR(45) NOT NULL,
    block_reason VARCHAR(255) NOT NULL,
    block_type ENUM('temporary', 'permanent') DEFAULT 'temporary',
    blocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_ip (ip_address)
) ENGINE=InnoDB;

-- 4. Login Attempts
CREATE TABLE login_attempts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ip_address VARCHAR(45) NOT NULL,
    username VARCHAR(100) NOT NULL,
    success BOOLEAN DEFAULT FALSE,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip (ip_address)
) ENGINE=InnoDB;

-- 5. Detection Events
CREATE TABLE detection_events (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    event_type VARCHAR(50) NOT NULL,
    event_data JSON,
    severity ENUM('info', 'warning', 'critical') DEFAULT 'info',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (event_type)
) ENGINE=InnoDB;

-- Insert default admin (password: admin123)
INSERT INTO admin_users (username, password_hash, email, role) VALUES
('admin', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpLHJ7.Gy', 'admin@local', 'admin');
