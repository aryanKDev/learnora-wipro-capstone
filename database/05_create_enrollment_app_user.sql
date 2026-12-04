-- ============================================================
-- Learnora Enrollment Service Restricted MySQL User Setup Script
-- Target Server: MySQL 8.4+ (127.0.0.1:3306)
--
-- Purpose:
--   Creates a dedicated least-privilege MySQL user for Enrollment Service
--   scoped strictly to learnora_enrollment_db.* using a MySQL-generated
--   random password (no hardcoded secret in this file).
--
-- Usage (run interactively as a privileged MySQL administrator):
--   & "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p -h 127.0.0.1 < database/05_create_enrollment_app_user.sql
--
-- IMPORTANT:
--   1. MySQL displays the generated random password ONCE in query output.
--      Copy it immediately; it is not stored in plaintext anywhere.
--   2. If 'learnora_enrollment_app'@'127.0.0.1' already exists, CREATE USER
--      will fail with ERROR 1396 and will NOT reset the existing password.
--      Inspect existing grants via:
--        SHOW GRANTS FOR 'learnora_enrollment_app'@'127.0.0.1';
--   3. This script never alters root, never drops users/databases, and
--      never grants global (*.*) privileges or DROP permissions.
--   4. Local MySQL only — do NOT run unchanged against TiDB Cloud Starter
--      (TiDB requires '<cluster_prefix>.<user>'@'%' and does not support
--      IDENTIFIED BY RANDOM PASSWORD; see DEPLOYMENT_FREE.md).
-- ============================================================

CREATE USER 'learnora_enrollment_app'@'127.0.0.1'
  IDENTIFIED BY RANDOM PASSWORD;

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX
  ON learnora_enrollment_db.*
  TO 'learnora_enrollment_app'@'127.0.0.1';

FLUSH PRIVILEGES;
