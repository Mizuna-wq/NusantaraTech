// Seed database untuk Talentry Recruitment Platform - Multi-tenant job platform
// Jalankan dari folder backend: npm run seed
import bcrypt from 'bcrypt';
import { pool } from '../src/config/db.js';
import { runMigrations } from './migrate.js';

const adminEmail = process.env.ADMIN_EMAIL || 'admin@talentry.id';
const adminPassword = process.env.ADMIN_PASSWORD || 'Admin12345';

// Contoh perusahaan (pihak ketiga) yang terdaftar di platform Talentry.
const companies = [
  {
    name: 'DataVision Solutions',
    slug: 'datavision',
    email: 'hr@datavision.id',
    phone: '081200000001',
    address: 'Jl. Merdeka No. 45, Jakarta Pusat, DKI Jakarta 10111',
    description: 'Perusahaan data science dan analisis bisnis yang membuka lowongan Data Scientist, Data Analyst, dan Business Analyst.',
  },
  {
    name: 'FinTech Synergy',
    slug: 'fintechsynergy',
    email: 'hr@fintechsynergy.id',
    phone: '081200000002',
    address: 'Gedung Prisma, Lantai 8, Jalan Sudirman No. 12, Jakarta Pusat, DKI Jakarta',
    description: 'Perusahaan fintech dan konsultasi keuangan yang membuka lowongan IT Finance Consultant, Financial Analyst, dan Business Analyst.',
  },
  {
    name: 'Innovate Labs',
    slug: 'innovatelabs',
    email: 'hr@innovatelabs.id',
    phone: '081200000003',
    address: 'Jl. Setiabudi No. 88, Bandung, Jawa Barat 12790',
    description: 'Perusahaan teknologi inovasi yang membuka lowongan Data Scientist, Business Analyst, dan IT Finance Consultant.',
  },
];

// Job definitions for IT Finance Consulting
const itFinanceConsultingJobs = [
  {
    title: 'IT Finance Consultant',
    department: 'Finance & IT',
    location: 'Jakarta',
    employment_type: 'full_time',
    salary_min: 12000000,
    salary_max: 18000000,
    description:
      'Anda akan membantu mengintegrasikan teknologi finansial dengan sistem perusahaan untuk optimasi proses keuangan.',
    responsibilities:
      'Menganalisis kebutuhan sistem keuangan dan teknologi\nMerancang solusi integrasi antara sistem ERP dan tools keuangan\nBekerja sama dengan tim IT dan finance\nMembuat dokumentasi proses bisnis dan teknis',
    qualifications:
      'Pengalaman minimal 2 tahun di bidang IT Finance atau Financial Technology\nPengalaman dengan ERP seperti SAP atau Oracle\nMemahami konsep keuangan dasar dan reporting\nKemampuan analisis kuantitatif',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nTunjangan transportasi\nCuti tahunan 15 hari\nBonus performa tahunan',
  },
  {
    title: 'Financial Systems Analyst',
    department: 'Finance & IT',
    location: 'Jakarta',
    employment_type: 'full_time',
    salary_min: 10000000,
    salary_max: 14000000,
    description:
      'Analisis dan pengembangan sistem keuangan untuk mendukung operasional perusahaan.',
    responsibilities:
      'Analisis kebutuhan sistem keuangan\nMembuat spesifikasi program akuntansi\nBekerja sama dengan vendor software\nMembantu implementation sistem baru',
    qualifications:
      'Pendidikan minimal S1 Teknik Informatika atau Manajemen Keuangan\nPengalaman dengan database MySQL/PostgreSQL\nKemampuan scripting untuk automasi proses\n pengalaman dengan tools keuangan',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nTunjangan internet\nPelatihan profesi teknisi',
  },
  {
    title: 'Business Analyst - Finance',
    department: 'Finance & IT',
    location: 'Jakarta',
    employment_type: 'full_time',
    salary_min: 9000000,
    salary_max: 13000000,
    description:
      'Menganalisis proses bisnis dan teknologi untuk perbaikan proses keuangan perusahaan.',
    responsibilities:
      'Mengumpulkan dan menganalisis kebutuhan bisnis\nMembuat dokumen proses dan alur kerja\nMengkoordinasi antara tim IT dan finance\nMenyusun laporan analisis dan rekomendasi',
    qualifications:
      'Pengalaman minimal 2 tahun sebagai Business Analyst\nPengetahuan dasar tentang proses keuangan perusahaan\nKemampuan membuat dokumen use case\nKomunikasi yang baik',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nCuti tahunan 12 hari',
  },
];

// Job definitions for business analyst
const businessAnalystJobs = [
  {
    title: 'Business Analyst',
    department: 'Business Development',
    location: 'Bandung',
    employment_type: 'full_time',
    salary_min: 8000000,
    salary_max: 12000000,
    description:
      'Anda akan menganalisis proses bisnis dan teknologi untuk mendukung pertumbuhan perusahaan.',
    responsibilities:
      'Mengumpulkan dan menganalisis kebutuhan bisnis\nMembuat dokumen proses dan alur kerja\nMengkoordinasi antara tim teknis dan non-teknis\nMenyusun laporan analisis dan rekomendasi',
    qualifications:
      'Pengalaman minimal 2 tahun sebagai Business Analyst\nPengalaman dengan metodologi agile\nKemampuan membuat diagram alur dan use case\nKomunikasi yang baik',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nTunjangan perangkat kerja\nCuti tahunan 12 hari',
  },
  {
    title: 'Senior Business Analyst',
    department: 'Business Development',
    location: 'Bandung',
    employment_type: 'full_time',
    salary_min: 12000000,
    salary_max: 18000000,
    description:
      'Memimpin proyek analisis bisnis untuk inisiatif transformasi digital perusahaan.',
    responsibilities:
      'Memimpin tim analisis untuk proyek besar\nMengatasi tantangan bisnis kompleks\nMembuat strategi improvement process\nMentor junior analyst',
    qualifications:
      'Pengalaman minimal 5 tahun sebagai Business Analyst\nPengalaman dengan proyek digital transformation\nKemampuan manajemen proyek\nPengalaman dengan tools seperti Jira, Confluence',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nBudget pelatihan tahunan\nBonus performa',
  },
  {
    title: 'Product Analyst',
    department: 'Product Management',
    location: 'Bandung',
    employment_type: 'full_time',
    salary_min: 9000000,
    salary_max: 14000000,
    description:
      'Menganalisis data pengguna dan fitur produk untuk mengoptimalkan pengalaman pengguna.',
    responsibilities:
      'Analisis data pengguna dan behavior\nMembuat insight untuk tim produk\nMenguji hipotesis fitur baru\nMenyusun laporan KPI produk',
    qualifications:
      'Pengalaman dengan analisis data dan BI tools\nPengetahuan dasar tentang UX dan product management\nKemampuan SQL dan excel\nPengalaman dengan tools Google Analytics',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nCuti tahunan 12 hari\nBudget pelatihan',
  },
];

// Job definitions for data science
const dataScienceJobs = [
  {
    title: 'Data Scientist',
    department: 'Data Science',
    location: 'Surabaya',
    employment_type: 'full_time',
    salary_min: 15000000,
    salary_max: 25000000,
    description:
      'Anda akan mengembangkan model machine learning untuk mendukung keputusan bisnis perusahaan.',
    responsibilities:
      'Mengembangkan model machine learning untuk berbagai use case\nMelakukan eksplorasi dan analisis data\nMembuat visualisasi hasil analisis\nBekerja sama dengan tim produk untuk implementasi',
    qualifications:
      'Pengalaman minimal 2 tahun sebagai Data Scientist\nPengalaman dengan Python dan libraries seperti sklearn, pandas\nPengalaman dengan SQL dan database\nPengetahuan dasar tentang machine learning',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nBudget komputer profesi\nCuti tahunan 15 hari',
  },
  {
    title: 'Machine Learning Engineer',
    department: 'Data Science',
    location: 'Surabaya',
    employment_type: 'full_time',
    salary_min: 14000000,
    salary_max: 22000000,
    description:
      'Mengembangkan dan memelihara sistem machine learning yang dapat diproduksi.',
    responsibilities:
      'Mengembangkan pipeline data dan training model\nMengoptimalkan performa model produksi\nBekerja sama dengan tim backend untuk deployment\nMemantau dan memperbaiki model yang berjalan',
    qualifications:
      'Pengalaman minimal 2 tahun dengan ML engineering\nPengalaman dengan TensorFlow, PyTorch, atau similar\nPengalaman dengan cloud platforms (AWS, GCP, Azure)\nPengetahuan tentang MLOps',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nBudget pelatihan teknis\nRemote work option',
  },
  {
    title: 'Data Analyst',
    department: 'Data Science',
    location: 'Surabaya',
    employment_type: 'full_time',
    salary_min: 8000000,
    salary_max: 12000000,
    description:
      'Menganalisis data bisnis untuk menghasilkan insight yang dapat ditindaklanjuti.',
    responsibilities:
      'Mengumpulkan dan membersihkan data dari berbagai sumber\nMembuat laporan dan dashboard visualisasi\nMenganalisis data untuk mendukung keputusan bisnis\nMenjaga kualitas data',
    qualifications:
      'Pengalaman minimal 2 tahun sebagai Data Analyst\nPengalaman dengan SQL dan excel\nPengalaman dengan tools visualisasi seperti Power BI atau Tableau\nAnalisis kuantitatif yang kuat',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nCuti tahunan 12 hari\nBudget pelatihan',
  },
  {
    title: 'Data Engineer',
    department: 'Data Science',
    location: 'Surabaya',
    employment_type: 'full_time',
    salary_min: 12000000,
    salary_max: 18000000,
    description:
      'Membangun dan memelihara infrastruktur data untuk proses analisis.',
    responsibilities:
      'Membangun dan mengelola pipeline data ETL\nMengelola data warehouse dan sistem penyimpanan\nOptimasi performa query dan data processing\nKolaborasi dengan tim data science',
    qualifications:
      'Pengalaman minimal 3 tahun dengan data engineering\nPengalaman dengan Apache Airflow, DBT, atau similar\nPengalaman dengan cloud data services\nPengetahuan tentang big data technologies',
    benefits: 'BPJS Kesehatan dan Ketenagakerjaan\nBudget komputer profesi\nCuti tahunan 15 hari',
  },
];

// Candidate profiles with ijazah and sertifikat info
const candidateProfiles = [
  {
    full_name: 'Ahmad Rizky Pratama',
    email: 'rizky.pratama@email.com',
    phone: '081234567890',
    company_job: 'DataVision Solutions',
    address: 'Jl. Mawar No. 12, Jakarta Selatan',
    city: 'Jakarta',
    education: 'S1 Ilmu Komputer, Universitas Indonesia',
    skills: 'Python, SQL, Machine Learning, Pandas, Scikit-learn',
    ijazah: 'Ijazah S1 Ilmu Komputer - Universitas Indonesia, No: D2020001, Tanggal: 15 Januari 2020',
    sertifikat: 'Google Cloud Certified - Professional Data Engineer, AWS Certified Data Analytics Specialty, Machine Learning Certification - Coursera',
  },
  {
    full_name: 'Siti Nurhaliza',
    email: 'siti.nhaliza@email.com',
    phone: '081234567891',
    company_job: 'FinTech Synergy',
    address: 'Jl. Merdeka No. 5, Bandung',
    city: 'Bandung',
    education: 'S1 Manajemen Keuangan, Universitas Padjadjaran',
    skills: 'Financial Analysis, ERP, SAP, SQL, Excel',
    ijazah: 'Ijazah S1 Manajemen Keuangan - Universitas Padjadjaran, No: F2019005, Tanggal: 10 Juli 2019',
    sertifikat: 'Certified Financial Analyst - CFA Institute Level 1 Passed, SAP FICO Certification, ITIL Foundation Certificate',
  },
  {
    full_name: 'Budi Santoso',
    email: 'budi.santoso@email.com',
    phone: '081234567892',
    company_job: 'Innovate Labs',
    address: 'Jl. Cibadak No. 88, Bandung',
    city: 'Bandung',
    education: 'S1 Teknik Informatika, Institut Teknologi Bandung',
    skills: 'Data Analysis, Business Process, Agile, JIRA, Confluence',
    ijazah: 'Ijazah S1 Teknik Informatika - Institut Teknologi Bandung, No: ITB-2018-007, Tanggal: 20 Agustus 2018',
    sertifikat: 'Certified Business Analysis Professional - CBAP, Agile Certified Practitioner - PMI, SQL Certification - Oracle',
  },
  {
    full_name: 'Dewi Lestari',
    email: 'dewi.lestari@email.com',
    phone: '081234567893',
    company_job: 'DataVision Solutions',
    address: 'Jl. Sudirman No. 20, Surabaya',
    city: 'Surabaya',
    education: 'S1 Statistik, Universitas Airlangga',
    skills: 'R, Python, SQL, Data Visualization, Tableau',
    ijazah: 'Ijazah S1 Statistik - Universitas Airlangga, No: UA-STAT-2017-003, Tanggal: 28 Juni 2017',
    sertifikat: 'Data Science Certification - IBM, Tableau Desktop Specialist, R Programming Certification',
  },
  {
    full_name: 'Andi Wijaya',
    email: 'andiwijaya@email.com',
    phone: '081234567894',
    company_job: 'FinTech Synergy',
    address: 'Jl. Senen No. 45, Jakarta Pusat',
    city: 'Jakarta',
    education: 'S1 Sistem Informasi, Universitas Indonesia',
    skills: 'Business Analysis, Requirements Gathering, UAS, BPMN, Visio',
    ijazah: 'Ijazah S1 Sistem Informasi - Universitas Indonesia, No: UI-2019-012, Tanggal: 3 Maret 2019',
    sertifikat: 'Certified Business Analyst - IIBA, BPMN Certification, Excel for Business Analysis',
  },
  {
    full_name: 'Rina Maya Sari',
    email: 'rina.maya@email.com',
    phone: '081234567895',
    company_job: 'Innovate Labs',
    address: 'Jl. Setiabudi No. 15, Bandung',
    city: 'Bandung',
    education: 'S1 Ilmu Komputer, Universitas Diponegoro',
    skills: 'Machine Learning, Python, Deep Learning, TensorFlow, PyTorch',
    ijazah: 'Ijazah S1 Ilmu Komputer - Universitas Diponegoro, No: UNDIP-2020-008, Tanggal: 30 September 2020',
    sertifikat: 'Deep Learning Specialization - Coursera, TensorFlow Developer Certificate, AWS Machine Learning Specialty',
  },
];

async function createCompanies() {
  // Drop existing companies to start fresh with new seed data
  await pool.query('DELETE FROM companies');
  console.log('Membersihkan data perusahaan lama.');

  const result = [];
  for (const c of companies) {
    const [res] = await pool.query(
      'INSERT INTO companies (name, slug, email, phone, address, description) VALUES (?, ?, ?, ?, ?, ?)',
      [c.name, c.slug, c.email, c.phone, c.address, c.description]
    );
    result.push({ id: res.insertId, ...c });
  }
  console.log(`${result.length} perusahaan dibuat.`);
  return result;
}

async function ensureAdminUser() {
  const hash = await bcrypt.hash(adminPassword, 10);

  // Delete any existing admin user
  await pool.query('DELETE FROM users WHERE role = "admin"');

  const [res] = await pool.query(
    'INSERT INTO users (full_name, email, phone, password_hash, role, company_id) VALUES (?, ?, ?, ?, "admin", NULL)',
    ['Tim Pengelola Platform Talentry', adminEmail, '081200000099', hash]
  );
  return res.insertId;
}

async function ensureHrUser(company) {
  const email = `hr@${company.slug}.id`;
  const hash = await bcrypt.hash('Admin12345', 10);

  // Delete any existing HR user with this email from old seed
  await pool.query('DELETE FROM users WHERE email = ?', [email]);

  const [res] = await pool.query(
    'INSERT INTO users (full_name, email, phone, password_hash, role, company_id) VALUES (?, ?, ?, ?, "hr", ?)',
    [`HR ${company.name}`, email, '081200000000', hash, company.id]
  );
  return res.insertId;
}

async function seedCandidateProfiles(companies) {
  // Remove existing candidates to start fresh
  const [existing] = await pool.query('SELECT user_id FROM candidate_profiles');
  if (existing.length > 0) {
    console.log('Membersihkan data kandidat lama...');
    await pool.query('DELETE FROM candidate_profiles');
    await pool.query('DELETE FROM users WHERE role = "candidate"');
  }

  for (const profile of candidateProfiles) {
    // Find matching company
    const company = companies.find(c => c.name === profile.company_job);

    // Create user for candidate
    const hash = await bcrypt.hash('Candidate123', 10);
    const [userRes] = await pool.query(
      'INSERT INTO users (full_name, email, phone, password_hash, role, company_id) VALUES (?, ?, ?, ?, "candidate", ?)',
      [profile.full_name, profile.email, profile.phone, hash, company.id]
    );

    // Create candidate profile
    await pool.query(
      'INSERT INTO candidate_profiles (user_id, address, city, education, skills, ijazah, sertifikat) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userRes.insertId, profile.address, profile.city, profile.education, profile.skills, profile.ijazah, profile.sertifikat]
    );
  }
  console.log(`${candidateProfiles.length} candidate profiles dibuat.`);
}

async function seedJobs(companies) {
  // Remove existing jobs to start fresh
  const [oldJobs] = await pool.query('SELECT COUNT(*) AS total FROM jobs');
  if (oldJobs[0].total > 0) {
    console.log('Membersihkan lowongan lama...');
    await pool.query('DELETE FROM jobs');
    await pool.query('DELETE FROM applications');
    await pool.query('DELETE FROM application_status_history');
  }

  const deadline = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

  // Map companies to their job types
  const companyJobs = [
    { company: companies[0], jobs: [...itFinanceConsultingJobs, ...businessAnalystJobs] }, // DataVision Solutions
    { company: companies[1], jobs: [...itFinanceConsultingJobs, ...businessAnalystJobs] }, // FinTech Synergy
    { company: companies[2], jobs: [...dataScienceJobs, ...businessAnalystJobs] }, // Innovate Labs
  ];

  for (const { company, jobs } of companyJobs) {
    const hrId = await ensureHrUser(company);
    for (const j of jobs) {
      await pool.query(
        `INSERT INTO jobs
          (title, department, location, employment_type, salary_min, salary_max, deadline, status, created_by, description, responsibilities, qualifications, benefits, company_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?)`,
        [
          j.title, j.department, j.location, j.employment_type, j.salary_min, j.salary_max,
          deadline, hrId, j.description, j.responsibilities, j.qualifications, j.benefits,
          company.id,
        ]
      );
    }
    console.log(`${jobs.length} lowongan ${company.name} dibuat.`);
  }
  console.log('Lowongan contoh telah dibuat.');
}

async function seed() {
  await runMigrations();
  const companies = await createCompanies();
  const adminId = await ensureAdminUser();
  console.log('Aplikasi admin (platform-wide):', adminEmail, '/', adminPassword);
  await seedCandidateProfiles(companies);
  await seedJobs(companies);
  console.log('Selesai seeding.');
}

seed()
  .catch((err) => {
    console.error('Seed gagal:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());