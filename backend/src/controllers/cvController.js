import fs from 'fs/promises';
import path from 'path';
import { pool } from '../config/db.js';
import { BACKEND_ROOT, IJAZAH_DIR } from '../config/paths.js';
import { AppError } from '../utils/AppError.js';
import { success } from '../utils/response.js';
import { extractPdfText } from '../services/cvService.js';
import { extractSkills, extractIjazah, extractSertifikat } from '../services/recommendationService.js';
import { screenApplication, extractTextFromFile } from '../services/geminiService.js';

// Kolom yang aman dikirim ke frontend (tanpa lokasi file di server)
const PUBLIC_COLUMNS = 'c.id, c.original_filename, c.mime_type, c.file_size, c.uploaded_at';

async function getProfileId(userId) {
  const [rows] = await pool.query('SELECT id FROM candidate_profiles WHERE user_id = ?', [userId]);
  if (rows.length === 0) throw new AppError('Profil kandidat tidak ditemukan', 404);
  return rows[0].id;
}

// Hapus CV lama yang sudah tidak aktif dan tidak dipakai oleh lamaran mana pun.
// CV yang sudah dipakai melamar tetap disimpan agar HR masih bisa membukanya.
async function removeUnusedCvs(profileId) {
  const [rows] = await pool.query(
    `SELECT id, file_path FROM cv_files
     WHERE candidate_profile_id = ? AND is_current = 0
       AND id NOT IN (SELECT cv_file_id FROM applications)`,
    [profileId]
  );
  for (const row of rows) {
    await pool.query('DELETE FROM cv_files WHERE id = ?', [row.id]);
    await fs.unlink(path.join(BACKEND_ROOT, row.file_path)).catch(() => {});
  }
}

// Nama asli file dibersihkan dari karakter berbahaya sebelum disimpan ke database
function cleanOriginalName(name) {
  const decoded = Buffer.from(name, 'latin1').toString('utf8');
  return path
    .basename(decoded)
    .replace(/[^\p{L}\p{N}.\\-_() ]/gu, '_')
    .slice(0, 150);
}

// Ekstraksi data dari file PDF CV, lalu simpan ke profil kandidat.
async function saveExtractedFromCv(profileId, extracted) {
  if (!extracted) return;
  await pool.query(
    `UPDATE candidate_profiles
     SET extracted_skills = ?, ijazah = ?, sertifikat = ?
     WHERE id = ?`,
    [JSON.stringify(extracted.skills || []), extracted.ijazah || null, extracted.sertifikat || null, profileId]
  );
}

export async function getMyCv(req, res) {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}
     FROM cv_files c JOIN candidate_profiles p ON p.id = c.candidate_profile_id
     WHERE p.user_id = ? AND c.is_current = 1
     ORDER BY c.id DESC LIMIT 1`,
    [req.user.id]
  );
  success(res, 'CV saat ini', { cv: rows[0] || null });
}

export async function uploadCv(req, res) {
  if (!req.file) throw new AppError('Pilih file CV terlebih dahulu (PDF, DOC, atau DOCX)', 400);

  try {
    const profileId = await getProfileId(req.user.id);

    const cvId = await pool.query(
      `INSERT INTO cv_files (candidate_profile_id, original_filename, stored_filename,
         file_path, mime_type, file_size, is_current)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        profileId,
        cleanOriginalName(req.file.originalname),
        req.file.filename,
        `uploads/cv/${req.file.filename}`,
        req.file.mimetype,
        req.file.size,
      ]
    );

    if (req.file.buffer && req.file.mimetype === 'application/pdf') {
      try {
        const extractedText = extractPdfText(req.file.buffer);
        const cleanText = extractedText.replace(/\s+/g, ' ').trim().toLowerCase();
        await saveExtractedFromCv(
          profileId,
          {
            skills: extractSkills(cleanText),
            ijazah: extractIjazah(cleanText),
            sertifikat: extractSertifikat(cleanText),
          }
        );
      } catch (parseErr) {
        console.error('Gagal membaca isi PDF:', parseErr.message);
      }
    }

    await removeUnusedCvs(profileId);

    const [rows] = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM cv_files c WHERE c.id = ?`, [cvId]);
    success(res, 'CV berhasil diunggah', { cv: rows[0] }, 201);
  } catch (err) {
    // Jika gagal menyimpan ke database, file yang sudah terunggah ikut dihapus
    await fs.unlink(req.file.path).catch(() => {});
    throw err;
  }
}

export async function deleteCv(req, res) {
  const [rows] = await pool.query(
    `SELECT c.id, c.file_path, c.candidate_profile_id,
       EXISTS(SELECT 1 FROM applications a WHERE a.cv_file_id = c.id) AS in_use
     FROM cv_files c JOIN candidate_profiles p ON p.id = c.candidate_profile_id
     WHERE c.id = ? AND p.user_id = ?`,
    [req.params.id, req.user.id]
  );
  const cv = rows[0];
  if (!cv) throw new AppError('CV tidak ditemukan', 404);

  if (cv.in_use) {
    // Sudah dipakai melamar: hanya dinonaktifkan, file tetap ada untuk HR
    await pool.query('UPDATE cv_files SET is_current = 0 WHERE id = ?', [cv.id]);
  } else {
    await pool.query('DELETE FROM cv_files WHERE id = ?', [cv.id]);
    await fs.unlink(path.join(BACKEND_ROOT, cv.file_path)).catch(() => {});
  }
  success(res, 'CV berhasil dihapus');
}

// Kandidat boleh mengunduh CV miliknya. HR hanya boleh mengunduh CV yang dipakai untuk melamar.
export async function downloadCv(req, res, next) {
  const params = [req.params.id];
  let sql;

  if (req.user.role === 'admin') {
    sql = `SELECT c.* FROM cv_files c
           WHERE c.id = ? AND EXISTS(SELECT 1 FROM applications a WHERE a.cv_file_id = c.id)
             AND EXISTS (SELECT 1 FROM applications a2 JOIN jobs j ON j.id = a2.job_id
                         WHERE a2.cv_file_id = c.id AND j.company_id = ?)`;
    params.push(req.user.company_id);
  } else {
    sql = `SELECT c.* FROM cv_files c JOIN candidate_profiles p ON p.id = c.candidate_profile_id
           WHERE c.id = ? AND p.user_id = ?`;
    params.push(req.user.id);
  }

  const [rows] = await pool.query(sql, params);
  const cv = rows[0];
  if (!cv) throw new AppError('CV tidak ditemukan', 404);

  res.download(path.join(BACKEND_ROOT, cv.file_path), cv.original_filename, (err) => {
    if (err && !res.headersSent) next(new AppError('File CV tidak ditemukan di server', 404));
  });
}

// Data ekstraksi dari CV aktif kandidat (skill, ijazah, sertifikat)
export async function getExtract(req, res) {
  const [rows] = await pool.query(
    `SELECT c.id, c.original_filename, c.mime_type, c.file_size, c.uploaded_at,
       p.extracted_skills, p.ijazah, p.sertifikat
     FROM cv_files c
     JOIN candidate_profiles p ON p.id = c.candidate_profile_id
     WHERE p.user_id = ? AND c.is_current = 1
     ORDER BY c.id DESC LIMIT 1`,
    [req.user.id]
  );
  const cv = rows[0];
  if (!cv) throw new AppError('CV tidak ditemukan', 404);

  const extracted = cv.extracted_skills ? JSON.parse(cv.extracted_skills || '[]') : [];
  success(res, 'Data ekstraksi CV', {
    cv: {
      id: cv.id,
      original_filename: cv.original_filename,
      mime_type: cv.mime_type,
      file_size: cv.file_size,
      uploaded_at: cv.uploaded_at,
    },
    skills: extracted.skills || [],
    ijazah: extracted.ijazah || null,
    sertifikat: extracted.sertifikat || null,
  });
}

// AI Screening: Screen CV against a specific job
export async function screenCvForJob(req, res) {
  const { jobId } = req.body;
  if (!jobId) throw new AppError('Job ID diperlukan', 400);

  // Get candidate's current CV
  const [cvRows] = await pool.query(
    `SELECT c.id, c.original_filename, c.mime_type, c.file_path,
       p.extracted_skills, p.ijazah, p.sertifikat
     FROM cv_files c
     JOIN candidate_profiles p ON p.id = c.candidate_profile_id
     WHERE p.user_id = ? AND c.is_current = 1
     ORDER BY c.id DESC LIMIT 1`,
    [req.user.id]
  );
  const cv = cvRows[0];
  if (!cv) throw new AppError('CV tidak ditemukan. Unggah CV terlebih dahulu.', 404);

  // Get job details
  const [jobRows] = await pool.query(
    `SELECT id, title, department, description, responsibilities, qualifications, employment_type, location
     FROM jobs WHERE id = ? AND status = 'published'`,
    [jobId]
  );
  const job = jobRows[0];
  if (!job) throw new AppError('Lowongan tidak ditemukan', 404);

  try {
    // Extract text from CV file
    const fs = await import('fs/promises');
    const cvBuffer = await fs.readFile(cv.file_path);
    const cvBase64 = cvBuffer.toString('base64');

    const cvText = await extractTextFromFile(cvBase64, cv.mime_type);

    // Get ijazah text if available (from extracted data or upload)
    const ijazahText = cv.ijazah || null;

    // Run AI screening
    const screening = await screenApplication({
      cvText,
      ijazahText,
      jobData: job,
    });

    // Save screening result to application if exists
    const [appRows] = await pool.query(
      `SELECT id FROM applications WHERE user_id = ? AND job_id = ?`,
      [req.user.id, jobId]
    );

    if (appRows.length > 0) {
      const appId = appRows[0].id;
      await pool.query(
        `UPDATE applications SET ai_screening = ?, ai_screened_at = ? WHERE id = ?`,
        [JSON.stringify(screening), new Date(), appId]
      );
    }

    success(res, 'Screening CV selesai', {
      job: { id: job.id, title: job.title },
      screening: {
        combinedScore: screening.combinedScore,
        passed: screening.passed,
        autoReject: screening.autoReject,
        recommendation: screening.recommendation,
        cv: screening.cv,
        ijazah: screening.ijazah,
        screenedAt: screening.screenedAt,
      },
    });
  } catch (err) {
    console.error('AI Screening error:', err);
    throw new AppError(`Screening gagal: ${err.message}`, 500);
  }
}

// Upload ijazah (diploma/certificate)
export async function uploadIjazah(req, res) {
  if (!req.file) throw new AppError('Pilih file ijazah terlebih dahulu (PDF, JPG, atau PNG)', 400);

  try {
    const profileId = await getProfileId(req.user.id);

    const [cvRows] = await pool.query(
      `SELECT c.id, c.file_path FROM cv_files c
       JOIN candidate_profiles p ON p.id = c.candidate_profile_id
       WHERE p.id = ? AND c.is_current = 1 ORDER BY c.id DESC LIMIT 1`,
      [profileId]
    );

    // Store ijazah path in candidate profile
    await pool.query(
      `UPDATE candidate_profiles SET ijazah = ? WHERE id = ?`,
      [`uploads/ijazah/${req.file.filename}`, profileId]
    );

    // If there's an active application, trigger AI screening for it
    const [appRows] = await pool.query(
      `SELECT a.id, a.job_id FROM applications a
       WHERE a.user_id = ? AND a.status IN ('submitted', 'screening')
       ORDER BY a.created_at DESC LIMIT 1`,
      [req.user.id]
    );

    if (appRows.length > 0) {
      // Re-screen with new ijazah
      const latestApp = appRows[0];
      const [jobRows] = await pool.query(
        `SELECT id, title, department, description, responsibilities, qualifications, employment_type, location
         FROM jobs WHERE id = ? AND status = 'published'`,
        [latestApp.job_id]
      );
      const job = jobRows[0];

      if (job) {
        // Get CV text
        const [cvData] = await pool.query(
          `SELECT c.file_path, c.mime_type FROM cv_files c
           JOIN candidate_profiles p ON p.id = c.candidate_profile_id
           WHERE p.id = ? AND c.is_current = 1 ORDER BY c.id DESC LIMIT 1`,
          [profileId]
        );

        if (cvData.length > 0) {
          const cvFile = cvData[0];
          const fs = await import('fs/promises');
          const cvBuffer = await fs.readFile(cvFile.file_path);
          const cvBase64 = cvBuffer.toString('base64');

          const cvText = await extractTextFromFile(cvBase64, cvFile.mime_type);
          const ijazahText = `uploads/ijazah/${req.file.filename}`;

          const screening = await screenApplication({
            cvText,
            ijazahText,
            jobData: job,
          });

          await pool.query(
            `UPDATE applications SET ai_screening = ?, ai_screened_at = ? WHERE id = ?`,
            [JSON.stringify(screening), new Date(), latestApp.id]
          );
        }
      }
    }

    success(res, 'Ijazah berhasil diunggah', {
      ijazah: { filename: req.file.filename, path: `uploads/ijazah/${req.file.filename}` }
    }, 201);
  } catch (err) {
    await fs.unlink(req.file.path).catch(() => {});
    throw err;
  }
}
