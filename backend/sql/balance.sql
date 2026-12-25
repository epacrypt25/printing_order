-- Jalankan bagian ini jika tabel orders sudah dibuat sebelum fitur pembayaran.
ALTER TABLE orders
  ADD COLUMN payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
  ADD COLUMN payment_method VARCHAR(20) NULL,
  ADD COLUMN paid_at TIMESTAMP NULL,
  ADD COLUMN payment_reference VARCHAR(100) NULL;

CREATE TABLE saldo (
  id_saldo CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  id_users CHAR(36) NOT NULL UNIQUE,
  saldo DECIMAL(12, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_saldo_users FOREIGN KEY (id_users) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_saldo_non_negative CHECK (saldo >= 0)
);

CREATE TABLE saldo_topups (
  id_topup CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  id_users CHAR(36) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  payment_method VARCHAR(20) NOT NULL,
  payment_target VARCHAR(100) NULL,
  qris_data TEXT NULL,
  proof_url VARCHAR(500) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  reference_code VARCHAR(40) NOT NULL UNIQUE,
  reviewed_by CHAR(36) NULL,
  reviewed_at TIMESTAMP NULL,
  rejection_reason VARCHAR(255) NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_saldo_topups_users FOREIGN KEY (id_users) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_saldo_topups_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_saldo_topups_amount CHECK (amount > 0)
);

CREATE TABLE saldo_transactions (
  id_transaction CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  id_saldo CHAR(36) NOT NULL,
  id_users CHAR(36) NOT NULL,
  transaction_type VARCHAR(20) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  balance_before DECIMAL(12, 2) NOT NULL,
  balance_after DECIMAL(12, 2) NOT NULL,
  reference_type VARCHAR(30) NULL,
  reference_id CHAR(36) NULL,
  note VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_saldo_transactions_saldo FOREIGN KEY (id_saldo) REFERENCES saldo(id_saldo)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_saldo_transactions_users FOREIGN KEY (id_users) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE
);
