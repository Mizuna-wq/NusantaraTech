import { pool } from '../src/config/db.js';

async function columnExists(table, column) {
  const [cols] = await pool.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return cols.length > 0;
}

export async function runMigrations() {
  console.log('Memeriksa struktur database recruitment_db...');

  // 1. Tabel companies
  await pool.query(`
    CREATE TABLE IF NOT EXISTS companies (
      id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name        VARCHAR(150) NOT NULL,
      slug        VARCHAR(150) NOT NULL,
      email       VARCHAR(255) NOT NULL,
      phone       VARCHAR(20)  NOT NULL,
      address     TEXT NULL,
      description TEXT NULL,
      created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_companies_slug (slug)
    ) ENGINE=InnoDB;
  `);

  // 2. Periksa kolom company_id & role di tabel users
  const hasCompanyInUsers = await columnExists('users', 'company_id');
  if (!hasCompanyInUsers) {
    console.log('Menambahkan kolom company_id ke tabel users...');
    await pool.query(`ALTER TABLE users ADD COLUMN company_id INT UNSIGNED NULL AFTER role;`);
  }

  // Pastikan enum role mendukung 'candidate', 'hr', 'admin'
  try {
    await pool.query(`
      ALTER TABLE users MODIFY COLUMN role ENUM('candidate', 'hr', 'admin') NOT NULL DEFAULT 'candidate';
    `);
  } catch (err) {
    // Abaikan jika tidak diizinkan atau sudah sesuai
  }

  // 3. Periksa kolom company_id di tabel jobs
  const hasCompanyInJobs = await columnExists('jobs', 'company_id');
  if (!hasCompanyInJobs) {
    console.log('Menambahkan kolom company_id ke tabel jobs...');
    await pool.query(`ALTER TABLE jobs ADD COLUMN company_id INT UNSIGNED NOT NULL DEFAULT 1 AFTER employment_type;`);
  }

  // 4. Periksa kolom ekstraksi di candidate_profiles
  const hasExtractedSkills = await columnExists('candidate_profiles', 'extracted_skills');
  if (!hasExtractedSkills) {
    console.log('Menambahkan kolom extracted_skills ke candidate_profiles...');
    await pool.query(`ALTER TABLE candidate_profiles ADD COLUMN extracted_skills TEXT NULL;`);
  }

  const hasIjazah = await columnExists('candidate_profiles', 'ijazah');
  if (!hasIjazah) {
    await pool.query(`ALTER TABLE candidate_profiles ADD COLUMN ijazah TEXT NULL;`);
  }

  const hasSertifikat = await columnExists('candidate_profiles', 'sertifikat');
  if (!hasSertifikat) {
    await pool.query(`ALTER TABLE candidate_profiles ADD COLUMN sertifikat TEXT NULL;`);
  }

  // 5. Periksa kolom AI screening di tabel applications
  const hasAiScreening = await columnExists('applications', 'ai_screening');
  if (!hasAiScreening) {
    console.log('Menambahkan kolom ai_screening ke tabel applications...');
    await pool.query(`ALTER TABLE applications ADD COLUMN ai_screening JSON NULL;`);
  }

  const hasAiScreenedAt = await columnExists('applications', 'ai_screened_at');
  if (!hasAiScreenedAt) {
    await pool.query(`ALTER TABLE applications ADD COLUMN ai_screened_at TIMESTAMP NULL;`);
  }

  console.log('Struktur database sudah siap.');
}

// Jika dijalankan langsung: node database/migrate.js
if (process.argv[1] && process.argv[1].endsWith('migrate.js')) {
  runMigrations()
    .then(() => {
      console.log('Migrasi selesai.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Migrasi gagal:', err.message);
      process.exit(1);
    })
    .finally(() => pool.end());
}
