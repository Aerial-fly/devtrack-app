export type ModuleCurriculum = {
  requiredLanguages: string[]
  concepts: string[]
  resources: Array<{
    title: string
    source: string
    url: string
  }>
  projectBrief: {
    title: string
    summary: string
    checklist: string[]
  }
}

export const CURRICULUM: Record<number, ModuleCurriculum> = {
  1: {
    requiredLanguages: ['HTML'],
    concepts: [
      'Struktur Semantic HTML5 (<header>, <nav>, <main>, <article>, <footer>)',
      'Elemen Form, label, dan validasi input bawaan browser',
      'Dasar aksesibilitas web (alt text, hierarki heading h1–h3)',
    ],
    resources: [
      {
        title: 'Structuring Content with HTML',
        source: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',
      },
      {
        title: 'Learn HTML Course',
        source: 'web.dev',
        url: 'https://web.dev/learn/html',
      },
    ],
    projectBrief: {
      title: 'Developer Resume & Contact Page',
      summary:
        'Bangun halaman profil developer statis dengan struktur semantik yang bersih, rapi, dan valid sebelum diberi styling kompleks.',
      checklist: [
        'Memakai tag semantik (<header>, <main>, <section>, <footer>)',
        'Memiliki bagian profil, daftar skill/pengalaman, dan tautan kontak',
        'Terdapat form kontak dengan atribut required dan input type="email"',
      ],
    },
  },
  2: {
    requiredLanguages: ['CSS', 'SCSS', 'Sass', 'Less'],
    concepts: [
      'CSS Box Model, custom properties (CSS Variables), dan tipografi',
      'Layouting modern menggunakan Flexbox dan CSS Grid',
      'Media Queries & pendekatan Mobile-First Responsive Design',
    ],
    resources: [
      {
        title: 'Learn CSS — Layout & Responsive Design',
        source: 'web.dev',
        url: 'https://web.dev/learn/css',
      },
      {
        title: 'A Complete Guide to Flexbox',
        source: 'CSS-Tricks',
        url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
      },
    ],
    projectBrief: {
      title: 'Responsive Portfolio / Landing Page',
      summary:
        'Ubah halaman statis menjadi antarmuka web yang responsif dan konsisten di layar mobile maupun desktop.',
      checklist: [
        'Menggunakan Flexbox atau CSS Grid untuk tata letak kartu/navigasi',
        'Memiliki minimal satu Media Query agar tidak rusak di layar HP',
        'Menambahkan efek interaktif dasar (:hover, transition, focus state)',
      ],
    },
  },
  3: {
    requiredLanguages: ['JavaScript', 'TypeScript'],
    concepts: [
      'Sintaks ES6+ (arrow function, destructuring, map/filter/reduce)',
      'Manipulasi DOM, Event Handling, dan validasi form via JS',
      'Asynchronous JS (fetch, async/await) & penyimpanan Local Storage',
    ],
    resources: [
      {
        title: 'The Modern JavaScript Tutorial',
        source: 'javascript.info',
        url: 'https://javascript.info/',
      },
      {
        title: 'JavaScript Guide & DOM API',
        source: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
      },
    ],
    projectBrief: {
      title: 'Interactive Task / Utility Web App',
      summary:
        'Buat aplikasi web interaktif (seperti To-Do List, Expense Tracker, atau Quiz App) menggunakan JavaScript murni.',
      checklist: [
        'Pengguna bisa menambah, memfilter, dan menghapus item secara dinamis',
        'State tersimpan di localStorage atau mengambil data via fetch API',
        'Menangani input kosong agar aplikasi tidak crash',
      ],
    },
  },
  4: {
    requiredLanguages: ['JavaScript', 'TypeScript'],
    concepts: [
      'Arsitektur komponen reusable & aliran data via Props',
      'State management & lifecycle dengan Hooks (useState, useEffect)',
      'Conditional rendering, list keys, dan pengelolaan form di React',
    ],
    resources: [
      {
        title: 'Learn React — Thinking in React',
        source: 'react.dev',
        url: 'https://react.dev/learn',
      },
      {
        title: 'Next.js App Router Foundations',
        source: 'nextjs.org',
        url: 'https://nextjs.org/learn',
      },
    ],
    projectBrief: {
      title: 'Modular React / Next.js Dashboard',
      summary:
        'Bangun aplikasi frontend berbasis komponen dengan antarmuka interaktif (pencarian, tab, atau modal).',
      checklist: [
        'Memecah tampilan menjadi minimal 3 komponen terpisah dan reusable',
        'Memiliki fitur filter/pencarian atau modal yang dikontrol lewat state',
        'Menampilkan data dinamis dari state lokal maupun Public API',
      ],
    },
  },
  5: {
    requiredLanguages: ['SQL', 'PLpgSQL', 'JavaScript', 'TypeScript', 'PHP', 'Python'],
    concepts: [
      'Perancangan skema relasional (Primary Key, Foreign Key, One-to-Many)',
      'Operasi CRUD SQL (SELECT, INSERT, UPDATE, DELETE) & JOIN',
      'Integrasi aplikasi dengan PostgreSQL / Supabase client',
    ],
    resources: [
      {
        title: 'PostgreSQL Tutorial & Schema Basics',
        source: 'postgresqltutorial.com',
        url: 'https://www.postgresqltutorial.com/',
      },
      {
        title: 'Supabase Database & Tables Guide',
        source: 'Supabase Docs',
        url: 'https://supabase.com/docs/guides/database/overview',
      },
    ],
    projectBrief: {
      title: 'Relational Database Schema & CRUD Service',
      summary:
        'Rancang skema database relasional untuk sebuah kasus nyata dan hubungkan dengan kode query CRUD.',
      checklist: [
        'Minimal 2 tabel yang saling berelasi menggunakan Foreign Key',
        'Menyertakan file skema SQL atau kode integrasi CRUD ke database',
        'Menjelaskan struktur tabel dan relasinya singkat di README',
      ],
    },
  },
  6: {
    requiredLanguages: ['JavaScript', 'TypeScript'],
    concepts: [
      'Desain RESTful API (HTTP methods, route params, status codes)',
      'Validasi payload request, error handling, dan keamanan endpoint',
      'Integrasi API eksternal & autentikasi berbasis token/OAuth',
    ],
    resources: [
      {
        title: 'Introduction to Node.js',
        source: 'nodejs.org',
        url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
      },
      {
        title: 'HTTP Response Status Codes',
        source: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status',
      },
    ],
    projectBrief: {
      title: 'RESTful Backend API Service',
      summary:
        'Bangun backend API (Express.js atau Next.js Route Handlers) yang memproses data, validasi input, dan mengembalikan JSON.',
      checklist: [
        'Tersedia minimal endpoint GET dan POST/PUT/DELETE berbasis JSON',
        'Mengembalikan status code HTTP yang tepat (200, 400, 401/403, 404)',
        'Terhubung ke database atau melakukan fetch ke layanan API eksternal',
      ],
    },
  },
  7: {
    requiredLanguages: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'PHP'],
    concepts: [
      'Manajemen Environment Variables (.env) & keamanan secret key',
      'Production build check & deployment otomatis via Git (CI/CD)',
      'Dokumentasi proyek profesional (README, screenshot, live demo URL)',
    ],
    resources: [
      {
        title: 'Deploying to Vercel',
        source: 'Vercel Docs',
        url: 'https://vercel.com/docs/deployments/overview',
      },
      {
        title: 'Going to Production Checklist',
        source: 'Next.js Docs',
        url: 'https://nextjs.org/docs/app/getting-started/deploying',
      },
    ],
    projectBrief: {
      title: 'Live Production Fullstack App',
      summary:
        'Siapkan aplikasi fullstack kamu hingga berjalan lancar di server publik dengan konfigurasi production yang rapi.',
      checklist: [
        'File .env.local aman di .gitignore dan tidak ikut ter-push ke GitHub',
        'Build production lolos tanpa error dan aktif di URL publik',
        'README berisi deskripsi proyek, tech stack, dan link live demo',
      ],
    },
  },
}