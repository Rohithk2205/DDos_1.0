-- DDoS Protection System Database Schema

CREATE DATABASE IF NOT EXISTS ddos_protection;
USE ddos_protection;

-- Attack logs table
CREATE TABLE IF NOT EXISTS attack_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(45) NOT NULL,
    attack_type ENUM('RATE_LIMIT', 'TOKEN_DEPLETED', 'LOW_REPUTATION', 'BRUTE_FORCE', 'DISTRIBUTED') NOT NULL,
    severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
    details JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip (ip_address),
    INDEX idx_type (attack_type),
    INDEX idx_created (created_at)
);

-- Blocked IP history table
CREATE TABLE IF NOT EXISTS blocked_ips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(45) NOT NULL UNIQUE,
    reputation_score INT DEFAULT 100,
    violations_count INT DEFAULT 0,
    failed_logins_count INT DEFAULT 0,
    token_depletions_count INT DEFAULT 0,
    blocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unblocked_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_ip (ip_address),
    INDEX idx_active (is_active)
);

-- Login attempts table
CREATE TABLE IF NOT EXISTS login_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(45) NOT NULL,
    username VARCHAR(255),
    success BOOLEAN DEFAULT FALSE,
    attempt_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip (ip_address),
    INDEX idx_time (attempt_time)
);

-- Detection events table
CREATE TABLE IF NOT EXISTS detection_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_type VARCHAR(50) NOT NULL,
    event_data JSON,
    rps INT,
    unique_ips INT,
    blocked_ips INT,
    emergency_mode BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (event_type),
    INDEX idx_created (created_at)
);

-- System metrics table (for historical analysis)
CREATE TABLE IF NOT EXISTS system_metrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rps INT NOT NULL,
    active_ips INT NOT NULL,
    blocked_ips INT NOT NULL,
    emergency_mode BOOLEAN DEFAULT FALSE,
    avg_reputation_score DECIMAL(5,2),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_recorded (recorded_at)
);

-- Whitelist table
CREATE TABLE IF NOT EXISTS whitelist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(45) NOT NULL UNIQUE,
    description VARCHAR(255),
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip (ip_address)
);

-- Insert some sample whitelisted IPs
INSERT IGNORE INTO whitelist (ip_address, description) VALUES
('127.0.0.1', 'Localhost'),
('::1', 'IPv6 Localhost');
