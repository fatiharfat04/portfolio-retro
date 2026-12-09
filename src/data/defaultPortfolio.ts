import type { PortfolioData } from '../types/portfolio.ts';

/**
 * Centralized local content configuration for RETRO//FUTURE.
 * Edit values here to customize defaults directly in source control,
 * or update content live via the protected /admin dashboard.
 */
export const DEFAULT_PORTFOLIO: PortfolioData = {
  personal: {
    brandName: 'Portfolio',
    fullName: 'Fatih Arfat',
    role: 'INFORMATICS STUDENT / DEVELOPER',
    location: 'Seattle, WA · UTC-8',
    focus: 'Full-Stack Web Systems & Developer Tooling',
    status: 'AVAILABLE FOR OPPORTUNITIES',
    availability: 'Open for Summer 2027 Internships & Select Builds',
    email: 'fatiharfat822@gmail.com',
    resumeUrl: '',
    avatarImage: '/src/assets/images/pinterest.jpg',
    heroImage: '/src/assets/images/retro_workstation_hero_1796801140238.jpg',
    hardwareImage: '/src/assets/images/retro_hardware_archive_1796801139990.jpg',
    tagline: 'An interactive digital playground documenting the journey of a developer.',
    shortBio:
      'Informatics undergraduate focused on systems architecture, tactile human-computer interfaces, and resilient web engineering. I treat software as a craft that bridges low-level mechanics with expressive editorial design.',
    statement:
      'My journey began taking apart old CRT terminals and inspecting view-source on early web forums. Today I build deterministic web applications, compiler visualizations, and interfaces that honor the clarity of classic workstation operating systems without sacrificing modern speed or accessibility.',
    educationSummary: 'B.S. in Informatics & Computer Systems (Expected 2027)',
    interests: [
      'Retro OS Interface Design',
      'Distributed Telemetry',
      'Static Analysis Tooling',
      'Mechanical Keyboards',
      'Generative Typography',
      'Audio Synthesis',
    ],
  },
  hero: {
    headline: 'Building digital experiences through code and curiosity.',
    subheadline: 'Software Engineering · Interface Architecture · Systems Experimentation',
    intro:
      'Exploring the intersection of modern full-stack web craft and 1990s workstation clarity. Every module below documents real builds, architectural decisions, and continuous learning.',
    primaryCtaLabel: 'Explore Projects',
    secondaryCtaLabel: 'Contact Me',
  },
  skills: [
    {
      id: 'skill-php',
      name: 'PHP',
      category: 'Programming Languages',
      icon: 'Code2',
      level: 'Primary Language',
      description: 'Strict type modeling, discriminated unions, and full-stack shared schemas.',
    },
    {
      id: 'skill-laravel',
      name: 'Laravel',
      category: 'Backend Development',
      icon: 'Server',
      level: 'Production',
      description: 'Strict type modeling, discriminated unions, and full-stack shared schemas.',
    },
    {
      id: 'skill-py',
      name: 'Python',
      category: 'Programming Languages',
      icon: 'Terminal',
      level: 'Systems & Scripting',
      description: 'CLI automation, data processing pipelines, and FastAPI microservices.',
    },
    {
      id: 'skill-react',
      name: 'React 19',
      category: 'Frontend Development',
      icon: 'Layout',
      level: 'Production',
      description: 'Accessible component systems, custom hooks, and state machines.',
    },
    {
      id: 'skill-tailwind',
      name: 'Tailwind CSS',
      category: 'Frontend Development',
      icon: 'Palette',
      level: 'Production',
      description: 'Design token architectures, responsive grids, and print stylesheets.',
    },
    {
      id: 'skill-node',
      name: 'Node.js',
      category: 'Backend Development',
      icon: 'Server',
      level: 'Production',
      description: 'REST APIs, session cryptography, streaming endpoints, and middleware.',
    },
    {
      id: 'skill-pg',
      name: 'PostgreSQL',
      category: 'Database',
      icon: 'Database',
      level: 'Relational Modeling',
      description: 'Normalized schemas, indexing strategies, and transactional migrations.',
    },
    {
      id: 'skill-sqlite',
      name: 'SQLite',
      category: 'Database',
      icon: 'HardDrive',
      level: 'Embedded & Cache',
      description: 'Local-first storage engines, WAL tuning, and ephemeral rate limiters.',
    },
    {
      id: 'skill-git',
      name: 'Github',
      category: 'Tools & Technologies',
      icon: 'GitBranch',
      level: 'Daily Workflow',
      description: 'Interactive rebasing, Lua editor configs, and shell scripting.',
    },
    {
      id: 'skill-figma',
      name: 'Figma & Design Systems',
      category: 'Tools & Technologies',
      icon: 'Grid',
      level: 'UI Architecture',
      description: 'Editorial typography scales, wireframe grids, and interactive prototypes.',
    },
  ],
  projects: [
    {
      id: 'proj-001',
      code: 'PROJECT_001',
      title: 'Kas Desa Desktop',
      shortDescription:
        'Aplikasi desktop Windows berbasis Python untuk manajemen keuangan kas desa: pemasukan, pengeluaran, saldo otomatis, laporan PDF/Excel, audit log, dan backup SQLite.',
      category: 'Full Stack',
      status: 'COMPLETED',
      techStack: ['Python', 'CustomTkinter', 'SQLite', 'SQLAlchemy', 'Matplotlib', 'Argon2'],
      thumbnailUrl: '/src/assets/images/kas_desa_dashboard.png',
      blueprintType: 'pipeline',
      githubUrl: 'https://github.com/fatiharfat04/kas-desa_desktop',
      liveUrl: '',
      year: '2026',
      overview:
        'Sistem Informasi Keuangan Kas Desa (kas-desa_desktop) adalah aplikasi desktop Windows untuk pencatatan kas desa secara terstruktur. Mendukung pencatatan pemasukan dan pengeluaran, kalkulasi saldo langsung dari transaksi, dashboard grafik periode, ekspor laporan PDF dan Excel, serta manajemen pengguna dan audit log.',
      problemStatement:
        'Pencatatan kas desa manual maupun spreadsheet terpisah rawan selisih perhitungan saldo, sulit melacak perubahan histori, dan tidak memiliki kontrol hak akses peran.',
      solution:
        'Merancang aplikasi desktop lokal dengan arsitektur service-layer yang memvalidasi transaksi Rupiah integer (mencegah saldo negatif), hashing password Argon2 untuk peran Admin & Bendahara, serta fitur backup/restore database SQLite.',
      keyFeatures: [
        'Autentikasi Argon2 & pembatasan hak akses (Admin, Bendahara) di service layer',
        'CRUD pemasukan & pengeluaran dengan kalkulasi saldo otomatis dan manajemen kategori',
        'Dashboard visualisasi grafik Matplotlib dengan filter periode transaksi',
        'Ekspor laporan siap cetak ke PDF (ReportLab) & Excel (OpenPyXL), audit log, dan backup SQLite',
      ],
      challenges:
        'Menjaga konsistensi histori transaksi dan audit log saat kategori dinonaktifkan, sekaligus memastikan logika bisnis teruji otomatis dengan pytest sebelum dikemas menggunakan PyInstaller.',
      screenshots: [
        '/src/assets/images/kas_desa_dashboard.png',
        '/src/assets/images/kas_desa_report.png',
      ],
    },
    {
      id: 'proj-002',
      code: 'PROJECT_002',
      title: 'SQL to Python Compiler',
      shortDescription:
        'Kompiler yang menerjemahkan query SQL MySQL menjadi kode Python (pandas) yang siap dijalankan dengan semantik hasil yang konsisten.',
      category: 'Experimental Projects',
      status: 'COMPLETED',
      techStack: ['Python', 'Pandas', 'Compiler Design', 'Docker', 'Pytest'],
      blueprintType: 'terminal',
      githubUrl: 'https://github.com/fatiharfat04/sql_to_python-compiler',
      liveUrl: '',
      year: '2026',
      overview:
        'sqlcompiler adalah aplikasi kompiler yang mengurai query SQL MySQL dan menghasilkan kode fungsi Python berbasis pandas secara otomatis, sehingga analisis data di notebook atau skrip Python memiliki perilaku yang konsisten dengan hasil eksekusi MySQL.',
      problemStatement:
        'Menulis ulang query SQL kompleks ke manipulasi DataFrame pandas secara manual sering memicu perbedaan logika filtering, grouping, maupun pengurutan nilai null.',
      solution:
        'Membangun pipeline parsing dan code generation yang memetakan klausa SQL (SELECT, FROM, WHERE, ORDER BY, agregasi) ke transformasi pandas terstruktur lengkap dengan contoh dan test suite.',
      keyFeatures: [
        'Terjemahan otomatis query SQL MySQL menjadi fungsi Python pandas siap pakai',
        'Kesetaraan perilaku hasil antara eksekusi SQL dan DataFrame pandas',
        'Dilengkapi spesifikasi proyek (SPEC.md), contoh query, dan Docker environment',
        'Pengujian otomatis untuk memverifikasi akurasi output hasil kompilasi',
      ],
      challenges:
        'Menangani perbedaan semantik penanganan prefix kolom tabel dan evaluasi ekspresi antara SQL dan API DataFrame pandas.',
      screenshots: [],
    },
    {
      id: 'proj-003',
      code: 'PROJECT_003',
      title: 'Cash Flow App',
      shortDescription:
        'Aplikasi pencatat arus kas pribadi berbasis TALL stack dengan transaksi masuk/keluar, limit budget bulanan, ekspor Excel, dan grafik dashboard.',
      category: 'Full Stack',
      status: 'COMPLETED',
      techStack: ['PHP 8.3', 'Laravel 11', 'Livewire 3', 'Alpine.js', 'Tailwind CSS', 'MySQL'],
      blueprintType: 'telemetry',
      githubUrl: 'https://github.com/fatiharfat04/cash-flow-app',
      liveUrl: '',
      year: '2026',
      overview:
        'Cash Flow adalah aplikasi web pencatat keuangan pribadi berbasis TALL stack (Tailwind, Alpine.js, Laravel, Livewire) yang menyimpan nominal mata uang IDR sebagai integer Rupiah untuk presisi penuh tanpa galat floating-point.',
      problemStatement:
        'Aplikasi keuangan berbasis floating-point rentan mengalami pembulatan angka serta kurang memberi peringatan saat pengeluaran mendekati batas anggaran bulanan.',
      solution:
        'Mengimplementasikan penyimpanan IDR berbasis integer murni, komponen reaktif Livewire 3 + Volt, visualisasi arus kas Chart.js, ekspor Excel, serta cakupan tes Pest 3.',
      keyFeatures: [
        'Pencatatan transaksi pemasukan dan pengeluaran berbasis integer Rupiah',
        'Pengaturan kategori dan batas budget bulanan dengan indikator pemakaian',
        'Dashboard grafik interaktif dengan Chart.js dan ekspor laporan Laravel Excel',
        'Konfigurasi Docker Compose dan automated testing menggunakan Pest 3',
      ],
      challenges:
        'Menjaga sinkronisasi komponen reaktif Livewire dengan grafik Chart.js saat filter periode dan kategori diperbarui secara dinamis.',
      screenshots: [],
    },
    {
      id: 'proj-004',
      code: 'PROJECT_004',
      title: 'Hyfee SIMRS',
      shortDescription:
        'Aplikasi web sistem informasi rumah sakit untuk manajemen dan booking antrean pasien secara terstruktur.',
      category: 'Web Development',
      status: 'COMPLETED',
      techStack: ['PHP', 'Laravel', 'Blade', 'Tailwind CSS', 'MySQL', 'PHPUnit'],
      blueprintType: 'pipeline',
      githubUrl: 'https://github.com/fatiharfat04/hyfee-simrs',
      liveUrl: '',
      year: '2026',
      overview:
        'Hyfee SIMRS merupakan aplikasi booking antrean rumah sakit berbasis Laravel yang memudahkan pasien melakukan pendaftaran antrean poliklinik sekaligus membantu petugas mengelola jadwal dan alur pelayanan.',
      problemStatement:
        'Antrean pendaftaran pasien secara manual di loket menimbulkan penumpukan waktu tunggu dan menyulitkan pemantauan kapasitas layanan poliklinik.',
      solution:
        'Menyediakan portal booking antrean terpusat dengan validasi jadwal, manajemen database relasional Laravel, konfigurasi environment testing, dan panduan deployment.',
      keyFeatures: [
        'Alur pendaftaran dan booking nomor antrean rumah sakit berbasis web',
        'Struktur database terpisah untuk jadwal layanan, dokter, dan data kunjungan',
        'Lingkungan pengujian terkonfigurasi (.env.testing) dan panduan deployment produksi',
      ],
      challenges:
        'Menghindari bentrok nomor antrean saat permintaan booking terjadi bersamaan melalui validasi transaksional di sisi server.',
      screenshots: [],
    },
    {
      id: 'proj-005',
      code: 'PROJECT_005',
      title: 'Eventify',
      shortDescription:
        'Platform manajemen acara berbasis Laravel untuk pengelolaan event, jadwal, dan administrasi peserta.',
      category: 'Web Development',
      status: 'COMPLETED',
      techStack: ['PHP', 'Laravel', 'Blade', 'Tailwind CSS', 'Vite', 'MySQL'],
      blueprintType: 'grid',
      githubUrl: 'https://github.com/fatiharfat04/eventify',
      liveUrl: '',
      year: '2026',
      overview:
        'Eventify adalah aplikasi web manajemen event yang dibangun di atas framework Laravel dengan Blade templating dan asset bundling Vite untuk mengelola pembuatan acara, jadwal kegiatan, serta pengelolaan data peserta.',
      problemStatement:
        'Pengelolaan acara kampus maupun komunitas sering tersebar di banyak formulir dan dokumen terpisah sehingga menyulitkan koordinasi panitia.',
      solution:
        'Membangun pusat manajemen acara terpadu menggunakan arsitektur MVC Laravel dengan pemisahan rute, controller, migrasi database, dan tampilan Blade yang rapi.',
      keyFeatures: [
        'Pengelolaan daftar acara, jadwal, dan informasi penyelenggara terpusat',
        'Arsitektur MVC Laravel dengan migrasi dan seeder database terstruktur',
        'Antarmuka responsif menggunakan Blade dan Tailwind CSS',
      ],
      challenges:
        'Menyusun relasi model acara dan registrasi agar tetap fleksibel saat kebutuhan detail event berkembang.',
      screenshots: [],
    },
    {
      id: 'proj-006',
      code: 'PROJECT_006',
      title: 'Si Buku 2',
      shortDescription:
        'Aplikasi web sistem informasi katalog dan manajemen data buku yang dibangun dengan Laravel untuk mata kuliah Pemrograman Web.',
      category: 'Backend',
      status: 'COMPLETED',
      techStack: ['PHP', 'Laravel', 'Blade', 'Vite', 'MySQL'],
      blueprintType: 'grid',
      githubUrl: 'https://github.com/fatiharfat04/si_buku-2',
      liveUrl: '',
      year: '2026',
      overview:
        'Si Buku 2 adalah aplikasi web sistem informasi pengelolaan buku berbasis Laravel yang menerapkan pola MVC, migrasi skema database, validasi input request, serta operasi CRUD katalog buku.',
      problemStatement:
        'Pencatatan koleksi dan informasi buku secara statis sulit dicari dan diperbarui secara konsisten.',
      solution:
        'Mengimplementasikan sistem CRUD terstruktur berbasis Laravel Eloquent ORM dengan tampilan Blade dan bundling Vite.',
      keyFeatures: [
        'Operasi CRUD katalog buku lengkap dengan validasi server-side',
        'Pemodelan data berbasis Eloquent ORM dan migrasi Laravel',
        'Pengujian unit/fitur dengan konfigurasi PHPUnit bawaan',
      ],
      challenges:
        'Menjaga struktur rute dan controller tetap bersih serta mudah dikembangkan untuk fitur pencarian dan filter.',
      screenshots: [],
    },
    {
      id: 'proj-007',
      code: 'PROJECT_007',
      title: 'Portfolio Fateeh',
      shortDescription:
        'Website portfolio developer sebelumnya dengan estetika terminal dark mode, animasi typing, scanline halus, dan arsitektur Next.js.',
      category: 'Frontend',
      status: 'COMPLETED',
      techStack: ['Next.js 16', 'TypeScript', 'Tailwind CSS 4', 'Framer Motion'],
      blueprintType: 'shader',
      githubUrl: 'https://github.com/fatiharfat04/portfolio-fateeh',
      liveUrl: 'https://portfolio-fateeh.vercel.app',
      year: '2026',
      overview:
        'Portfolio Fateeh merupakan eksplorasi website portfolio personal menggunakan Next.js 16, TypeScript, Tailwind CSS v4, dan Framer Motion yang memadukan estetika terminal retro dengan tipografi editorial modern.',
      problemStatement:
        'Merancang portfolio dengan nuansa terminal tanpa mengorbankan keterbacaan, aksesibilitas gerak, maupun performa rendering.',
      solution:
        'Mengimplementasikan efek typing dengan penghormatan prefers-reduced-motion, komponen modular Next.js App Router, dan deploy langsung ke Vercel.',
      keyFeatures: [
        'Efek typing terminal dengan kursor berkedip yang menghormati prefers-reduced-motion',
        'Dibangun di atas Next.js 16 App Router dan TypeScript strict',
        'Styling Tailwind CSS v4 dengan animasi Framer Motion yang ringan',
      ],
      challenges:
        'Menyeimbangkan detail visual ala terminal agar tetap nyaman dibaca di layar desktop maupun mobile.',
      screenshots: [],
    },
  ],
  timeline: [
    {
      id: 'exp-001',
      type: 'Experience',
      institution: 'Northwind Systems Lab',
      position: 'Software Engineering Intern · Developer Experience',
      startDate: 'Jun 2026',
      endDate: 'Sep 2026',
      description:
        'Built internal observability dashboards and automated CLI scaffolding tools for a 14-person platform engineering team.',
      achievements: [
        'Reduced local environment bootstrap time from 18 minutes to under 3 minutes via containerized seed scripts.',
        'Shipped a TypeScript schema validator catching breaking OpenAPI payload drift in CI pull requests.',
        'Authored accessible React documentation views used daily by 60+ internal engineers.',
      ],
    },
    {
      id: 'exp-002',
      type: 'Experience',
      institution: 'University Informatics Studio',
      position: 'Undergraduate Research Assistant · HCI & Tooling',
      startDate: 'Jan 2025',
      endDate: 'Present',
      description:
        'Designing interactive debugging visualizations that help first-year CS students trace recursion, memory frames, and async event loops.',
      achievements: [
        'Co-developed an interactive browser execution stepper tested with 120 undergraduate lab participants.',
        'Presented early findings at the Pacific Northwest Student Computing Symposium.',
      ],
    },
    {
      id: 'exp-003',
      type: 'Experience',
      institution: 'Open Web Collective',
      position: 'Freelance Frontend & Systems Developer',
      startDate: 'May 2024',
      endDate: 'Dec 2024',
      description:
        'Delivered bespoke static and full-stack websites for independent publishers, audio hardware makers, and design studios.',
      achievements: [
        'Achieved 99+ Lighthouse performance and accessibility audits across 4 client launches.',
        'Built lightweight custom CMS workflows tailored to non-technical editors.',
      ],
    },
    {
      id: 'edu-001',
      type: 'Education',
      institution: 'Pacific Institute of Technology',
      position: 'B.S. in Informatics — Systems & Human-Computer Interaction',
      startDate: 'Sep 2023',
      endDate: 'Jun 2027 (Expected)',
      description:
        'Coursework spanning Operating Systems, Database Internals, Distributed Networks, Information Architecture, and Interaction Design.',
      achievements: [
        'Dean’s Honors List (2024, 2025, 2026) · 3.91 GPA',
        'Lead Organizer for the Annual Retro Computing & Web Craft Hackathon',
      ],
    },
  ],
  certificates: [
    {
      id: 'cert-001',
      code: 'CERT_001',
      title: 'Full-Stack Web Systems & Type-Safe APIs',
      issuer: 'Linux Foundation Training',
      issueDate: 'Oct 2026',
      credentialUrl: 'https://training.linuxfoundation.org',
      summary: 'Verified mastery of Node.js runtime security, REST boundary validation, and container deployment.',
    },
    {
      id: 'cert-002',
      code: 'CERT_002',
      title: 'PostgreSQL Performance & Relational Architecture',
      issuer: 'DB Engineering Guild',
      issueDate: 'May 2026',
      credentialUrl: 'https://www.postgresql.org',
      summary: 'Query execution plan analysis, composite indexing, and zero-downtime schema migrations.',
    },
    {
      id: 'cert-003',
      code: 'CERT_003',
      title: 'Web Accessibility Specialist (WCAG 2.2 AA)',
      issuer: 'Civic Design Consortium',
      issueDate: 'Nov 2025',
      credentialUrl: 'https://www.w3.org/WAI/',
      summary: 'Semantic landmark architecture, keyboard focus management, and assistive screen-reader testing.',
    },
    {
      id: 'cert-004',
      code: 'CERT_004',
      title: 'Distributed Systems Fundamentals',
      issuer: 'Pacific Systems Symposium',
      issueDate: 'Mar 2025',
      credentialUrl: 'https://systems.retrofuture.dev',
      summary: 'Consensus protocols, append-only logs, idempotent retries, and deterministic state testing.',
    },
  ],
  socials: [
    {
      id: 'soc-github',
      platform: 'GitHub',
      handle: '@fatiharfat04',
      url: 'https://github.com/fatiharfat04',
    },
    {
      id: 'soc-linkedin',
      platform: 'LinkedIn',
      handle: 'in/fatih-arfat',
      url: 'https://linkedin.com',
    },
    {
      id: 'soc-instagram',
      platform: 'Instagram',
      handle: '@retrofuture.lab',
      url: 'https://instagram.com',
    },
    {
      id: 'soc-x',
      platform: 'Portfolio Repo',
      handle: 'fatiharfat04/Portfolio',
      url: 'https://github.com/fatiharfat04/Portfolio',
    },
  ],
  theme: {
    showScanlines: true,
    showBootSequence: true,
    subtleCursorGlow: true,
  },
};
