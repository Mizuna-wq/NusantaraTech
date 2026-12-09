// Daftar perusahaan (pihak ketiga) yang terdaftar di platform Talentry.
// Halaman publik menampilkan semua lowongan dari semua perusahaan.
// HRD memilih perusahaan saat mendaftar; data yang mereka lihat dibatasi pada perusahaan tersebut.
export const COMPANIES = [
  {
    id: 1,
    name: 'DataVision Solutions',
    slug: 'datavision',
    email: 'hr@datavision.id',
    phone: '081200000001',
    address: 'Jl. Merdeka No. 45, Jakarta Pusat, DKI Jakarta 10111',
    description: 'Perusahaan data science dan analisis bisnis yang membuka lowongan Data Scientist, Data Analyst, dan Business Analyst.',
  },
  {
    id: 2,
    name: 'FinTech Synergy',
    slug: 'fintechsynergy',
    email: 'hr@fintechsynergy.id',
    phone: '081200000002',
    address: 'Gedung Prisma, Lantai 8, Jalan Sudirman No. 12, Jakarta Pusat, DKI Jakarta',
    description: 'Perusahaan fintech dan konsultasi keuangan yang membuka lowongan IT Finance Consultant, Financial Analyst, dan Business Analyst.',
  },
  {
    id: 3,
    name: 'Innovate Labs',
    slug: 'innovatelabs',
    email: 'hr@innovatelabs.id',
    phone: '081200000003',
    address: 'Jl. Setiabudi No. 88, Bandung, Jawa Barat 12790',
    description: 'Perusahaan teknologi inovasi yang membuka lowongan Data Scientist, Business Analyst, dan IT Finance Consultant.',
  },
];

// Nama perusahaan yang tampil di halaman publik (halaman utama)
export const DEFAULT_COMPANY = COMPANIES[0];
export const COMPANY = DEFAULT_COMPANY;
