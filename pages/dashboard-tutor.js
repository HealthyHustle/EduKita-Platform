/**
 * EDUKITA - DASHBOARD MITRA TUTOR JAVASCRIPT ENGINE
 * Modular, vanilla ES6+ controller powering all 6 views, state management,
 * modals, image/file previews, form validations, and WhatsApp integration.
 */

// ==========================================================================
// 1. GLOBAL CONFIGURATION & PLACEHOLDERS
// ==========================================================================
const EDUKITA_ADMIN_CONFIG = {
  // Ganti dengan nomor WhatsApp Admin EduKita (Format internasional tanpa '+' atau spasi: 628xxx)
  adminWhatsApp: "6281234567890",
  adminName: "Admin Keuangan EduKita",
  adminEmail: "finance@edukita.id",
  feePerMeetingDefault: 150000
};

// ==========================================================================
// 2. DATA STORES (CLEAN SLATE UNTUK AKUN BARU vs DEMO UNTUK AKUN DEMO)
// ==========================================================================
function resolveTutorAvatar(avatar, name) {
  if (!avatar) {
    if (typeof getInitialAvatarSVG === "function") {
      return getInitialAvatarSVG(name || "Tutor");
    }
    return "../assets/images/LOGO.png";
  }
  if (
    avatar.startsWith("data:") ||
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("../")
  ) {
    return avatar;
  }
  return `../assets/images/${avatar}`;
}

const TutorStore = {
  isDemoTutor() {
    const auth = (typeof EduStorage !== "undefined") ? EduStorage.getAuth() : null;
    if (!auth) return true;
    if (auth.isDemo === true) return true;
    const email = (auth.email || "").toLowerCase();
    return email === "megantara@edukita.id";
  },

  _key(base) {
    if (this.isDemoTutor()) return base;
    const auth = (typeof EduStorage !== "undefined") ? EduStorage.getAuth() : null;
    const emailSlug = (auth?.email || "new_tutor").toLowerCase().replace(/[^a-z0-9]/g, "_");
    return `${base}_${emailSlug}`;
  },

  // --- Profile Storage ---
  getProfile() {
    const key = this._key("edukita_tutor_profile");
    const raw = localStorage.getItem(key);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }

    if (!this.isDemoTutor()) {
      const auth = (typeof EduStorage !== "undefined") ? EduStorage.getAuth() : {};
      const savedUser = (typeof EduStorage !== "undefined" && auth?.email) ? EduStorage.findUserByEmail(auth.email) : null;
      const merged = { ...(auth || {}), ...(savedUser || {}) };

      const blankProfile = {
        id: merged.tutorId || merged.id || ("tutor-" + Date.now()),
        name: merged.name || "Mitra Tutor Baru",
        role: "tutor",
        title: merged.subject ? `Tutor ${merged.subject}` : "",
        status: "Menunggu Verifikasi",
        avatar: merged.avatar || "",
        rating: 0,
        totalSessions: 0,
        birthPlace: "",
        birthDate: "",
        gender: "",
        studentStatus: merged.degree || "",
        university: merged.university || "",
        major: merged.major || "",
        semester: "",
        nim: "",
        email: merged.email || "",
        whatsapp: merged.phone || "",
        altPhone: "",
        province: "",
        city: merged.city || "",
        district: "",
        address: "",
        postalCode: "",
        bio: "",
        skills: merged.subject ? [merged.subject] : [],
        teachingStyle: "",
        reasonJoining: "",
        motivation: "",
        education: {
          university: merged.university || "",
          major: merged.major || "",
          level: merged.degree || "",
          startYear: "",
          gradYear: "",
          docProofName: ""
        },
        experiences: [],
        achievements: [],
        portfolios: [],
        emergencyContact: { name: "", relation: "", phone: "" },
        bankAccount: { bankName: "", accountName: "", accountNumber: "", docProofName: "" }
      };
      localStorage.setItem(key, JSON.stringify(blankProfile));
      return blankProfile;
    }

    const defaultProfile = {
      id: "tutor-1",
      name: "Rizky Megantara",
      role: "tutor",
      title: "Tutor Spesialis Matematika & Penalaran UTBK",
      status: "Terverifikasi",
      avatar: "megantara.jpeg",
      rating: 4.95,
      totalSessions: 28,
      birthPlace: "Bandung",
      birthDate: "2002-05-14",
      gender: "Laki-laki",
      studentStatus: "Mahasiswa Aktif",
      university: "Universitas Pendidikan Indonesia (UPI)",
      major: "Pendidikan Matematika",
      semester: "Semester 7",
      nim: "2104889",
      email: "megantara@edukita.id",
      whatsapp: "081223344556",
      altPhone: "085711223344",
      province: "Jawa Barat",
      city: "Kota Bandung",
      district: "Coblong",
      address: "Jl. Dago Asri No. 18B",
      postalCode: "40135",
      bio: "Mahasiswa tingkat akhir Pendidikan Matematika UPI dengan pengalaman mengajar 3+ tahun. Berfokus pada metode conceptual understanding dan pemecahan soal analitis untuk persiapan UTBK-SNBT.",
      skills: ["Matematika Dasar", "Kalkulus SMA", "Penalaran Kuantitatif UTBK", "Logika Matematika", "Olimpiade Sains (OSN)"],
      teachingStyle: "Pendekatan Sokratik, membedah konsep dari dasar dengan visualisasi interaktif dan latihan soal bertahap dari level mudah hingga HOTS.",
      reasonJoining: "Ingin memperluas akses bimbingan belajar berkualitas dan membantu siswa Indonesia meraih kampus impian melalui pendekatan yang ramah dan suportif.",
      motivation: "Pendidikan bukan sekadar mengisi wadah, melainkan menyalakan api rasa ingin tahu siswa.",
      education: {
        university: "Universitas Pendidikan Indonesia",
        major: "S1 Pendidikan Matematika",
        level: "Sarjana (S1)",
        startYear: "2021",
        gradYear: "2025 (Estimasi)",
        docProofName: "KTM_Rizky_Megantara_UPI.pdf"
      },
      experiences: [
        {
          id: "exp-1",
          title: "Tutor Privat Matematika Intensif UTBK",
          institution: "EduKita Indonesia",
          position: "Mitra Tutor Senior",
          period: "2023 - Sekarang",
          description: "Membimbing lebih dari 30+ siswa kelas 12 SMA dalam penalaran matematika dan kuantitatif. 85% siswa berhasil tembus PTN pilihan pertama (ITB, UI, UGM, Unpad)."
        },
        {
          id: "exp-2",
          title: "Asisten Dosen Kalkulus I & II",
          institution: "Departemen Pendidikan Matematika UPI",
          position: "Teaching Assistant",
          period: "2022 - 2023",
          description: "Membantu dosen memfasilitasi tutorial mingguan, memeriksa tugas, dan merancang modul latihan bagi 60+ mahasiswa baru."
        }
      ],
      achievements: [
        {
          id: "ach-1",
          title: "Juara II National Mathematics Olympiad (ON MIPA-PT)",
          organizer: "Kemendikbudristek",
          year: "2023",
          description: "Kompetisi matematika tingkat nasional bidang aljabar linier dan analisis riil.",
          docName: "Sertifikat_ONMIPA_2023.pdf"
        },
        {
          id: "ach-2",
          title: "Certified Peer Tutor & Pedagogy Training",
          organizer: "Pusat Pembelajaran Berkelanjutan UPI",
          year: "2022",
          description: "Pelatihan teknik micro-teaching dan pedagogi adaptif siswa Gen-Z.",
          docName: "Sertifikat_Pedagogi_UPI.pdf"
        }
      ],
      portfolios: [
        {
          id: "port-1",
          title: "Bank Soal & Pembahasan Kilat Penalaran UTBK 2024",
          description: "Kumpulan 150+ variasi soal penalaran analitis dilengkapi metode 'Quick-Solve' 45 detik.",
          link: "https://drive.google.com/edukita-banksoal-utbk",
          docName: "Preview_Bank_Soal_UTBK.pdf"
        }
      ],
      emergencyContact: {
        name: "Drs. Hendra Megantara",
        relation: "Ayah Kandung",
        phone: "081399887766"
      },
      bankAccount: {
        bankName: "Bank Central Asia (BCA)",
        accountName: "Rizky Megantara",
        accountNumber: "7720918234",
        docProofName: "Buku_Tabungan_BCA_Megantara.jpg"
      }
    };
    localStorage.setItem(key, JSON.stringify(defaultProfile));
    return defaultProfile;
  },
  saveProfile(profile) {
    localStorage.setItem(this._key("edukita_tutor_profile"), JSON.stringify(profile));
  },

  // --- Classes Storage ---
  getClasses() {
    const key = this._key("edukita_tutor_classes");
    const raw = localStorage.getItem(key);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    if (!this.isDemoTutor()) {
      localStorage.setItem(key, JSON.stringify([]));
      return [];
    }
    const defaultClasses = [
      {
        id: "cls-1",
        studentName: "Budi Santoso",
        studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
        subject: "Matematika",
        level: "SMA Kelas 12",
        school: "SMAN 3 Bandung",
        packageMeetings: 8,
        completedMeetings: 4,
        schedule: "Setiap Rabu & Sabtu, 16:00 - 17:30 WIB",
        nextSessionDate: "2026-11-11",
        nextSessionTime: "16:00 - 17:30 WIB",
        mode: "Tatap Muka",
        location: "Jl. Dago Asri No. 42, Coblong, Bandung",
        status: "Aktif",
        guardianName: "Bpk. Rahmat Santoso (081234567891)",
        feePerMeeting: 150000,
        notes: "Fokus persiapan materi Kalkulus Turunan & Integral dan TPS UTBK SNBT.",
        connectedModules: ["mod-1", "mod-3"]
      },
      {
        id: "cls-2",
        studentName: "Siti Rahmawati",
        studentAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
        subject: "Matematika",
        level: "SMP Kelas 9",
        school: "SMPN 5 Bandung",
        packageMeetings: 6,
        completedMeetings: 5,
        schedule: "Setiap Selasa & Kamis, 18:30 - 20:00 WIB",
        nextSessionDate: "2026-11-12",
        nextSessionTime: "18:30 - 20:00 WIB",
        mode: "Online",
        location: "Google Meet EduKita ID: meet.google.com/edu-rahma",
        status: "Aktif",
        guardianName: "Ibu Dewi Rahmawati (081987654321)",
        feePerMeeting: 130000,
        notes: "Pemantapan materi Teorema Pythagoras, Bangun Ruang Sisi Datar, dan Ujian Sekolah.",
        connectedModules: ["mod-2"]
      },
      {
        id: "cls-3",
        studentName: "Kevin Pratama",
        studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        subject: "Penalaran Kuantitatif",
        level: "Alumni / Gap Year",
        school: "Alumni SMAN 1 Cimahi",
        packageMeetings: 10,
        completedMeetings: 3,
        schedule: "Setiap Senin & Jumat, 15:30 - 17:00 WIB",
        nextSessionDate: "2026-11-13",
        nextSessionTime: "15:30 - 17:00 WIB",
        mode: "Online",
        location: "Google Meet EduKita ID: meet.google.com/edu-kevin",
        status: "Aktif",
        guardianName: "Kevin Mandiri (082144556677)",
        feePerMeeting: 160000,
        notes: "Drilling trik cepat dan penalaran logika kuantitatif SNBT 2027.",
        connectedModules: ["mod-1"]
      },
      {
        id: "cls-4",
        studentName: "Amanda Putri",
        studentAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
        subject: "Matematika",
        level: "SMA Kelas 10",
        school: "SMA Taruna Bakti Bandung",
        packageMeetings: 8,
        completedMeetings: 8,
        schedule: "Setiap Minggu, 10:00 - 12:00 WIB",
        nextSessionDate: "-",
        nextSessionTime: "-",
        mode: "Tatap Muka",
        location: "Jl. R.E. Martadinata No. 50, Bandung",
        status: "Selesai",
        guardianName: "Ibu Maya (081322110099)",
        feePerMeeting: 150000,
        notes: "Paket 8 sesi tuntas dengan capaian nilai ujian semester 92.",
        connectedModules: []
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaultClasses));
    return defaultClasses;
  },
  saveClasses(classes) {
    localStorage.setItem(this._key("edukita_tutor_classes"), JSON.stringify(classes));
  },

  // --- Sessions History Storage ---
  getSessions() {
    const key = this._key("edukita_tutor_sessions");
    const raw = localStorage.getItem(key);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    if (!this.isDemoTutor()) {
      localStorage.setItem(key, JSON.stringify([]));
      return [];
    }
    const defaultSessions = [
      {
        id: "ses-101",
        classId: "cls-1",
        studentName: "Budi Santoso",
        subject: "Matematika",
        date: "2026-11-06",
        time: "16:00 - 17:30 WIB",
        duration: "90 Menit",
        mode: "Tatap Muka",
        location: "Jl. Dago Asri No. 42",
        statusReport: "Disetujui",
        statusAttendance: "Lengkap (2 Foto)",
        feeAmount: 150000,
        feeStatus: "Disetujui",
        reportId: "rep-201"
      },
      {
        id: "ses-102",
        classId: "cls-2",
        studentName: "Siti Rahmawati",
        subject: "Matematika",
        date: "2026-11-05",
        time: "18:30 - 20:00 WIB",
        duration: "90 Menit",
        mode: "Online",
        location: "Google Meet",
        statusReport: "Disetujui",
        statusAttendance: "Lengkap (2 Foto)",
        feeAmount: 130000,
        feeStatus: "Belum Diajukan",
        reportId: "rep-202"
      },
      {
        id: "ses-103",
        classId: "cls-3",
        studentName: "Kevin Pratama",
        subject: "Penalaran Kuantitatif",
        date: "2026-11-04",
        time: "15:30 - 17:00 WIB",
        duration: "90 Menit",
        mode: "Online",
        location: "Google Meet",
        statusReport: "Menunggu Verifikasi",
        statusAttendance: "Lengkap (2 Foto)",
        feeAmount: 160000,
        feeStatus: "Belum Diajukan",
        reportId: "rep-203"
      },
      {
        id: "ses-104",
        classId: "cls-1",
        studentName: "Budi Santoso",
        subject: "Matematika",
        date: "2026-11-02",
        time: "16:00 - 17:30 WIB",
        duration: "90 Menit",
        mode: "Tatap Muka",
        location: "Jl. Dago Asri No. 42",
        statusReport: "Disetujui",
        statusAttendance: "Lengkap (2 Foto)",
        feeAmount: 150000,
        feeStatus: "Telah Dibayarkan",
        reportId: "rep-200"
      },
      {
        id: "ses-105",
        classId: "cls-1",
        studentName: "Budi Santoso",
        subject: "Matematika",
        date: "2026-11-08",
        time: "16:00 - 17:30 WIB",
        duration: "90 Menit",
        mode: "Tatap Muka",
        location: "Jl. Dago Asri No. 42",
        statusReport: "Belum Dilaporkan",
        statusAttendance: "Belum Diisi",
        feeAmount: 150000,
        feeStatus: "Belum Diajukan",
        reportId: null
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaultSessions));
    return defaultSessions;
  },
  saveSessions(sessions) {
    localStorage.setItem(this._key("edukita_tutor_sessions"), JSON.stringify(sessions));
  },

  // --- Reports Storage ---
  getReports() {
    const key = this._key("edukita_tutor_reports");
    const raw = localStorage.getItem(key);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    if (!this.isDemoTutor()) {
      localStorage.setItem(key, JSON.stringify([]));
      return [];
    }
    const defaultReports = [
      {
        id: "rep-201",
        sessionId: "ses-101",
        classId: "cls-1",
        studentName: "Budi Santoso",
        subject: "Matematika",
        date: "2026-11-06",
        topic: "Kalkulus: Turunan Fungsi Aljabar dan Aturan Rantai",
        learningObjectives: "Siswa mampu memahami konsep turunan pertama, rumus dasar diferensial, serta menyelesaikan soal pemodelan turunan fungsi aljabar level HOTS.",
        achievedResults: "Siswa berhasil menyelesaikan 8 dari 10 soal turunan fungsi aljabar secara mandiri tanpa rumus contekan.",
        studentUnderstanding: "Sangat Baik",
        understandingNotes: "Siswa memiliki intuisi grafik yang kuat terhadap garis singgung kurva.",
        challenges: "Siswa sempat sedikit ragu pada perkalian aturan rantai untuk pecahan berpangkat negatif.",
        studentProgress: "Ada peningkatan kecepatan berhitung sekitar 30% dibanding pertemuan sebelumnya.",
        nextRecommendations: "Lanjut ke materi turunan fungsi trigonometri dan aplikasi nilai maksimum/minimum fungsi.",
        additionalNotes: "Disarankan mengerjakan latihan mandiri nomor 11-15 pada modul.",
        teachingExperience: "Sesi belajar sangat interaktif. Budi sangat antusias saat diajarkan analogi turunan sebagai laju kecepatan speedometer.",
        photoSelfie: "../assets/images/hero-illustration.jpg",
        photoSelfieName: "selfie_budi_06nov.jpg",
        photoProcess: "../assets/images/tutor-banner.jpg",
        photoProcessName: "proses_belajar_turunan.jpg",
        status: "Disetujui",
        createdAt: "2026-11-06T18:00:00.000Z",
        reviewerFeedback: "Laporan lengkap dan foto dokumentasi memenuhi SOP EduKita. Terverifikasi."
      },
      {
        id: "rep-202",
        sessionId: "ses-102",
        classId: "cls-2",
        studentName: "Siti Rahmawati",
        subject: "Matematika",
        date: "2026-11-05",
        topic: "Teorema Pythagoras dan Penerapan Tripel Pythagoras",
        learningObjectives: "Siswa mampu membuktikan rumus Pythagoras dan mengidentifikasi tripel pythagoras dalam soal cerita segitiga.",
        achievedResults: "Siti berhasil menghitung sisi miring dan sisi tegak segitiga siku-siku dengan akurat.",
        studentUnderstanding: "Baik",
        understandingNotes: "Perlu sedikit pembiasaan pada perhitungan akar kuadrat desimal.",
        challenges: "Jaringan internet murid sempat jeda 3 menit, waktu sesi diganti di akhir.",
        studentProgress: "Pemahaman konsep geometri meningkat tajam.",
        nextRecommendations: "Materi Bangun Ruang Sisi Datar (Kubus & Balok).",
        additionalNotes: "Modul sesi berikutnya sudah disiapkan.",
        teachingExperience: "Siti sangat tekun mencatat setiap langkah pengerjaan.",
        photoSelfie: "../assets/images/azkia.jpeg",
        photoSelfieName: "selfie_siti_05nov.jpg",
        photoProcess: "../assets/images/tutor-banner.jpg",
        photoProcessName: "dokumentasi_pythagoras.jpg",
        status: "Disetujui",
        createdAt: "2026-11-05T20:15:00.000Z",
        reviewerFeedback: "Dokumentasi dan laporan terverifikasi. Fee dapat diajukan."
      },
      {
        id: "rep-203",
        sessionId: "ses-103",
        classId: "cls-3",
        studentName: "Kevin Pratama",
        subject: "Penalaran Kuantitatif",
        date: "2026-11-04",
        topic: "Pola Bilangan, Barisan & Deret Aritmatika-Geometri UTBK",
        learningObjectives: "Mengenali rumus suku ke-n dan jumlah deret dalam waktu kurang dari 60 detik per soal.",
        achievedResults: "Menyelesaikan 15 soal TPS dengan tingkat akurasi 80%.",
        studentUnderstanding: "Baik",
        understandingNotes: "Sudah menguasai barisan bertingkat dua.",
        challenges: "Manajemen waktu saat menghadapi soal jebakan.",
        studentProgress: "Kecepatan analisa meningkat.",
        nextRecommendations: "Statistika Deskriptif & Peluang Kejadian.",
        additionalNotes: "Akan diadakan kuis 5 soal di awal pertemuan mendatang.",
        teachingExperience: "Diskusi berjalan dinamis dan kritis.",
        photoSelfie: "../assets/images/fauzan.jpeg",
        photoSelfieName: "selfie_kevin_04nov.jpg",
        photoProcess: "../assets/images/hero-illustration.jpg",
        photoProcessName: "dokumentasi_deret_kevin.jpg",
        status: "Menunggu Verifikasi",
        createdAt: "2026-11-04T17:40:00.000Z",
        reviewerFeedback: "Sedang dalam antrean review tim Quality Assurance EduKita."
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaultReports));
    return defaultReports;
  },
  saveReports(reports) {
    localStorage.setItem(this._key("edukita_tutor_reports"), JSON.stringify(reports));
  },

  // --- Modules Storage ---
  getModules() {
    const key = this._key("edukita_tutor_modules");
    const raw = localStorage.getItem(key);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    if (!this.isDemoTutor()) {
      localStorage.setItem(key, JSON.stringify([]));
      return [];
    }
    const defaultModules = [
      {
        id: "mod-1",
        name: "Modul Intensif UTBK: Aljabar, Pola Bilangan & Aturan Rantai",
        subject: "Matematika",
        targetClassId: "cls-1",
        targetClassName: "Budi Santoso (SMA Kelas 12)",
        educationLevel: "SMA Kelas 12 / UTBK",
        topic: "Kalkulus Differensial & Pola Barisan Bilangan",
        learningObjectives: "Menguasai penalaran intuitif aturan turunan dan penyelesaian soal analitis UTBK dalam waktu efisien.",
        description: "Modul komprehensif berisi ringkasan rumus cepat, Peta Konsep Kalkulus, dan 25 butir soal latihan berstandar HOTS.",
        materials: "1. Konsep Laju Perubahan\n2. Teorema Turunan Perkalian & Pembagian\n3. Turunan Aturan Rantai (Chain Rule)\n4. Trik Eliminasi Opsi Cepat UTBK",
        learningMethod: "Interactive Problem Solving & Socratic Questioning",
        learningMedia: "Digital Whiteboard, Lembar Kerja PDF Interaktif",
        studentActivities: "Bedah soal mandiri 5 nomor, presentasi pemikiran murid, mini challenge 10 menit.",
        evaluation: "Rubrik akurasi jawaban akhir dan kelogisan langkah penyelesaian.",
        scheduledDate: "2026-11-11",
        fileName: "Modul_Kalkulus_HOTS_EduKita_v2.pdf",
        fileSize: "2.4 MB",
        status: "Siap Digunakan",
        createdAt: "2026-11-01"
      },
      {
        id: "mod-2",
        name: "Modul Geometri: Teorema Pythagoras & Bangun Ruang Sisi Datar",
        subject: "Matematika",
        targetClassId: "cls-2",
        targetClassName: "Siti Rahmawati (SMP Kelas 9)",
        educationLevel: "SMP Kelas 9",
        topic: "Teorema Pythagoras dan Kubus & Balok",
        learningObjectives: "Memahami aplikasi teorema phytagoras dalam geometri ruang 3 dimensi.",
        description: "Panduan belajar visual dilengkapi jaring-jaring bangun ruang dan latihan soal cerita kontekstual.",
        materials: "1. Penemuan Rumus Pythagoras\n2. Tripel Pythagoras Populer\n3. Diagonal Sisi & Diagonal Ruang",
        learningMethod: "Contextual Teaching and Learning (CTL)",
        learningMedia: "Alat Peraga Karton / GeoGebra 3D",
        studentActivities: "Menggambar jaring bangun dan menghitung panjang diagonal kawat.",
        evaluation: "Kuis 5 soal di akhir sesi belajar.",
        scheduledDate: "2026-11-12",
        fileName: "Modul_Pythagoras_SMP9_EduKita.pdf",
        fileSize: "1.8 MB",
        status: "Siap Digunakan",
        createdAt: "2026-11-02"
      },
      {
        id: "mod-3",
        name: "Modul Lanjutan: Turunan Fungsi Trigonometri & Nilai Ekstrim",
        subject: "Matematika",
        targetClassId: "cls-1",
        targetClassName: "Budi Santoso (SMA Kelas 12)",
        educationLevel: "SMA Kelas 12",
        topic: "Turunan Trigonometri & Titik Stasioner",
        learningObjectives: "Menentukan interval fungsi naik, turun, dan titik balik maksimum kurva.",
        description: "Lanjutan materi turunan untuk pemodelan kasus fisika dan ekonomi.",
        materials: "1. Turunan Sin, Cos, Tan\n2. Uji Turunan Pertama & Kedua\n3. Masalah Optimasi Luas",
        learningMethod: "Discovery Learning",
        learningMedia: "Lembar Kerja Siswa (LKS) EduKita",
        studentActivities: "Menyelesaikan 3 studi kasus optimasi luas maksimum lahan.",
        evaluation: "Evaluasi portofolio langkah kerja.",
        scheduledDate: "2026-11-14",
        fileName: "Draft_Trigonometri_EduKita.docx",
        fileSize: "850 KB",
        status: "Draft",
        createdAt: "2026-11-07"
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaultModules));
    return defaultModules;
  },
  saveModules(modules) {
    localStorage.setItem(this._key("edukita_tutor_modules"), JSON.stringify(modules));
  },

  // --- Fee Claims Storage ---
  getFees() {
    const key = this._key("edukita_tutor_fees");
    const raw = localStorage.getItem(key);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    if (!this.isDemoTutor()) {
      localStorage.setItem(key, JSON.stringify([]));
      return [];
    }
    const defaultFees = [
      {
        id: "fee-301",
        tutorName: "Rizky Megantara",
        studentName: "Budi Santoso",
        subject: "Matematika",
        sessionDate: "2026-11-02",
        meetingsCount: 1,
        feeAmount: 150000,
        claimDate: "2026-11-03",
        paymentDate: "2026-11-04",
        status: "Telah Dibayarkan",
        notes: "Pembayaran telah ditransfer ke Rek BCA 7720918234 an. Rizky Megantara (Ref: EDU-PAY-8821)."
      },
      {
        id: "fee-302",
        tutorName: "Rizky Megantara",
        studentName: "Budi Santoso",
        subject: "Matematika",
        sessionDate: "2026-11-06",
        meetingsCount: 1,
        feeAmount: 150000,
        claimDate: "2026-11-07",
        paymentDate: "-",
        status: "Menunggu Verifikasi",
        notes: "Pengajuan via WhatsApp terkirim. Menunggu verifikasi mutasi oleh Finance EduKita."
      }
    ];
    localStorage.setItem(key, JSON.stringify(defaultFees));
    return defaultFees;
  },
  saveFees(fees) {
    localStorage.setItem(this._key("edukita_tutor_fees"), JSON.stringify(fees));
  },

  // --- Reset All Tutor Data ---
  resetAllData() {
    localStorage.removeItem(this._key("edukita_tutor_profile"));
    localStorage.removeItem(this._key("edukita_tutor_classes"));
    localStorage.removeItem(this._key("edukita_tutor_sessions"));
    localStorage.removeItem(this._key("edukita_tutor_reports"));
    localStorage.removeItem(this._key("edukita_tutor_modules"));
    localStorage.removeItem(this._key("edukita_tutor_fees"));
  }
};

// ==========================================================================
// 3. TUTOR DASHBOARD CONTROLLER (SPA NAVIGATION & RENDERING)
// ==========================================================================
const TutorDashboard = {
  currentView: "dashboard",
  views: ["dashboard", "kelas", "laporan", "profil", "fee", "modul"],

  init() {
    // Check auth or seed tutor account
    let authUser = (typeof EduStorage !== "undefined") ? EduStorage.getAuth() : null;
    if (!authUser || authUser.role !== "tutor") {
      const demoUser = {
        name: "Rizky Megantara",
        email: "megantara@edukita.id",
        phone: "081223344556",
        role: "tutor",
        tutorId: "tutor-1",
        isDemo: true,
        createdAt: new Date().toISOString()
      };
      if (typeof EduStorage !== "undefined") {
        EduStorage.setAuth(demoUser);
      }
      authUser = demoUser;
    }

    // Seed mock stores
    TutorStore.getProfile();
    TutorStore.getClasses();
    TutorStore.getSessions();
    TutorStore.getReports();
    TutorStore.getModules();
    TutorStore.getFees();

    // Setup UI bindings
    this.bindSidebarNavigation();
    this.bindSidebarToggles();
    this.bindModals();

    // Check initial route / hash
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (this.views.includes(hash)) {
      this.switchView(hash);
    } else {
      this.switchView("dashboard");
    }

    // Update real-time notification badges in sidebar
    this.updateNotificationBadges();

    // Re-bind Lucide icons
    if (window.lucide) window.lucide.createIcons();
  },

  // Switch between the 6 main views without reload
  switchView(viewName, params = {}) {
    if (!this.views.includes(viewName)) viewName = "dashboard";
    this.currentView = viewName;

    // Update nav buttons
    document.querySelectorAll(".sidebar-nav-btn").forEach(btn => {
      const target = btn.getAttribute("data-view");
      if (target === viewName) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update view containers
    document.querySelectorAll(".dashboard-view-panel").forEach(panel => {
      if (panel.id === `view-${viewName}`) {
        panel.classList.add("active");
      } else {
        panel.classList.remove("active");
      }
    });

    // Update topbar breadcrumb and title
    const breadcrumbSub = document.getElementById("topbar-breadcrumb-sub");
    const breadcrumbMain = document.getElementById("topbar-breadcrumb-main");
    const viewTitles = {
      dashboard: { sub: "Ruang Kerja", main: "Dashboard Pengajar" },
      kelas: { sub: "Manajemen Kelas", main: "Kelas Saya" },
      laporan: { sub: "Dokumentasi Belajar", main: "Laporan Mengajar" },
      profil: { sub: "Identitas Profesional", main: "Profil Tutor" },
      fee: { sub: "Pencairan Honor", main: "Pengajuan Fee Mengajar" },
      modul: { sub: "Materi & Kurikulum", main: "Modul Pembelajaran" }
    };
    if (breadcrumbSub && breadcrumbMain && viewTitles[viewName]) {
      breadcrumbSub.textContent = viewTitles[viewName].sub;
      breadcrumbMain.textContent = viewTitles[viewName].main;
    }

    // Update hash quietly without jumping
    if (history.pushState) {
      history.pushState(null, null, `#${viewName}`);
    } else {
      window.location.hash = `#${viewName}`;
    }

    // Close mobile drawer if open
    this.closeMobileDrawer();

    // Scroll to top of content canvas
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Render specific view content
    switch (viewName) {
      case "dashboard":
        this.renderDashboardView();
        break;
      case "kelas":
        this.renderClassesView(params);
        break;
      case "laporan":
        this.renderReportsView(params);
        break;
      case "profil":
        this.renderProfileView();
        break;
      case "fee":
        this.renderFeeView(params);
        break;
      case "modul":
        this.renderModulesView(params);
        break;
    }

    this.updateNotificationBadges();
    if (window.lucide) window.lucide.createIcons();
  },

  matchesCurrentTutor(booking) {
    if (!booking) return false;
    const profile = TutorStore.getProfile();
    const auth = (typeof EduStorage !== "undefined") ? EduStorage.getAuth() : null;
    if (TutorStore.isDemoTutor()) {
      return !booking.tutorId || booking.tutorId === "tutor-1" || booking.tutorEmail === "megantara@edukita.id" || booking.tutorName === "Rizky Megantara" || booking.tutorId === "tutor-4";
    }
    const pEmail = (profile.email || auth?.email || "").toLowerCase();
    const pId = profile.id || auth?.tutorId || "";
    const pName = (profile.name || auth?.name || "").toLowerCase();

    if (booking.tutorEmail && pEmail && booking.tutorEmail.toLowerCase() === pEmail) return true;
    if (booking.tutorId && pId && booking.tutorId === pId) return true;
    if (booking.tutorName && pName && booking.tutorName.toLowerCase() === pName) return true;
    return false;
  },

  // Update notification indicator badges in the sidebar
  updateNotificationBadges() {
    const sessions = TutorStore.getSessions();
    const modules = TutorStore.getModules();
    const bookings = (typeof EduStorage !== "undefined") ? EduStorage.getBookings() : [];

    // 0. Paid students waiting for acceptance into class
    const paidWaitingCount = bookings.filter(b =>
      this.matchesCurrentTutor(b) &&
      b.paymentStatus === "Lunas" &&
      b.status === "Sudah Dibayar - Menunggu Penerimaan Tutor"
    ).length;
    const badgeKelas = document.getElementById("badge-nav-kelas");
    if (badgeKelas) {
      if (paidWaitingCount > 0) {
        badgeKelas.textContent = `${paidWaitingCount} Lunas`;
        badgeKelas.style.display = "inline-flex";
      } else {
        badgeKelas.style.display = "none";
      }
    }

    // 1. Unreported sessions
    const unreportedCount = sessions.filter(s => s.statusReport === "Belum Dilaporkan").length;
    const badgeLaporan = document.getElementById("badge-nav-laporan");
    if (badgeLaporan) {
      if (unreportedCount > 0) {
        badgeLaporan.textContent = `${unreportedCount} Menunggu`;
        badgeLaporan.style.display = "inline-flex";
      } else {
        badgeLaporan.style.display = "none";
      }
    }

    // 2. Claimable fees (laporan disetujui, fee belum diajukan)
    const claimableCount = sessions.filter(s => s.statusReport === "Disetujui" && s.feeStatus === "Belum Diajukan").length;
    const badgeFee = document.getElementById("badge-nav-fee");
    if (badgeFee) {
      if (claimableCount > 0) {
        badgeFee.textContent = `${claimableCount} Siap`;
        badgeFee.style.display = "inline-flex";
      } else {
        badgeFee.style.display = "none";
      }
    }

    // 3. Draft modules
    const draftModules = modules.filter(m => m.status === "Draft").length;
    const badgeModul = document.getElementById("badge-nav-modul");
    if (badgeModul) {
      if (draftModules > 0) {
        badgeModul.textContent = `${draftModules} Draft`;
        badgeModul.style.display = "inline-flex";
      } else {
        badgeModul.style.display = "none";
      }
    }

    // Update sidebar tutor profile identity
    const profile = TutorStore.getProfile();
    const tutorNameEl = document.getElementById("sidebar-tutor-name");
    const tutorStatusEl = document.getElementById("sidebar-tutor-status-text");
    const tutorAvatarEl = document.getElementById("sidebar-tutor-avatar-img");
    const topbarAvatarEl = document.getElementById("topbar-user-avatar-img");
    const topbarNameEl = document.getElementById("topbar-user-name-text");
    const verifiedBadgeEl = document.getElementById("sidebar-verified-badge");
    const statusCardTitle = document.getElementById("sidebar-status-card-title");
    const statusCardDesc = document.getElementById("sidebar-status-card-desc");

    const isVerified = profile.status === "Terverifikasi";
    if (tutorNameEl) tutorNameEl.textContent = profile.name || "Mitra Tutor";
    if (tutorStatusEl) tutorStatusEl.textContent = profile.status || "Menunggu Verifikasi";
    if (topbarNameEl) topbarNameEl.textContent = profile.name || "Mitra Tutor";
    if (verifiedBadgeEl) verifiedBadgeEl.style.display = isVerified ? "flex" : "none";
    if (statusCardTitle) statusCardTitle.textContent = isVerified ? "Mitra Terverifikasi" : "Menunggu Verifikasi";
    if (statusCardDesc) statusCardDesc.textContent = isVerified ? "Lencana Pengajar EduKita Aktif" : "Lengkapi data profil & portofolio";

    const avatarSrc = resolveTutorAvatar(profile.avatar, profile.name);
    if (tutorAvatarEl) tutorAvatarEl.src = avatarSrc;
    if (topbarAvatarEl) topbarAvatarEl.src = avatarSrc;
  },

  // Bind Sidebar Navigation Clicks
  bindSidebarNavigation() {
    document.querySelectorAll(".sidebar-nav-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const targetView = btn.getAttribute("data-view");
        this.switchView(targetView);
      });
    });

    // Listen to hash change from browser back/forward buttons
    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      if (this.views.includes(hash) && hash !== this.currentView) {
        this.switchView(hash);
      }
    });

    // Logout button handler
    const logoutBtn = document.getElementById("sidebar-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        if (confirm("Apakah Anda yakin ingin keluar dari akun Tutor EduKita?")) {
          if (typeof EduStorage !== "undefined") {
            EduStorage.logout();
          } else {
            localStorage.removeItem("edukita_auth");
            window.location.href = "../index.html";
          }
        }
      });
    }
  },

  // Bind Desktop Collapse & Mobile Drawer
  bindSidebarToggles() {
    const appEl = document.getElementById("tutor-app");
    const collapseBtn = document.getElementById("btn-sidebar-collapse");
    const mobileToggleBtn = document.getElementById("btn-mobile-sidebar-toggle");
    const sidebarCloseBtn = document.getElementById("btn-sidebar-close");
    const overlay = document.getElementById("sidebar-overlay");
    const sidebar = document.getElementById("tutor-sidebar");

    // Desktop Collapse Toggle
    if (collapseBtn && appEl) {
      collapseBtn.addEventListener("click", () => {
        appEl.classList.toggle("sidebar-collapsed");
        const isCollapsed = appEl.classList.contains("sidebar-collapsed");
        localStorage.setItem("edukita_sidebar_collapsed", isCollapsed ? "1" : "0");
      });
      // Restore desktop state
      if (localStorage.getItem("edukita_sidebar_collapsed") === "1" && window.innerWidth > 992) {
        appEl.classList.add("sidebar-collapsed");
      }
    }

    // Mobile Drawer Open
    if (mobileToggleBtn && sidebar && overlay) {
      mobileToggleBtn.addEventListener("click", () => {
        sidebar.classList.add("drawer-open");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
      });
    }

    // Mobile Drawer Close
    const closeDrawer = () => {
      if (sidebar) sidebar.classList.remove("drawer-open");
      if (overlay) overlay.classList.remove("active");
      document.body.style.overflow = "";
    };

    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);
  },

  closeMobileDrawer() {
    const sidebar = document.getElementById("tutor-sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    if (sidebar) sidebar.classList.remove("drawer-open");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";
  },

  // Modal Dialog Utilities
  bindModals() {
    document.querySelectorAll(".modal-sheet-close, [data-modal-close]").forEach(el => {
      el.addEventListener("click", () => {
        const modal = el.closest(".modal-backdrop");
        if (modal) {
          if (modal.id === "modal-camera-capture") this.stopCameraStream();
          modal.classList.remove("open");
        }
        document.body.style.overflow = "";
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          if (backdrop.id === "modal-camera-capture") this.stopCameraStream();
          backdrop.classList.remove("open");
          document.body.style.overflow = "";
        }
      });
    });
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      if (window.lucide) window.lucide.createIcons();
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      if (modalId === "modal-camera-capture") this.stopCameraStream();
      modal.classList.remove("open");
      document.body.style.overflow = "";
    }
  },

  // ========================================================================
  // 4. VIEW 1: DASHBOARD
  // ========================================================================
  renderDashboardView() {
    const profile = TutorStore.getProfile();
    const classes = TutorStore.getClasses();
    const sessions = TutorStore.getSessions();
    const modules = TutorStore.getModules();
    const reports = TutorStore.getReports();
    const fees = TutorStore.getFees();
    const bookings = (typeof EduStorage !== "undefined") ? EduStorage.getBookings() : [];
    const opportunities = (typeof EduStorage !== "undefined") ? EduStorage.getStudentOpportunities() : [];
    const isDemo = TutorStore.isDemoTutor();

    // Greeting & Profile Name & Rating
    const greetingNameEl = document.getElementById("dashboard-greeting-name");
    if (greetingNameEl) greetingNameEl.textContent = profile.name || "Mitra Tutor";

    const ratingEl = document.getElementById("welcome-rating-value");
    if (ratingEl) {
      ratingEl.textContent = profile.rating > 0 ? `⭐ ${profile.rating} / 5.0` : "Belum ada rating";
    }

    // Stat 1: Kelas Aktif
    const activeClasses = classes.filter(c => c.status === "Aktif");
    const statActiveClasses = document.getElementById("stat-active-classes");
    if (statActiveClasses) statActiveClasses.textContent = `${activeClasses.length} Kelas Aktif`;

    // Stat 2: Penawaran Aktif (Pengajuan siswa menunggu persetujuan tutor)
    const pendingBookings = bookings.filter(b =>
      this.matchesCurrentTutor(b) &&
      (b.status === "Menunggu Persetujuan Tutor" || b.status === "Menunggu Konfirmasi")
    );
    const statPendingOffers = document.getElementById("stat-pending-offers");
    if (statPendingOffers) statPendingOffers.textContent = `${pendingBookings.length} Penawaran Aktif`;

    // Stat 3: Peluang Mengajar
    const statTeachingOpps = document.getElementById("stat-teaching-opportunities");
    const oppDisplayCount = isDemo ? Math.max(131, opportunities.length) : opportunities.length;
    if (statTeachingOpps) statTeachingOpps.textContent = `${oppDisplayCount} Peluang`;

    // Stat 4: Sesi Mengajar Selesai
    const baseHistory = isDemo ? 24 : 0;
    const completedSessionsCount = sessions.filter(s => s.statusReport !== "Belum Dilaporkan").length + baseHistory;
    const statCompletedSessions = document.getElementById("stat-completed-sessions");
    if (statCompletedSessions) statCompletedSessions.textContent = `${completedSessionsCount} Sesi`;

    // Paid Students Waiting for Acceptance (Penerimaan Siswa)
    const paidWaitingStudents = bookings.filter(b =>
      this.matchesCurrentTutor(b) &&
      b.paymentStatus === "Lunas" &&
      b.status === "Sudah Dibayar - Menunggu Penerimaan Tutor"
    );
    const penerimaanCountEl = document.getElementById("dashboard-penerimaan-count");
    if (penerimaanCountEl) penerimaanCountEl.textContent = String(paidWaitingStudents.length);

    // Section A: Jadwal Mengajar Terdekat (Dibangun dari kelas aktif)
    const scheduleContainer = document.getElementById("dashboard-upcoming-schedule");
    if (scheduleContainer) {
      if (activeClasses.length === 0) {
        scheduleContainer.innerHTML = `
          <div style="text-align: center; padding: 2rem 1rem; border: 1px dashed var(--brand-border); border-radius: 12px; background: var(--brand-bg);">
            <i data-lucide="calendar-x" style="width: 36px; height: 36px; color: var(--brand-text-secondary); margin: 0 auto 0.5rem auto;"></i>
            <div style="font-weight: 800; color: var(--brand-navy); font-size: 0.9375rem;">Belum Ada Jadwal Mengajar</div>
            <p style="font-size: 0.8125rem; color: var(--brand-text-secondary); margin-top: 0.25rem;">
              Terima siswa yang sudah membayar di menu Penerimaan Siswa atau ajukan diri ke Peluang Mengajar.
            </p>
          </div>
        `;
      } else {
        scheduleContainer.innerHTML = activeClasses.slice(0, 4).map(cls => `
          <div class="schedule-item-card">
            <div class="schedule-meta-left">
              <div class="schedule-date-badge">
                <i data-lucide="calendar" style="width: 14px; height: 14px; margin-bottom: 2px;"></i>
                <div>${(cls.nextSessionDate && cls.nextSessionDate !== "-") ? cls.nextSessionDate : "Rutin"}</div>
              </div>
              <div class="schedule-details">
                <h4>${cls.studentName} — ${cls.subject}</h4>
                <p>
                  <span><i data-lucide="clock" style="width: 13px; height: 13px;"></i> ${cls.nextSessionTime || cls.schedule}</span>
                  <span>•</span>
                  <span class="badge ${cls.mode === 'Online' ? 'badge-blue' : 'badge-gold'}" style="font-size: 0.7rem; padding: 0.1rem 0.4rem;">
                    <i data-lucide="${cls.mode === 'Online' ? 'video' : 'map-pin'}" style="width: 11px; height: 11px;"></i>
                    ${cls.mode}
                  </span>
                  <span>•</span>
                  <span>${cls.location}</span>
                </p>
              </div>
            </div>
            <div class="schedule-actions">
              <button class="btn btn-secondary btn-sm" onclick="TutorDashboard.openClassScheduleModal('${cls.id}')" title="Detail Jadwal">
                Jadwal
              </button>
              <button class="btn btn-outline-primary btn-sm" onclick="TutorDashboard.switchView('modul', { targetClassId: '${cls.id}' })">
                Siapkan Modul
              </button>
            </div>
          </div>
        `).join("");
      }
    }

    // Section B: Aktivitas Terbaru (Dinamis dari state tutor)
    const activityContainer = document.getElementById("dashboard-recent-activities");
    if (activityContainer) {
      const activities = [];

      paidWaitingStudents.forEach(b => {
        activities.push({
          icon: "user-check",
          color: "#059669",
          bg: "#d1fae5",
          title: `Pembayaran Lunas: ${b.studentName}`,
          desc: `Siswa telah membayar ${b.totalFee} untuk ${b.tutorSubject}. Siap diterima di Penerimaan Siswa.`,
          time: "Baru saja"
        });
      });

      pendingBookings.forEach(b => {
        activities.push({
          icon: "inbox",
          color: "#d97706",
          bg: "#fef3c7",
          title: `Pengajuan Sesi Masuk dari ${b.studentName}`,
          desc: `${b.tutorSubject} (${b.date} • ${b.time}). Membutuhkan persetujuan Anda.`,
          time: "Menunggu respon"
        });
      });

      reports.slice(0, 2).forEach(r => {
        activities.push({
          icon: "check-circle",
          color: "#059669",
          bg: "#d1fae5",
          title: `Laporan Mengajar: ${r.status}`,
          desc: `${r.subject} bersama ${r.studentName} (${r.date}).`,
          time: r.date
        });
      });

      modules.slice(0, 1).forEach(m => {
        activities.push({
          icon: "file-text",
          color: "#0284c7",
          bg: "#e0f2fe",
          title: `Modul: ${m.name}`,
          desc: `Status: ${m.status} untuk ${m.subject}.`,
          time: m.createdAt
        });
      });

      fees.slice(0, 1).forEach(f => {
        activities.push({
          icon: "credit-card",
          color: "#d97706",
          bg: "#fef3c7",
          title: `Pengajuan Fee ${f.status}`,
          desc: `Rp ${f.feeAmount.toLocaleString("id-ID")} untuk sesi ${f.studentName}.`,
          time: f.claimDate
        });
      });

      if (activities.length === 0) {
        activityContainer.innerHTML = `
          <div style="text-align: center; padding: 2rem 1rem; border: 1px dashed var(--brand-border); border-radius: 12px; background: var(--brand-bg);">
            <i data-lucide="activity" style="width: 34px; height: 34px; color: var(--brand-text-secondary); margin: 0 auto 0.5rem auto;"></i>
            <div style="font-weight: 800; color: var(--brand-navy); font-size: 0.9375rem;">Belum Ada Aktivitas Terbaru</div>
            <p style="font-size: 0.8125rem; color: var(--brand-text-secondary); margin-top: 0.25rem;">
              Semua aktivitas profil, pengajuan siswa, laporan, modul, dan fee akan tercatat di sini.
            </p>
          </div>
        `;
      } else {
        activityContainer.innerHTML = activities.map(act => `
          <div class="activity-feed-item">
            <div class="activity-icon-bullet" style="background: ${act.bg}; color: ${act.color};">
              <i data-lucide="${act.icon}" style="width: 16px; height: 16px;"></i>
            </div>
            <div class="activity-content">
              <div class="activity-title">${act.title}</div>
              <div class="activity-desc">${act.desc}</div>
              <div class="activity-time">${act.time}</div>
            </div>
          </div>
        `).join("");
      }
    }

    // Section C: Pengingat Tutor (Dinamis sesuai kondisi nyata tutor)
    const reminderBox = document.getElementById("dashboard-tutor-reminders");
    if (reminderBox) {
      const reminders = [];

      if (paidWaitingStudents.length > 0) {
        reminders.push({
          icon: "user-check",
          text: `Ada <strong>${paidWaitingStudents.length} siswa yang sudah Lunas</strong> menunggu Anda terima ke Kelas Aktif.`,
          actionText: "Penerimaan Siswa",
          action: () => TutorDashboard.switchView("kelas", { activeTab: "penerimaan" })
        });
      }

      if (pendingBookings.length > 0) {
        reminders.push({
          icon: "inbox",
          text: `Anda memiliki <strong>${pendingBookings.length} pengajuan sesi belajar</strong> dari siswa yang menunggu persetujuan.`,
          actionText: "Lihat Penawaran",
          action: () => TutorDashboard.openOffersModal()
        });
      }

      const unreportedSessions = sessions.filter(s => s.statusReport === "Belum Dilaporkan");
      if (unreportedSessions.length > 0) {
        reminders.push({
          icon: "alert-circle",
          text: `Anda memiliki <strong>${unreportedSessions.length} sesi</strong> yang belum dibuatkan Laporan Mengajar.`,
          actionText: "Buat Laporan",
          action: () => TutorDashboard.switchView("laporan")
        });
      }

      if (modules.length === 0) {
        reminders.push({
          icon: "book-open",
          text: "Anda <strong>belum mengunggah modul pembelajaran</strong>. Siapkan minimal 1 modul untuk siswa.",
          actionText: "Unggah Modul",
          action: () => TutorDashboard.switchView("modul", { openUpload: true })
        });
      }

      const claimable = sessions.filter(s => s.statusReport === "Disetujui" && s.feeStatus === "Belum Diajukan");
      if (claimable.length > 0) {
        reminders.push({
          icon: "wallet",
          text: `Terdapat <strong>${claimable.length} laporan disetujui</strong> yang siap diajukan pencairan fee via WhatsApp.`,
          actionText: "Ajukan Fee",
          action: () => TutorDashboard.switchView("fee")
        });
      }

      const pct = this.calculateProfileCompletion(profile);
      if (pct < 100) {
        reminders.push({
          icon: "user-check",
          text: `Kelengkapan profil Anda saat ini <strong>${pct}%</strong>. Lengkapi biodata, rekening, dan foto profil Anda.`,
          actionText: "Lengkapi Profil",
          action: () => TutorDashboard.switchView("profil")
        });
      }

      if (reminders.length === 0) {
        reminderBox.style.display = "none";
      } else {
        reminderBox.style.display = "block";
        reminderBox.innerHTML = `
          <div class="reminder-header">
            <div class="reminder-header-title">
              <i data-lucide="bell-ring" style="width: 18px; height: 18px;"></i>
              <span>Pengingat &amp; Tindakan Penting Tutor</span>
            </div>
            <span style="font-size: 0.75rem; color: #b45309; font-weight: 700;">${reminders.length} Tindakan Menunggu</span>
          </div>
          <div class="reminder-items-list">
            ${reminders.map((r, idx) => `
              <div class="reminder-item">
                <div class="reminder-item-text">${r.text}</div>
                <button type="button" class="reminder-action-btn" onclick="TutorDashboard.triggerReminderAction(${idx})">
                  ${r.actionText} →
                </button>
              </div>
            `).join("")}
          </div>
        `;
      }
      this.currentReminders = reminders;
    }

    // Stat Card Button Handlers
    const btnViewOffers = document.getElementById("btn-stat-view-offers");
    if (btnViewOffers) {
      btnViewOffers.onclick = () => this.openOffersModal();
    }

    const btnExploreOpps = document.getElementById("btn-stat-explore-opportunities");
    if (btnExploreOpps) {
      btnExploreOpps.onclick = () => this.openOpportunitiesModal();
    }
  },

  calculateProfileCompletion(profile) {
    const checks = [
      profile.name, profile.title, profile.birthPlace, profile.birthDate,
      profile.gender, profile.studentStatus, profile.university, profile.major,
      profile.email, profile.whatsapp, profile.city, profile.address,
      profile.bio, profile.teachingStyle, profile.avatar,
      profile.emergencyContact?.name, profile.emergencyContact?.phone,
      profile.bankAccount?.bankName, profile.bankAccount?.accountNumber
    ];
    const filled = checks.filter(v => v && String(v).trim().length > 0).length;
    return Math.min(100, Math.round((filled / checks.length) * 100));
  },

  triggerReminderAction(index) {
    if (this.currentReminders && this.currentReminders[index]) {
      this.currentReminders[index].action();
    }
  },

  // ========================================================================
  // 5. VIEW 2: KELAS SAYA (TERMASUK PENERIMAAN SISWA LUNAS)
  // ========================================================================
  renderClassesView(params = {}) {
    const classes = TutorStore.getClasses();
    const sessions = TutorStore.getSessions();

    const tabActiveBtn = document.getElementById("tab-btn-kelas-aktif");
    const tabPenerimaanBtn = document.getElementById("tab-btn-kelas-penerimaan");
    const tabHistoryBtn = document.getElementById("tab-btn-kelas-history");
    const panelActive = document.getElementById("tab-panel-kelas-aktif");
    const panelPenerimaan = document.getElementById("tab-panel-kelas-penerimaan");
    const panelHistory = document.getElementById("tab-panel-kelas-history");

    const activateSubTab = (tabName) => {
      tabActiveBtn?.classList.toggle("active", tabName === "aktif");
      tabPenerimaanBtn?.classList.toggle("active", tabName === "penerimaan");
      tabHistoryBtn?.classList.toggle("active", tabName === "history");
      if (panelActive) panelActive.style.display = tabName === "aktif" ? "block" : "none";
      if (panelPenerimaan) panelPenerimaan.style.display = tabName === "penerimaan" ? "block" : "none";
      if (panelHistory) panelHistory.style.display = tabName === "history" ? "block" : "none";
    };

    if (tabActiveBtn) tabActiveBtn.onclick = () => activateSubTab("aktif");
    if (tabPenerimaanBtn) tabPenerimaanBtn.onclick = () => {
      activateSubTab("penerimaan");
      this.renderPaidStudentsAcceptance();
    };
    if (tabHistoryBtn) tabHistoryBtn.onclick = () => activateSubTab("history");

    if (params.activeTab === "history") {
      activateSubTab("history");
    } else if (params.activeTab === "penerimaan") {
      activateSubTab("penerimaan");
    } else {
      activateSubTab("aktif");
    }

    this.renderPaidStudentsAcceptance();

    // Filters & Search bindings
    const searchInput = document.getElementById("classes-search-input");
    const filterSubject = document.getElementById("classes-filter-subject");
    const filterStatus = document.getElementById("classes-filter-status");

    const doRenderClasses = () => {
      const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
      const selectedSubject = filterSubject ? filterSubject.value : "Semua";
      const selectedStatus = filterStatus ? filterStatus.value : "Semua";

      let filtered = classes.filter(cls => {
        const matchName = (cls.studentName || "").toLowerCase().includes(keyword) || (cls.school || "").toLowerCase().includes(keyword);
        const matchSubject = (selectedSubject === "Semua") || (cls.subject || "").toLowerCase() === selectedSubject.toLowerCase();
        const matchStatus = (selectedStatus === "Semua") || (cls.status || "").toLowerCase() === selectedStatus.toLowerCase();
        return matchName && matchSubject && matchStatus;
      });

      const classesContainer = document.getElementById("active-classes-cards-grid");
      if (classesContainer) {
        if (filtered.length === 0) {
          classesContainer.innerHTML = `
            <div style="grid-column: 1 / -1; background: #ffffff; border: 1px dashed var(--border-color); border-radius: 16px; padding: 3rem; text-align: center;">
              <i data-lucide="book-open" style="width: 48px; height: 48px; color: var(--text-subtle); margin: 0 auto 0.75rem auto;"></i>
              <h4 style="font-size: 1.1rem; font-weight: 800; color: var(--navy-900);">Belum Ada Kelas Berlangsung</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">Kelas akan tampil setelah siswa menyelesaikan pembayaran dan Anda menerimanya di tab Penerimaan Siswa.</p>
            </div>
          `;
        } else {
          classesContainer.innerHTML = filtered.map(cls => {
            const pct = cls.packageMeetings > 0 ? Math.round((cls.completedMeetings / cls.packageMeetings) * 100) : 0;
            const studentAvatarSrc = resolveTutorAvatar(cls.studentAvatar, cls.studentName);
            return `
              <div class="class-card">
                <div class="class-card-header">
                  <img src="${studentAvatarSrc}" alt="${cls.studentName}" class="class-student-avatar" />
                  <div class="class-header-meta">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                      <h3 class="class-student-name">${cls.studentName}</h3>
                      <span class="status-badge ${cls.status === 'Aktif' ? 'badge-success' : 'badge-neutral'}">${cls.status}</span>
                    </div>
                    <div class="class-subject-tag">${cls.subject} • ${cls.level}</div>
                    <div class="class-level-sub">${cls.school || "Peserta EduKita"}</div>
                  </div>
                </div>

                <div class="class-progress-section">
                  <div class="progress-labels">
                    <span>Pertemuan ${cls.completedMeetings} dari ${cls.packageMeetings} Sesi</span>
                    <span>${pct}%</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-bar-fill" style="width: ${pct}%;"></div>
                  </div>
                </div>

                <div class="class-details-grid">
                  <div class="class-detail-item">
                    <span class="detail-label">Jadwal Reguler</span>
                    <span class="detail-value">${cls.schedule}</span>
                  </div>
                  <div class="class-detail-item">
                    <span class="detail-label">Metode Belajar</span>
                    <span class="detail-value">
                      <span class="badge ${cls.mode === 'Online' ? 'badge-blue' : 'badge-gold'}" style="font-size: 0.75rem; padding: 0.15rem 0.5rem;">
                        ${cls.mode}
                      </span>
                    </span>
                  </div>
                  <div class="class-detail-item" style="grid-column: 1 / -1;">
                    <span class="detail-label">Lokasi / Tautan Belajar</span>
                    <span class="detail-value">${cls.location}</span>
                  </div>
                </div>

                <div class="class-card-actions">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="TutorDashboard.openClassDetailModal('${cls.id}')">
                    Lihat Detail
                  </button>
                  <button type="button" class="btn btn-outline-primary btn-sm" onclick="TutorDashboard.openClassScheduleModal('${cls.id}')">
                    Lihat Jadwal
                  </button>
                  <button type="button" class="btn btn-primary btn-sm" onclick="TutorDashboard.switchView('laporan', { prefillClassId: '${cls.id}' })">
                    Buat Laporan
                  </button>
                </div>
              </div>
            `;
          }).join("");
        }
      }

      // Filter Session History
      const historyTableBody = document.getElementById("session-history-table-body");
      if (historyTableBody) {
        if (sessions.length === 0) {
          historyTableBody.innerHTML = `
            <tr>
              <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--brand-text-secondary);">
                Belum ada riwayat sesi mengajar yang tercatat.
              </td>
            </tr>
          `;
        } else {
          historyTableBody.innerHTML = sessions.map(ses => {
            let badgeStatusClass = "badge-neutral";
            if (ses.statusReport === "Disetujui") badgeStatusClass = "badge-success";
            else if (ses.statusReport === "Menunggu Verifikasi") badgeStatusClass = "badge-warning";
            else if (ses.statusReport === "Perlu Revisi") badgeStatusClass = "badge-danger";

            return `
              <tr>
                <td>
                  <strong>${ses.studentName}</strong>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">${ses.mode}</div>
                </td>
                <td>${ses.subject}</td>
                <td>${ses.date}</td>
                <td>${ses.duration}</td>
                <td>
                  <span class="status-badge ${badgeStatusClass}">
                    ${ses.statusReport}
                  </span>
                </td>
                <td>
                  <span class="badge badge-green" style="font-size: 0.75rem;">
                    <i data-lucide="check" style="width: 12px; height: 12px;"></i> ${ses.statusAttendance}
                  </span>
                </td>
                <td>
                  <div style="display: flex; gap: 0.35rem;">
                    ${ses.reportId ? `
                      <button class="btn btn-secondary btn-sm" onclick="TutorDashboard.openReportDetailModal('${ses.reportId}')">
                        Lihat Laporan
                      </button>
                    ` : `
                      <button class="btn btn-primary btn-sm" onclick="TutorDashboard.switchView('laporan', { prefillClassId: '${ses.classId}' })">
                        Isi Laporan
                      </button>
                    `}
                    ${ses.statusReport === "Disetujui" && ses.feeStatus === "Belum Diajukan" ? `
                      <button class="btn btn-outline-primary btn-sm" onclick="TutorDashboard.switchView('fee', { prefillSessionId: '${ses.id}' })" title="Ajukan Fee via WA">
                        Ajukan Fee
                      </button>
                    ` : ""}
                  </div>
                </td>
              </tr>
            `;
          }).join("");
        }
      }

      if (window.lucide) window.lucide.createIcons();
    };

    if (searchInput) searchInput.oninput = doRenderClasses;
    if (filterSubject) filterSubject.onchange = doRenderClasses;
    if (filterStatus) filterStatus.onchange = doRenderClasses;

    doRenderClasses();
  },

  renderPaidStudentsAcceptance() {
    const bookings = (typeof EduStorage !== "undefined") ? EduStorage.getBookings() : [];
    // Hanya siswa yang SUDAH melakukan pembayaran (Lunas) dan belum diterima ke kelas aktif
    const paidWaiting = bookings.filter(b =>
      this.matchesCurrentTutor(b) &&
      b.paymentStatus === "Lunas" &&
      b.status === "Sudah Dibayar - Menunggu Penerimaan Tutor"
    );

    const badgeTab = document.getElementById("badge-tab-penerimaan");
    if (badgeTab) badgeTab.textContent = String(paidWaiting.length);

    const container = document.getElementById("paid-students-acceptance-list");
    if (!container) return;

    if (paidWaiting.length === 0) {
      container.innerHTML = `
        <div style="background: var(--brand-surface); border: 1px dashed var(--brand-border); border-radius: 16px; padding: 2.5rem 1.5rem; text-align: center;">
          <i data-lucide="shield-check" style="width: 44px; height: 44px; color: var(--brand-success); margin: 0 auto 0.75rem auto;"></i>
          <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--brand-navy);">Belum Ada Siswa Lunas Menunggu Diterima</h4>
          <p style="font-size: 0.875rem; color: var(--brand-text-secondary); max-width: 480px; margin: 0.35rem auto 0 auto;">
            Siswa yang baru mengajukan sesi atau belum menyelesaikan pembayaran tidak ditampilkan di sini. Daftar akan terisi otomatis setelah pembayaran siswa berstatus <strong>Lunas</strong>.
          </p>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    container.innerHTML = paidWaiting.map(b => `
      <div class="penerimaan-card">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.3rem;">
            <h4 style="font-size: 1rem; font-weight: 800; color: var(--brand-navy);">${b.studentName}</h4>
            <span class="status-badge badge-success">Pembayaran Lunas ✓</span>
            <span class="badge badge-blue">${b.paymentMethod || "EduKita Pay"}</span>
          </div>
          <div style="font-size: 0.8125rem; color: var(--brand-primary); font-weight: 700;">
            ${b.tutorSubject} • ${b.date} (${b.time})
          </div>
          <div style="font-size: 0.75rem; color: var(--brand-text-secondary); margin-top: 0.2rem;">
            Metode: ${b.mode} • Total Dibayar: <strong>${b.totalFee}</strong> • Invoice: <code>${b.invoiceNumber || b.id}</code>
          </div>
        </div>
        <div style="display: flex; gap: 0.5rem; flex-shrink: 0;">
          <button type="button" class="btn btn-primary btn-sm" onclick="TutorDashboard.acceptPaidStudent('${b.id}')">
            <i data-lucide="user-check" style="width: 15px; height: 15px;"></i> Terima Siswa ke Kelas
          </button>
        </div>
      </div>
    `).join("");

    if (window.lucide) window.lucide.createIcons();
  },

  acceptPaidStudent(bookingId) {
    if (typeof EduStorage === "undefined") return;
    const booking = EduStorage.updateBooking(bookingId, {
      status: "Terkonfirmasi",
      tutorAcceptedIntoClass: true
    });
    if (!booking) return;

    if (booking.offerId) {
      EduStorage.updateTutorOffer(booking.offerId, { status: "Diterima Tutor" });
    }

    const classes = TutorStore.getClasses();
    const alreadyExists = classes.some(c => c.bookingId === booking.id);
    if (!alreadyExists) {
      const studentUser = EduStorage.findUserByEmail(booking.studentEmail);
      classes.unshift({
        id: "cls-" + Date.now(),
        bookingId: booking.id,
        studentName: booking.studentName,
        studentEmail: booking.studentEmail || "",
        studentAvatar: studentUser?.selfiePhoto || "",
        subject: booking.tutorSubject,
        level: studentUser?.educationLevel || "Privat 1-on-1",
        school: studentUser?.school || "Siswa EduKita",
        packageMeetings: 4,
        completedMeetings: 0,
        schedule: `${booking.date}, ${booking.time}`,
        nextSessionDate: booking.date,
        nextSessionTime: booking.time,
        mode: booking.mode.includes("Online") ? "Online" : "Tatap Muka",
        location: booking.locationNote || "Sesuai Kesepakatan",
        status: "Aktif",
        guardianName: studentUser?.phone || booking.studentEmail || "-",
        feePerMeeting: booking.feeNumeric || 150000,
        notes: booking.notes || "Kelas aktif setelah pembayaran lunas dan penerimaan tutor.",
        connectedModules: []
      });
      TutorStore.saveClasses(classes);
    }

    EduStorage.addNotification({
      targetEmail: booking.studentEmail,
      targetRole: "siswa",
      tab: "jadwal",
      type: "accepted_to_class",
      title: "Anda Diterima di Kelas Aktif!",
      message: `Tutor ${booking.tutorName} telah menerima Anda ke kelas ${booking.tutorSubject}. Cek jadwal di Ringkasan & Jadwal.`
    });

    if (typeof showToast !== "undefined") {
      showToast(`Siswa ${booking.studentName} resmi diterima ke Kelas Aktif!`, "success");
    }

    this.renderClassesView({ activeTab: "aktif" });
    this.updateNotificationBadges();
  },

  // Modal Detail Kelas
  openClassDetailModal(classId) {
    const classes = TutorStore.getClasses();
    const modules = TutorStore.getModules();
    const targetClass = classes.find(c => c.id === classId) || classes[0];
    if (!targetClass) return;

    const modalBody = document.getElementById("class-detail-modal-body");
    if (modalBody) {
      // Find connected modules
      const connectedMods = modules.filter(m => (targetClass.connectedModules || []).includes(m.id));

      modalBody.innerHTML = `
        <div class="class-detail-header">
          <img src="${targetClass.studentAvatar}" alt="${targetClass.studentName}" style="width: 64px; height: 64px; border-radius: 16px; object-fit: cover;" />
          <div>
            <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.2rem;">
              ${targetClass.studentName}
            </h3>
            <p style="font-size: 0.875rem; color: var(--primary-600); font-weight: 700;">
              ${targetClass.subject} • ${targetClass.level} (${targetClass.school})
            </p>
            <p style="font-size: 0.8125rem; color: var(--text-muted); margin-top: 0.25rem;">
              Kontak Wali: <strong>${targetClass.guardianName}</strong>
            </p>
          </div>
        </div>

        <div class="grid-responsive-2" style="margin-bottom: 1.5rem;">
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1rem;">
            <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Paket Sesi Belajar</div>
            <div style="font-size: 1.1rem; font-weight: 800; color: var(--navy-900); margin-top: 0.25rem;">
              ${targetClass.completedMeetings} dari ${targetClass.packageMeetings} Sesi Selesai
            </div>
            <div style="font-size: 0.8125rem; color: #059669; font-weight: 600; margin-top: 0.2rem;">
              Status: ${targetClass.status}
            </div>
          </div>

          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1rem;">
            <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Jadwal & Metode</div>
            <div style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-top: 0.25rem;">
              ${targetClass.schedule}
            </div>
            <div style="font-size: 0.8125rem; color: var(--primary-600); font-weight: 600; margin-top: 0.2rem;">
              ${targetClass.mode} (${targetClass.location})
            </div>
          </div>
        </div>

        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.5rem;">Catatan Pembelajaran & Target Siswa</h4>
          <p style="font-size: 0.875rem; color: var(--navy-700); background: #f8fafc; border-radius: 12px; padding: 0.875rem 1rem; border: 1px solid #e2e8f0; line-height: 1.5;">
            ${targetClass.notes}
          </p>
        </div>

        <div>
          <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.75rem; display: flex; align-items: center; justify-content: space-between;">
            <span>Modul Pembelajaran Terhubung (${connectedMods.length})</span>
            <button class="btn btn-secondary btn-sm" onclick="TutorDashboard.switchView('modul', { targetClassId: '${targetClass.id}' }); TutorDashboard.closeModal('modal-class-detail');">
              + Tambah Modul
            </button>
          </h4>
          ${connectedMods.length === 0 ? `
            <p style="font-size: 0.8125rem; color: var(--text-muted); font-style: italic;">Belum ada modul yang terhubung dengan kelas ini.</p>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
              ${connectedMods.map(m => `
                <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.75rem 1rem;">
                  <div>
                    <div style="font-size: 0.875rem; font-weight: 700; color: var(--navy-900);">${m.name}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">${m.topic} • ${m.fileName} (${m.fileSize})</div>
                  </div>
                  <button class="btn btn-outline-primary btn-sm" onclick="TutorDashboard.openModuleDetailModal('${m.id}')">
                    Buka Modul
                  </button>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      `;
    }

    this.openModal("modal-class-detail");
  },

  // Modal Jadwal Kelas
  openClassScheduleModal(classId) {
    const classes = TutorStore.getClasses();
    const targetClass = classes.find(c => c.id === classId) || classes[0];
    const modalBody = document.getElementById("class-schedule-modal-body");

    if (modalBody && targetClass) {
      modalBody.innerHTML = `
        <div style="margin-bottom: 1.25rem;">
          <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--navy-900);">Agenda Belajar: ${targetClass.studentName}</h3>
          <p style="font-size: 0.8125rem; color: var(--text-muted);">${targetClass.subject} • Jadwal Rutin: ${targetClass.schedule}</p>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.875rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.875rem 1rem; border-radius: 12px; background: #ecfdf5; border: 1px solid #a7f3d0;">
            <div>
              <div style="font-size: 0.875rem; font-weight: 800; color: #065f46;">Sesi 5 (Mendatang)</div>
              <div style="font-size: 0.8125rem; color: #047857;">Rabu, 11 November 2026 • 16:00 - 17:30 WIB</div>
            </div>
            <span class="badge badge-green">Terkonfirmasi</span>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.875rem 1rem; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div>
              <div style="font-size: 0.875rem; font-weight: 800; color: var(--navy-900);">Sesi 6</div>
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Sabtu, 14 November 2026 • 16:00 - 17:30 WIB</div>
            </div>
            <span class="badge badge-gold">Terjadwal</span>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.875rem 1rem; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div>
              <div style="font-size: 0.875rem; font-weight: 800; color: var(--navy-900);">Sesi 7</div>
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Rabu, 18 November 2026 • 16:00 - 17:30 WIB</div>
            </div>
            <span class="badge badge-gold">Terjadwal</span>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.875rem 1rem; border-radius: 12px; background: #f8fafc; border: 1px solid #e2e8f0;">
            <div>
              <div style="font-size: 0.875rem; font-weight: 800; color: var(--navy-900);">Sesi 8 (Evaluasi Akhir Paket)</div>
              <div style="font-size: 0.8125rem; color: var(--text-muted);">Sabtu, 21 November 2026 • 16:00 - 17:30 WIB</div>
            </div>
            <span class="badge badge-gold">Terjadwal</span>
          </div>
        </div>
      `;
    }

    this.openModal("modal-class-schedule");
  },

  // ========================================================================
  // 6. VIEW 3: LAPORAN MENGAJAR
  // ========================================================================
  renderReportsView(params = {}) {
    const classes = TutorStore.getClasses();
    const reports = TutorStore.getReports();

    // Tabs inside Laporan: Formulir Laporan Baru vs Riwayat Laporan Mengajar
    const tabFormBtn = document.getElementById("tab-btn-laporan-form");
    const tabHistoryBtn = document.getElementById("tab-btn-laporan-history");
    const panelForm = document.getElementById("tab-panel-laporan-form");
    const panelHistory = document.getElementById("tab-panel-laporan-history");

    if (tabFormBtn && tabHistoryBtn && panelForm && panelHistory) {
      tabFormBtn.onclick = () => {
        tabFormBtn.classList.add("active");
        tabHistoryBtn.classList.remove("active");
        panelForm.style.display = "block";
        panelHistory.style.display = "none";
      };

      tabHistoryBtn.onclick = () => {
        tabHistoryBtn.classList.add("active");
        tabFormBtn.classList.remove("active");
        panelForm.style.display = "none";
        panelHistory.style.display = "block";
      };

      if (params.activeTab === "history") {
        tabHistoryBtn.click();
      } else {
        tabFormBtn.click();
      }
    }

    // Populate Class Dropdown in Report Form
    const classSelect = document.getElementById("report-class-select");
    const studentInput = document.getElementById("report-student-name");
    const subjectInput = document.getElementById("report-subject");
    const dateInput = document.getElementById("report-date");

    if (classSelect) {
      classSelect.innerHTML = `<option value="">-- Pilih Sesi / Kelas Belajar --</option>` + 
        classes.map(c => `
          <option value="${c.id}" ${params.prefillClassId === c.id ? "selected" : ""}>
            ${c.studentName} — ${c.subject} (${c.level})
          </option>
        `).join("");

      const onClassSelectChange = () => {
        const selectedId = classSelect.value;
        const cls = classes.find(c => c.id === selectedId);
        if (cls) {
          if (studentInput) studentInput.value = cls.studentName;
          if (subjectInput) subjectInput.value = cls.subject;
        } else {
          if (studentInput) studentInput.value = "";
          if (subjectInput) subjectInput.value = "";
        }
      };

      classSelect.onchange = onClassSelectChange;
      if (params.prefillClassId) {
        onClassSelectChange();
      }
    }

    // Set today's date if empty
    if (dateInput && !dateInput.value) {
      const today = new Date().toISOString().split("T")[0];
      dateInput.value = today;
    }

    // Dual Photo File Inputs & Live Camera Capture Handling
    this.setupPhotoUploader("photo-selfie-box", "photo-selfie-input", "photo-selfie-camera-fallback", "btn-camera-selfie", "btn-file-selfie", "preview-selfie-img", "remove-selfie-btn", "selfie");
    this.setupPhotoUploader("photo-process-box", "photo-process-input", "photo-process-camera-fallback", "btn-camera-process", "btn-file-process", "preview-process-img", "remove-process-btn", "process");
    this.bindCameraModalControls();

    // Form Submission: Simpan sebagai Draft & Kirim Laporan
    const formEl = document.getElementById("tutor-report-form");
    const btnDraft = document.getElementById("btn-report-save-draft");
    const btnSubmit = document.getElementById("btn-report-submit");

    if (btnDraft) {
      btnDraft.onclick = () => {
        this.saveReportData("Draft");
      };
    }

    if (btnSubmit) {
      btnSubmit.onclick = (e) => {
        e.preventDefault();
        this.submitVerifiedReport();
      };
    }

    // Render Riwayat Laporan Table
    this.renderReportsHistoryTable();
  },

  // Live Camera Stream State
  cameraStream: null,
  cameraFacingMode: "user",
  cameraTarget: null,

  bindCameraModalControls() {
    if (this._cameraBound) return;
    this._cameraBound = true;

    document.getElementById("btn-close-camera-modal")?.addEventListener("click", () => this.closeModal("modal-camera-capture"));
    document.getElementById("btn-cancel-camera-modal")?.addEventListener("click", () => this.closeModal("modal-camera-capture"));
    document.getElementById("btn-switch-camera-facing")?.addEventListener("click", () => this.switchCameraFacing());
    document.getElementById("btn-snap-camera-photo")?.addEventListener("click", () => this.captureCameraPhoto());
  },

  async openCameraModal(target) {
    this.bindCameraModalControls();
    this.cameraTarget = target;
    this.cameraFacingMode = (target === "selfie" || target === "avatar") ? "user" : "environment";

    const titleEl = document.getElementById("camera-modal-title");
    if (titleEl) {
      titleEl.textContent = target === "selfie"
        ? "Ambil Foto Selfie Bersama Siswa"
        : target === "process"
        ? "Ambil Foto Dokumentasi Pembelajaran"
        : "Ambil Foto Profil Tutor";
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.triggerCameraFileFallback(target);
      return;
    }

    this.openModal("modal-camera-capture");
    await this.startCameraStream();
  },

  async startCameraStream() {
    this.stopCameraStream();
    const video = document.getElementById("camera-live-video");
    const hint = document.getElementById("camera-status-hint");
    if (!video) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: this.cameraFacingMode },
        audio: false
      });
      this.cameraStream = stream;
      video.srcObject = stream;
      if (hint) hint.textContent = "Kamera aktif. Posisikan wajah / kegiatan belajar dengan jelas, lalu tekan Ambil Foto.";
    } catch (err) {
      this.closeModal("modal-camera-capture");
      this.triggerCameraFileFallback(this.cameraTarget);
    }
  },

  triggerCameraFileFallback(target) {
    if (typeof showToast !== "undefined") {
      showToast("Membuka kamera perangkat melalui pemilih foto langsung.", "info");
    }
    const fallbackId = target === "selfie"
      ? "photo-selfie-camera-fallback"
      : target === "process"
      ? "photo-process-camera-fallback"
      : "prof-avatar-camera-fallback";
    document.getElementById(fallbackId)?.click();
  },

  async switchCameraFacing() {
    this.cameraFacingMode = this.cameraFacingMode === "user" ? "environment" : "user";
    await this.startCameraStream();
  },

  stopCameraStream() {
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(t => t.stop());
      this.cameraStream = null;
    }
    const video = document.getElementById("camera-live-video");
    if (video) video.srcObject = null;
  },

  captureCameraPhoto() {
    const video = document.getElementById("camera-live-video");
    const canvas = document.getElementById("camera-capture-canvas");
    if (!video || !canvas || !video.videoWidth) {
      if (typeof showToast !== "undefined") showToast("Kamera belum siap. Tunggu sebentar.", "error");
      return;
    }

    const maxW = this.cameraTarget === "avatar" ? 360 : 720;
    const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    const fileName = `kamera_${this.cameraTarget}_${Date.now()}.jpg`;

    if (this.cameraTarget === "selfie") {
      this.applyUploaderImage("photo-selfie-box", "preview-selfie-img", dataUrl, fileName);
    } else if (this.cameraTarget === "process") {
      this.applyUploaderImage("photo-process-box", "preview-process-img", dataUrl, fileName);
    } else if (this.cameraTarget === "avatar") {
      this.updateTutorAvatarEverywhere(dataUrl);
    }

    this.closeModal("modal-camera-capture");
    if (typeof showToast !== "undefined") {
      showToast("Foto berhasil diambil dari kamera!", "success");
    }
  },

  applyUploaderImage(boxId, previewImgId, dataUrl, fileName) {
    const box = document.getElementById(boxId);
    const previewImg = document.getElementById(previewImgId);
    if (!box || !previewImg) return;
    previewImg.src = dataUrl;
    box.classList.add("has-image");
    box.setAttribute("data-file-loaded", "true");
    box.setAttribute("data-file-name", fileName);
  },

  // Setup dual photo uploaders with file browse, live camera, FileReader preview, and validation
  setupPhotoUploader(boxId, inputId, cameraFallbackId, camBtnId, fileBtnId, previewImgId, removeBtnId, targetKey) {
    const box = document.getElementById(boxId);
    const input = document.getElementById(inputId);
    const camFallback = document.getElementById(cameraFallbackId);
    const camBtn = document.getElementById(camBtnId);
    const fileBtn = document.getElementById(fileBtnId);
    const previewImg = document.getElementById(previewImgId);
    const removeBtn = document.getElementById(removeBtnId);

    if (!box || !input || !previewImg) return;

    const handleFilePicked = async (file, srcInput) => {
      if (!file) return;
      const validTypes = ["image/jpeg", "image/jpg", "image/png"];
      if (!validTypes.includes(file.type)) {
        alert("Format foto harus JPG, JPEG, atau PNG.");
        if (srcInput) srcInput.value = "";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran foto maksimal adalah 5 MB.");
        if (srcInput) srcInput.value = "";
        return;
      }

      if (typeof compressImageToDataURL === "function") {
        const compressed = await compressImageToDataURL(file, 720, 0.8);
        this.applyUploaderImage(boxId, previewImgId, compressed, file.name);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          this.applyUploaderImage(boxId, previewImgId, event.target.result, file.name);
        };
        reader.readAsDataURL(file);
      }
    };

    input.onchange = (e) => handleFilePicked(e.target.files[0], input);
    if (camFallback) camFallback.onchange = (e) => handleFilePicked(e.target.files[0], camFallback);

    if (fileBtn) fileBtn.onclick = () => input.click();
    if (camBtn) camBtn.onclick = () => this.openCameraModal(targetKey);

    if (removeBtn) {
      removeBtn.onclick = (e) => {
        e.stopPropagation();
        input.value = "";
        if (camFallback) camFallback.value = "";
        previewImg.src = "";
        box.classList.remove("has-image");
        box.removeAttribute("data-file-loaded");
        box.removeAttribute("data-file-name");
      };
    }
  },

  // Save Report as Draft or Submit
  saveReportData(status = "Draft") {
    const studentName = document.getElementById("report-student-name")?.value.trim();
    const subject = document.getElementById("report-subject")?.value.trim();
    const date = document.getElementById("report-date")?.value;
    const topic = document.getElementById("report-topic")?.value.trim();

    if (!studentName || !subject) {
      alert("Silakan pilih kelas bimbingan terlebih dahulu untuk menyimpan draft.");
      return;
    }

    const newReport = {
      id: "rep-" + Date.now(),
      studentName,
      subject,
      date: date || new Date().toISOString().split("T")[0],
      topic: topic || "Draft Sesi Belajar",
      learningObjectives: document.getElementById("report-objectives")?.value.trim() || "-",
      achievedResults: document.getElementById("report-results")?.value.trim() || "-",
      studentUnderstanding: document.querySelector("input[name='student_understanding']:checked")?.value || "Baik",
      understandingNotes: document.getElementById("report-understanding-notes")?.value.trim() || "",
      challenges: document.getElementById("report-challenges")?.value.trim() || "-",
      studentProgress: document.getElementById("report-progress")?.value.trim() || "-",
      nextRecommendations: document.getElementById("report-recommendations")?.value.trim() || "-",
      additionalNotes: document.getElementById("report-notes")?.value.trim() || "-",
      teachingExperience: document.getElementById("report-experience")?.value.trim() || "",
      photoSelfie: document.getElementById("photo-selfie-box")?.classList.contains("has-image") ? document.getElementById("preview-selfie-img")?.src : "",
      photoSelfieName: document.getElementById("photo-selfie-box")?.getAttribute("data-file-name") || "selfie_draft.jpg",
      photoProcess: document.getElementById("photo-process-box")?.classList.contains("has-image") ? document.getElementById("preview-process-img")?.src : "",
      photoProcessName: document.getElementById("photo-process-box")?.getAttribute("data-file-name") || "proses_draft.jpg",
      status: "Draft",
      createdAt: new Date().toISOString(),
      reviewerFeedback: "Laporan tersimpan sebagai Draft di browser Anda. Belum dikirimkan ke verifikator."
    };

    const reports = TutorStore.getReports();
    reports.unshift(newReport);
    TutorStore.saveReports(reports);

    if (typeof showToast !== "undefined") {
      showToast("Laporan berhasil disimpan sebagai Draft!", "info");
    } else {
      alert("Laporan berhasil disimpan sebagai Draft!");
    }

    // Switch to history tab
    this.renderReportsHistoryTable();
    document.getElementById("tab-btn-laporan-history")?.click();
  },

  // Submit Verified Report with mandatory validations (1-11 + 2 Photos)
  submitVerifiedReport() {
    const errors = [];
    const classId = document.getElementById("report-class-select")?.value;
    const studentName = document.getElementById("report-student-name")?.value.trim();
    const subject = document.getElementById("report-subject")?.value.trim();
    const date = document.getElementById("report-date")?.value;
    const topic = document.getElementById("report-topic")?.value.trim();
    const objectives = document.getElementById("report-objectives")?.value.trim();
    const results = document.getElementById("report-results")?.value.trim();
    const understanding = document.querySelector("input[name='student_understanding']:checked")?.value;
    const challenges = document.getElementById("report-challenges")?.value.trim();
    const progress = document.getElementById("report-progress")?.value.trim();
    const recommendations = document.getElementById("report-recommendations")?.value.trim();
    const notes = document.getElementById("report-notes")?.value.trim();
    const experience = document.getElementById("report-experience")?.value.trim(); // OPTIONAL

    const selfieLoaded = document.getElementById("photo-selfie-box")?.classList.contains("has-image");
    const processLoaded = document.getElementById("photo-process-box")?.classList.contains("has-image");

    if (!classId || !studentName) errors.push("Pilih kelas / nama siswa bimbingan.");
    if (!subject) errors.push("Mata pelajaran belum terisi.");
    if (!date) errors.push("Tanggal pembelajaran wajib diisi.");
    if (!topic) errors.push("Materi yang diajarkan wajib diisi.");
    if (!objectives) errors.push("Tujuan pembelajaran wajib diisi.");
    if (!results) errors.push("Hasil pembelajaran yang dicapai wajib diisi.");
    if (!understanding) errors.push("Pemahaman siswa terhadap materi wajib dipilih.");
    if (!challenges) errors.push("Kendala selama pembelajaran wajib diisi.");
    if (!progress) errors.push("Evaluasi dan perkembangan siswa wajib diisi.");
    if (!recommendations) errors.push("Rekomendasi materi untuk pertemuan berikutnya wajib diisi.");
    if (!notes) errors.push("Catatan tambahan wajib diisi.");

    // Photo validations
    if (!selfieLoaded) errors.push("Foto 1: Selfie bersama siswa wajib diunggah.");
    if (!processLoaded) errors.push("Foto 2: Dokumentasi proses pembelajaran wajib diunggah.");

    if (errors.length > 0) {
      alert("Mohon lengkapi seluruh kolom wajib berikut:\n\n• " + errors.join("\n• "));
      return;
    }

    // Build new verified report
    const newReport = {
      id: "rep-" + Date.now(),
      classId: classId,
      studentName,
      subject,
      date,
      topic,
      learningObjectives: objectives,
      achievedResults: results,
      studentUnderstanding: understanding,
      understandingNotes: document.getElementById("report-understanding-notes")?.value.trim() || "",
      challenges,
      studentProgress: progress,
      nextRecommendations: recommendations,
      additionalNotes: notes,
      teachingExperience: experience || "-",
      photoSelfie: document.getElementById("preview-selfie-img")?.src || "",
      photoSelfieName: document.getElementById("photo-selfie-box")?.getAttribute("data-file-name") || "selfie_terverifikasi.jpg",
      photoProcess: document.getElementById("preview-process-img")?.src || "",
      photoProcessName: document.getElementById("photo-process-box")?.getAttribute("data-file-name") || "dokumentasi_belajar.jpg",
      status: "Menunggu Verifikasi",
      createdAt: new Date().toISOString(),
      reviewerFeedback: "Laporan berhasil diterima dan masuk antrean verifikasi Quality Assurance EduKita."
    };

    const reports = TutorStore.getReports();
    reports.unshift(newReport);
    TutorStore.saveReports(reports);

    // Update session status if any matches
    const sessions = TutorStore.getSessions();
    const matchedSession = sessions.find(s => s.studentName === studentName && s.statusReport === "Belum Dilaporkan");
    if (matchedSession) {
      matchedSession.statusReport = "Menunggu Verifikasi";
      matchedSession.statusAttendance = "Lengkap (2 Foto)";
      matchedSession.reportId = newReport.id;
      TutorStore.saveSessions(sessions);
    }

    // Reset Form
    document.getElementById("tutor-report-form")?.reset();
    document.getElementById("photo-selfie-box")?.classList.remove("has-image");
    document.getElementById("photo-process-box")?.classList.remove("has-image");

    if (typeof showToast !== "undefined") {
      showToast("Laporan berhasil dikirim! Status: Menunggu Verifikasi.", "success");
    } else {
      alert("Laporan berhasil dikirim! Status: Menunggu Verifikasi.");
    }

    // Switch to history tab and update badges
    this.renderReportsHistoryTable();
    this.updateNotificationBadges();
    document.getElementById("tab-btn-laporan-history")?.click();
  },

  // Render Riwayat Laporan Table
  renderReportsHistoryTable() {
    const reports = TutorStore.getReports();
    const tbody = document.getElementById("reports-history-table-body");
    const countBadge = document.getElementById("reports-history-count-badge");

    if (countBadge) countBadge.textContent = reports.length;

    if (tbody) {
      if (reports.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" style="text-align: center; padding: 2.5rem; color: var(--brand-text-secondary);">
              Belum ada laporan mengajar yang dikirimkan atau disimpan sebagai draft.
            </td>
          </tr>
        `;
        return;
      }
      tbody.innerHTML = reports.map(rep => {
        let badgeClass = "badge-neutral";
        if (rep.status === "Disetujui") badgeClass = "badge-success";
        else if (rep.status === "Menunggu Verifikasi") badgeClass = "badge-warning";
        else if (rep.status === "Perlu Revisi") badgeClass = "badge-danger";
        else if (rep.status === "Draft") badgeClass = "badge-info";

        return `
          <tr>
            <td><strong>${rep.date}</strong></td>
            <td>
              <div style="font-weight: 700; color: var(--navy-900);">${rep.studentName}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${rep.topic}</div>
            </td>
            <td>${rep.subject}</td>
            <td>
              <span class="status-badge ${badgeClass}">${rep.status}</span>
            </td>
            <td>
              <span class="badge badge-green" style="font-size: 0.75rem;">
                <i data-lucide="camera" style="width: 12px; height: 12px;"></i> 2 Foto Lengkap
              </span>
            </td>
            <td>
              <div style="display: flex; gap: 0.35rem;">
                <button class="btn btn-secondary btn-sm" onclick="TutorDashboard.openReportDetailModal('${rep.id}')">
                  Lihat Detail
                </button>
                ${rep.status === "Draft" || rep.status === "Perlu Revisi" ? `
                  <button class="btn btn-outline-primary btn-sm" onclick="TutorDashboard.editReport('${rep.id}')">
                    Edit
                  </button>
                ` : ""}
              </div>
            </td>
          </tr>
        `;
      }).join("");

      if (window.lucide) window.lucide.createIcons();
    }
  },

  // Modal Detail Laporan Mengajar
  openReportDetailModal(reportId) {
    const reports = TutorStore.getReports();
    const report = reports.find(r => r.id === reportId) || reports[0];
    if (!report) return;

    const modalBody = document.getElementById("report-detail-modal-body");
    if (modalBody) {
      let badgeClass = "badge-warning";
      if (report.status === "Disetujui") badgeClass = "badge-success";
      else if (report.status === "Perlu Revisi") badgeClass = "badge-danger";

      modalBody.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; padding-bottom: 1.25rem; border-bottom: 1px solid var(--border-color);">
          <div>
            <span class="status-badge ${badgeClass}" style="margin-bottom: 0.5rem;">${report.status}</span>
            <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--navy-900);">${report.studentName} — ${report.subject}</h3>
            <p style="font-size: 0.8125rem; color: var(--text-muted);">Tanggal Pembelajaran: <strong>${report.date}</strong></p>
          </div>
          <div style="text-align: right; font-size: 0.75rem; color: var(--text-muted);">
            ID Laporan: <code>${report.id}</code>
          </div>
        </div>

        <!-- Dua Foto Dokumentasi -->
        <div style="margin-bottom: 1.75rem;">
          <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.75rem;">
            Dokumentasi Absensi Wajib (2 Foto Terverifikasi)
          </h4>
          <div class="dual-photo-grid" style="margin-bottom: 0.75rem;">
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 0.75rem; text-align: center;">
              <img src="${report.photoSelfie}" alt="Foto Selfie Bersama Siswa" style="width: 100%; height: 180px; object-fit: cover; border-radius: 10px; margin-bottom: 0.5rem;" onerror="this.src='../assets/images/hero-illustration.jpg'" />
              <div style="font-size: 0.75rem; font-weight: 700; color: var(--navy-900);">Foto 1: Selfie Bersama Siswa</div>
              <div style="font-size: 0.6875rem; color: var(--text-muted);">${report.photoSelfieName || 'selfie.jpg'}</div>
            </div>

            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 0.75rem; text-align: center;">
              <img src="${report.photoProcess}" alt="Dokumentasi Proses Belajar" style="width: 100%; height: 180px; object-fit: cover; border-radius: 10px; margin-bottom: 0.5rem;" onerror="this.src='../assets/images/tutor-banner.jpg'" />
              <div style="font-size: 0.75rem; font-weight: 700; color: var(--navy-900);">Foto 2: Proses Pembelajaran</div>
              <div style="font-size: 0.6875rem; color: var(--text-muted);">${report.photoProcessName || 'proses_belajar.jpg'}</div>
            </div>
          </div>
          <p style="font-size: 0.6875rem; color: #166534; background: #f0fdf4; padding: 0.4rem 0.75rem; border-radius: 8px; margin-top: 0.5rem; border: 1px solid #bbf7d0;">
            🔒 Dokumentasi internal EduKita berstandar privasi. Tidak dipublikasikan ke ranah umum.
          </p>
        </div>

        <!-- Rincian Hasil Pembelajaran -->
        <div style="display: flex; flex-direction: column; gap: 1rem; font-size: 0.875rem;">
          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">1. Materi yang Diajarkan:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.topic}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">2. Tujuan Pembelajaran:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.learningObjectives}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">3. Hasil Pembelajaran yang Dicapai:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.achievedResults}</div>
          </div>

          <div class="grid-responsive-2">
            <div>
              <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">4. Pemahaman Siswa:</strong>
              <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0; font-weight: 700; color: #0284c7;">
                ${report.studentUnderstanding}
              </div>
            </div>
            <div>
              <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">5. Catatan Pemahaman:</strong>
              <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">
                ${report.understandingNotes || '-'}
              </div>
            </div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">6. Kendala Selama Pembelajaran:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.challenges}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">7. Evaluasi dan Perkembangan Siswa:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.studentProgress}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">8. Rekomendasi Pertemuan Berikutnya:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.nextRecommendations}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">9. Catatan Tambahan:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${report.additionalNotes}</div>
          </div>

          ${report.teachingExperience && report.teachingExperience !== "-" ? `
            <div>
              <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">10. Pengalaman Mengajar (Opsional):</strong>
              <div style="background: #fffbeb; border: 1px solid #fde68a; padding: 0.75rem 1rem; border-radius: 8px; color: #92400e; font-style: italic;">
                "${report.teachingExperience}"
              </div>
            </div>
          ` : ""}

          <!-- Reviewer Note -->
          <div style="background: #f1f5f9; border-radius: 10px; padding: 0.875rem 1rem; border: 1px solid #cbd5e1; margin-top: 0.5rem;">
            <div style="font-size: 0.75rem; font-weight: 700; color: #475569; text-transform: uppercase;">Catatan Verifikator EduKita:</div>
            <div style="font-size: 0.8125rem; color: #334155; margin-top: 0.2rem;">
              ${report.reviewerFeedback || 'Sedang dalam antrean review tim.'}
            </div>
          </div>
        </div>
      `;
    }

    this.openModal("modal-report-detail");
  },

  // Edit Report (Draft or Perlu Revisi)
  editReport(reportId) {
    const reports = TutorStore.getReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    // Switch to Form tab
    document.getElementById("tab-btn-laporan-form")?.click();

    // Fill form
    const classSelect = document.getElementById("report-class-select");
    if (classSelect) {
      classSelect.value = report.classId || "";
    }
    const studentInput = document.getElementById("report-student-name");
    const subjectInput = document.getElementById("report-subject");
    const dateInput = document.getElementById("report-date");
    const topicInput = document.getElementById("report-topic");
    const objInput = document.getElementById("report-objectives");
    const resInput = document.getElementById("report-results");
    const notesInput = document.getElementById("report-understanding-notes");
    const chalInput = document.getElementById("report-challenges");
    const progInput = document.getElementById("report-progress");
    const recInput = document.getElementById("report-recommendations");
    const addNotesInput = document.getElementById("report-notes");
    const expInput = document.getElementById("report-experience");

    if (studentInput) studentInput.value = report.studentName;
    if (subjectInput) subjectInput.value = report.subject;
    if (dateInput) dateInput.value = report.date;
    if (topicInput) topicInput.value = report.topic;
    if (objInput) objInput.value = report.learningObjectives;
    if (resInput) resInput.value = report.achievedResults;

    const radio = document.querySelector(`input[name='student_understanding'][value='${report.studentUnderstanding}']`);
    if (radio) radio.checked = true;

    if (notesInput) notesInput.value = report.understandingNotes || "";
    if (chalInput) chalInput.value = report.challenges;
    if (progInput) progInput.value = report.studentProgress;
    if (recInput) recInput.value = report.nextRecommendations;
    if (addNotesInput) addNotesInput.value = report.additionalNotes;
    if (expInput) expInput.value = (report.teachingExperience && report.teachingExperience !== "-") ? report.teachingExperience : "";

    // Previews
    if (report.photoSelfie) {
      const box = document.getElementById("photo-selfie-box");
      const img = document.getElementById("preview-selfie-img");
      if (box && img) {
        img.src = report.photoSelfie;
        box.classList.add("has-image");
        box.setAttribute("data-file-loaded", "true");
        box.setAttribute("data-file-name", report.photoSelfieName || "selfie.jpg");
      }
    }
    if (report.photoProcess) {
      const box = document.getElementById("photo-process-box");
      const img = document.getElementById("preview-process-img");
      if (box && img) {
        img.src = report.photoProcess;
        box.classList.add("has-image");
        box.setAttribute("data-file-loaded", "true");
        box.setAttribute("data-file-name", report.photoProcessName || "proses.jpg");
      }
    }

    if (typeof showToast !== "undefined") {
      showToast("Data laporan siap diedit. Silakan perbarui dan kirim ulang.", "info");
    }
  },

  // ========================================================================
  // 7. VIEW 4: PROFIL TUTOR
  // ========================================================================
  renderProfileView() {
    const profile = TutorStore.getProfile();
    const isEditMode = this.isProfileEditMode || false;

    // Toggle Edit Mode Buttons
    const btnToggleEdit = document.getElementById("btn-profile-toggle-edit");
    const btnSaveProfile = document.getElementById("btn-profile-save");
    const btnPublicPreview = document.getElementById("btn-profile-public-preview");

    if (btnToggleEdit) {
      btnToggleEdit.textContent = isEditMode ? "Batal Edit" : "Edit Profil";
      btnToggleEdit.onclick = () => {
        this.isProfileEditMode = !this.isProfileEditMode;
        this.renderProfileView();
      };
    }

    if (btnSaveProfile) {
      btnSaveProfile.style.display = isEditMode ? "inline-flex" : "none";
      btnSaveProfile.onclick = () => {
        this.saveProfileChanges();
      };
    }

    if (btnPublicPreview) {
      btnPublicPreview.onclick = () => {
        this.openPublicProfilePreview();
      };
    }

    // Populate Fields
    const fields = [
      { id: "prof-name", val: profile.name },
      { id: "prof-title", val: profile.title },
      { id: "prof-birthplace", val: profile.birthPlace },
      { id: "prof-birthdate", val: profile.birthDate },
      { id: "prof-gender", val: profile.gender },
      { id: "prof-student-status", val: profile.studentStatus },
      { id: "prof-university", val: profile.university },
      { id: "prof-major", val: profile.major },
      { id: "prof-semester", val: profile.semester },
      { id: "prof-nim", val: profile.nim },
      { id: "prof-email", val: profile.email },
      { id: "prof-wa", val: profile.whatsapp },
      { id: "prof-altphone", val: profile.altPhone },
      { id: "prof-province", val: profile.province },
      { id: "prof-city", val: profile.city },
      { id: "prof-district", val: profile.district },
      { id: "prof-address", val: profile.address },
      { id: "prof-postal", val: profile.postalCode },
      { id: "prof-bio", val: profile.bio },
      { id: "prof-teaching-style", val: profile.teachingStyle },
      { id: "prof-reason", val: profile.reasonJoining },
      { id: "prof-motivation", val: profile.motivation },
      // Education
      { id: "prof-edu-univ", val: profile.education?.university },
      { id: "prof-edu-major", val: profile.education?.major },
      { id: "prof-edu-level", val: profile.education?.level },
      { id: "prof-edu-start", val: profile.education?.startYear },
      { id: "prof-edu-grad", val: profile.education?.gradYear },
      // Emergency
      { id: "prof-em-name", val: profile.emergencyContact?.name },
      { id: "prof-em-rel", val: profile.emergencyContact?.relation },
      { id: "prof-em-phone", val: profile.emergencyContact?.phone },
      // Bank
      { id: "prof-bank-name", val: profile.bankAccount?.bankName },
      { id: "prof-bank-owner", val: profile.bankAccount?.accountName },
      { id: "prof-bank-number", val: profile.bankAccount?.accountNumber }
    ];

    fields.forEach(f => {
      const el = document.getElementById(f.id);
      if (el) {
        el.value = f.val || "";
        if (f.id === "prof-nim") {
          el.readOnly = true; // NIM locked for internal verification
        } else {
          el.readOnly = !isEditMode;
        }
      }
    });

    // Subnav Sections Switching
    document.querySelectorAll(".profile-subnav-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll(".profile-subnav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const targetSection = btn.getAttribute("data-section");
        document.querySelectorAll(".profile-section-panel").forEach(sec => {
          if (sec.id === targetSection) {
            sec.style.display = "block";
          } else {
            sec.style.display = "none";
          }
        });
      };
    });

    // Tutor Profile Avatar Controls
    this.bindTutorAvatarControls();

    // Populate Dynamic Sections E, F, G, H, J
    this.renderProfileDynamicSections(profile);

    // Profile Progress Calculation
    const pct = this.calculateProfileCompletion(profile);

    const progressMeter = document.getElementById("profile-meter-fill");
    const progressText = document.getElementById("profile-progress-pct");
    if (progressMeter) progressMeter.style.width = `${pct}%`;
    if (progressText) progressText.textContent = `${pct}%`;
  },

  bindTutorAvatarControls() {
    const profile = TutorStore.getProfile();
    const previewEl = document.getElementById("prof-avatar-preview");
    if (previewEl) {
      previewEl.src = resolveTutorAvatar(profile.avatar, profile.name);
    }

    const inputFile = document.getElementById("prof-avatar-input");
    const inputCameraFallback = document.getElementById("prof-avatar-camera-fallback");
    const btnUpload = document.getElementById("btn-upload-tutor-avatar");
    const btnCamera = document.getElementById("btn-camera-tutor-avatar");
    const btnRemove = document.getElementById("btn-remove-tutor-avatar");

    const processAvatarFile = async (file, srcInput) => {
      if (!file) return;
      if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
        alert("Format foto profil harus JPG, JPEG, atau PNG.");
        if (srcInput) srcInput.value = "";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran foto maksimal 5 MB.");
        if (srcInput) srcInput.value = "";
        return;
      }
      const dataUrl = (typeof compressImageToDataURL === "function")
        ? await compressImageToDataURL(file, 320, 0.82)
        : await new Promise(res => {
            const r = new FileReader();
            r.onload = ev => res(ev.target.result);
            r.readAsDataURL(file);
          });
      this.updateTutorAvatarEverywhere(dataUrl);
      if (typeof showToast !== "undefined") {
        showToast("Foto profil tutor berhasil diperbarui!", "success");
      }
    };

    if (inputFile) inputFile.onchange = (e) => processAvatarFile(e.target.files[0], inputFile);
    if (inputCameraFallback) inputCameraFallback.onchange = (e) => processAvatarFile(e.target.files[0], inputCameraFallback);
    if (btnUpload && inputFile) btnUpload.onclick = () => inputFile.click();
    if (btnCamera) btnCamera.onclick = () => this.openCameraModal("avatar");
    if (btnRemove) {
      btnRemove.onclick = () => {
        this.updateTutorAvatarEverywhere("");
        if (typeof showToast !== "undefined") showToast("Foto profil dihapus (menggunakan inisial nama).", "info");
      };
    }
  },

  updateTutorAvatarEverywhere(newAvatar) {
    const profile = TutorStore.getProfile();
    profile.avatar = newAvatar;
    TutorStore.saveProfile(profile);

    if (typeof EduStorage !== "undefined") {
      const auth = EduStorage.getAuth();
      if (auth) {
        auth.avatar = newAvatar;
        EduStorage.setAuth(auth);
        EduStorage.saveUser({ ...auth, avatar: newAvatar });
      }
      const regTutors = EduStorage.getRegisteredTutors();
      const target = regTutors.find(t => t.id === profile.id || (profile.email && t.email === profile.email));
      if (target) {
        target.avatar = newAvatar;
        EduStorage.saveRegisteredTutor(target);
      }
    }

    const previewEl = document.getElementById("prof-avatar-preview");
    if (previewEl) previewEl.src = resolveTutorAvatar(newAvatar, profile.name);
    this.updateNotificationBadges();
    const pct = this.calculateProfileCompletion(profile);
    const progressMeter = document.getElementById("profile-meter-fill");
    const progressText = document.getElementById("profile-progress-pct");
    if (progressMeter) progressMeter.style.width = `${pct}%`;
    if (progressText) progressText.textContent = `${pct}%`;
  },

  renderProfileDynamicSections(profile) {
    // Section E: Doc Proof
    const eduDocEl = document.getElementById("prof-edu-doc-badge");
    if (eduDocEl) {
      if (profile.education?.docProofName) {
        eduDocEl.innerHTML = `
          <div class="document-attached-badge">
            <i data-lucide="file-check" style="width: 14px; height: 14px;"></i>
            <span>Dokumen Bukti Mahasiswa: <strong>${profile.education.docProofName}</strong> (${profile.status || "Terverifikasi"})</span>
          </div>
        `;
      } else {
        eduDocEl.innerHTML = `<p style="font-size: 0.75rem; color: var(--brand-text-secondary); font-style: italic;">Belum ada dokumen bukti pendidikan yang diunggah.</p>`;
      }
    }

    // Section F: Experiences
    const expEl = document.getElementById("prof-experiences-list");
    if (expEl) {
      const list = profile.experiences || [];
      if (list.length === 0) {
        expEl.innerHTML = `<p style="font-size: 0.8125rem; color: var(--brand-text-secondary); font-style: italic;">Belum ada catatan pengalaman mengajar yang ditambahkan.</p>`;
      } else {
        expEl.innerHTML = list.map(exp => `
          <div style="background: var(--brand-bg); border: 1px solid var(--brand-border); border-radius: var(--radius-btn); padding: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem;">
              <h4 style="font-size: 0.875rem; font-weight: 800; color: var(--brand-navy);">${exp.title}</h4>
              <span class="status-badge badge-info">${exp.period || "-"}</span>
            </div>
            <div style="color: var(--brand-primary); font-size: 0.8125rem; font-weight: 700; margin-top: 0.2rem;">${exp.institution || "-"}${exp.position ? " — " + exp.position : ""}</div>
            <p style="font-size: 0.75rem; color: var(--brand-text-secondary); margin-top: 0.35rem; line-height: 1.4;">${exp.description || ""}</p>
          </div>
        `).join("");
      }
    }

    // Section G: Achievements
    const achEl = document.getElementById("prof-achievements-list");
    if (achEl) {
      const list = profile.achievements || [];
      if (list.length === 0) {
        achEl.innerHTML = `<p style="font-size: 0.8125rem; color: var(--brand-text-secondary); font-style: italic;">Belum ada prestasi atau sertifikasi yang dicantumkan.</p>`;
      } else {
        achEl.innerHTML = list.map(ach => `
          <div style="background: var(--brand-bg); border: 1px solid var(--brand-border); border-radius: var(--radius-btn); padding: 1rem;">
            <div style="font-size: 0.875rem; font-weight: 800; color: var(--brand-navy);">${ach.title} (${ach.year || "-"})</div>
            <div style="font-size: 0.75rem; color: var(--brand-primary); font-weight: 700; margin-top: 0.15rem;">Penyelenggara: ${ach.organizer || "-"}</div>
            ${ach.docName ? `
              <div style="margin-top: 0.4rem; display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.6875rem; color: var(--brand-success); background: var(--brand-success-light); padding: 0.2rem 0.5rem; border-radius: 6px;">
                <i data-lucide="check" style="width: 12px; height: 12px;"></i> Sertifikat Terverifikasi: ${ach.docName}
              </div>
            ` : ""}
          </div>
        `).join("");
      }
    }

    // Section H: Portfolios
    const portEl = document.getElementById("prof-portfolios-list");
    if (portEl) {
      const list = profile.portfolios || [];
      if (list.length === 0) {
        portEl.innerHTML = `<p style="font-size: 0.8125rem; color: var(--brand-text-secondary); font-style: italic;">Belum ada portofolio atau karya ajar yang dilampirkan.</p>`;
      } else {
        portEl.innerHTML = list.map(p => `
          <div style="background: var(--brand-bg); border: 1px solid var(--brand-border); border-radius: var(--radius-btn); padding: 1rem;">
            <div style="font-size: 0.875rem; font-weight: 800; color: var(--brand-navy);">${p.title}</div>
            <p style="font-size: 0.75rem; color: var(--brand-text-secondary); margin-top: 0.25rem;">${p.description || ""}</p>
            ${p.link ? `
              <a href="${p.link}" target="_blank" rel="noopener" style="font-size: 0.75rem; color: var(--brand-primary); font-weight: 700; margin-top: 0.4rem; display: inline-flex; align-items: center; gap: 0.25rem;">
                <i data-lucide="link" style="width: 12px; height: 12px;"></i> Buka Tautan Portofolio
              </a>
            ` : ""}
          </div>
        `).join("");
      }
    }

    // Section J: Bank Doc Proof
    const bankDocEl = document.getElementById("prof-bank-doc-badge");
    if (bankDocEl) {
      if (profile.bankAccount?.docProofName) {
        bankDocEl.innerHTML = `
          <div class="document-attached-badge">
            <i data-lucide="file-check" style="width: 14px; height: 14px;"></i>
            <span>Bukti Buku Tabungan: <strong>${profile.bankAccount.docProofName}</strong> (Terverifikasi)</span>
          </div>
        `;
      } else {
        bankDocEl.innerHTML = `<p style="font-size: 0.75rem; color: var(--brand-text-secondary); font-style: italic;">Lengkapi detail rekening bank untuk pencairan honorarium.</p>`;
      }
    }

    if (window.lucide) window.lucide.createIcons();
  },

  // Save Profile Changes to Storage
  saveProfileChanges() {
    const profile = TutorStore.getProfile();
    const val = (id) => document.getElementById(id)?.value?.trim() ?? "";

    profile.name = val("prof-name") || profile.name;
    profile.title = val("prof-title");
    profile.birthPlace = val("prof-birthplace");
    profile.birthDate = document.getElementById("prof-birthdate")?.value ?? "";
    profile.gender = val("prof-gender");
    profile.studentStatus = val("prof-student-status");
    profile.university = val("prof-university");
    profile.major = val("prof-major");
    profile.semester = val("prof-semester");
    profile.email = val("prof-email") || profile.email;
    profile.whatsapp = val("prof-wa");
    profile.altPhone = val("prof-altphone");
    profile.province = val("prof-province");
    profile.city = val("prof-city");
    profile.district = val("prof-district");
    profile.address = val("prof-address");
    profile.postalCode = val("prof-postal");
    profile.bio = val("prof-bio");
    profile.teachingStyle = val("prof-teaching-style");
    profile.reasonJoining = val("prof-reason");
    profile.motivation = val("prof-motivation");

    if (!profile.education) profile.education = {};
    profile.education.university = val("prof-edu-univ");
    profile.education.major = val("prof-edu-major");
    profile.education.level = val("prof-edu-level");
    profile.education.startYear = val("prof-edu-start");
    profile.education.gradYear = val("prof-edu-grad");

    if (!profile.emergencyContact) profile.emergencyContact = {};
    profile.emergencyContact.name = val("prof-em-name");
    profile.emergencyContact.relation = val("prof-em-rel");
    profile.emergencyContact.phone = val("prof-em-phone");

    if (!profile.bankAccount) profile.bankAccount = {};
    profile.bankAccount.bankName = val("prof-bank-name");
    profile.bankAccount.accountName = val("prof-bank-owner");
    profile.bankAccount.accountNumber = val("prof-bank-number");

    TutorStore.saveProfile(profile);

    // Sync auth & public catalog user
    if (typeof EduStorage !== "undefined") {
      const auth = EduStorage.getAuth();
      if (auth) {
        auth.name = profile.name;
        auth.email = profile.email;
        EduStorage.setAuth(auth);
        EduStorage.saveUser({ ...auth, name: profile.name, email: profile.email, city: profile.city, university: profile.university, major: profile.major });
      }
      const regTutors = EduStorage.getRegisteredTutors();
      const target = regTutors.find(t => t.id === profile.id || (profile.email && t.email === profile.email));
      if (target) {
        target.name = profile.name;
        target.title = profile.title || target.title;
        target.bio = profile.bio || target.bio;
        target.university = profile.university ? `${profile.university}${profile.major ? " - " + profile.major : ""}` : target.university;
        EduStorage.saveRegisteredTutor(target);
      }
    }

    this.isProfileEditMode = false;
    this.renderProfileView();
    this.updateNotificationBadges();

    if (typeof showToast !== "undefined") {
      showToast("Profil Anda berhasil diperbarui dan disimpan!", "success");
    } else {
      alert("Profil Anda berhasil diperbarui dan disimpan!");
    }
  },

  // Modal Pratinjau Profil Publik (HANYA INFORMASI PROFESIONAL, TANPA DATA PRIVAT)
  openPublicProfilePreview() {
    const profile = TutorStore.getProfile();
    const modalBody = document.getElementById("public-profile-modal-body");

    if (modalBody) {
      const avatarSrc = resolveTutorAvatar(profile.avatar, profile.name);
      const isVerified = profile.status === "Terverifikasi";
      const ratingText = profile.rating > 0
        ? `⭐ ${profile.rating} / 5.0 (${profile.totalSessions || 0} Sesi Mengajar)`
        : "Tutor Baru (Belum ada ulasan sesi)";

      modalBody.innerHTML = `
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 0.75rem 1rem; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8125rem; color: #166534;">
          <i data-lucide="shield-check" style="width: 18px; height: 18px; color: #16a34a; flex-shrink: 0;"></i>
          <span>
            <strong>Pratinjau Publik Aktif:</strong> Siswa hanya melihat info profesional di bawah ini. Alamat domisili lengkap, nomor rekening, kontak darurat, dan NIM secara otomatis <strong>disembunyikan</strong>.
          </span>
        </div>

        <div class="profile-preview-header">
          <img src="${avatarSrc}" alt="${profile.name}" style="width: 80px; height: 80px; border-radius: 20px; object-fit: cover; border: 3px solid #ffffff; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.15);" />
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
              <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--navy-900);">${profile.name || "Mitra Tutor"}</h3>
              <span class="badge ${isVerified ? "badge-green" : "badge-gold"}" style="font-size: 0.75rem;">
                <i data-lucide="${isVerified ? "check" : "clock"}" style="width: 12px; height: 12px;"></i> ${profile.status || "Menunggu Verifikasi"}
              </span>
            </div>
            <p style="font-size: 0.875rem; color: var(--primary-600); font-weight: 700;">${profile.title || "Mitra Pengajar EduKita"}</p>
            <p style="font-size: 0.8125rem; color: var(--text-muted);">${profile.university || "-"} ${profile.major ? "• " + profile.major : ""}</p>
            <div style="margin-top: 0.4rem; font-size: 0.8125rem; color: #d97706; font-weight: 800;">
              ${ratingText}
            </div>
          </div>
        </div>

        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.35rem;">Tentang Tutor &amp; Pendekatan Mengajar</h4>
          <p style="font-size: 0.875rem; color: var(--navy-700); line-height: 1.5; margin-bottom: 0.75rem;">
            ${profile.bio || "Belum ada deskripsi bio profesional yang ditambahkan."}
          </p>
          <div style="background: #f8fafc; padding: 0.875rem 1rem; border-radius: 12px; border: 1px solid #e2e8f0; font-size: 0.8125rem;">
            <strong style="color: var(--navy-900);">Gaya Mengajar:</strong> ${profile.teachingStyle || "Belum diisi"}
          </div>
        </div>

        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.5rem;">Keahlian Utama</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
            ${(profile.skills && profile.skills.length > 0) ? profile.skills.map(s => `
              <span style="background: #e0f2fe; color: #0369a1; padding: 0.25rem 0.65rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700;">
                ${s}
              </span>
            `).join("") : `<span style="font-size: 0.8125rem; color: var(--text-muted); font-style: italic;">Belum ada keahlian yang ditambahkan.</span>`}
          </div>
        </div>

        <div>
          <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.5rem;">Pengalaman &amp; Portofolio</h4>
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            ${(profile.experiences && profile.experiences.length > 0) ? profile.experiences.map(exp => `
              <div style="padding: 0.75rem 1rem; background: #f8fafc; border-radius: 10px; border: 1px solid #e2e8f0; font-size: 0.8125rem;">
                <div style="font-weight: 800; color: var(--navy-900);">${exp.title} (${exp.period})</div>
                <div style="color: var(--primary-600); font-weight: 600;">${exp.institution}</div>
                <div style="color: var(--text-muted); margin-top: 0.2rem;">${exp.description}</div>
              </div>
            `).join("") : `<p style="font-size: 0.8125rem; color: var(--text-muted); font-style: italic;">Belum ada pengalaman yang ditampilkan.</p>`}
          </div>
        </div>
      `;
    }

    this.openModal("modal-public-profile");
  },

  // ========================================================================
  // 8. VIEW 5: PENGAJUAN FEE MENGAJAR (WHATSAPP INTEGRATION)
  // ========================================================================
  renderFeeView(params = {}) {
    const profile = TutorStore.getProfile();
    const sessions = TutorStore.getSessions();
    const fees = TutorStore.getFees();
    const isDemo = TutorStore.isDemoTutor();

    // Summary Metrics (0 untuk tutor baru, base historis hanya untuk akun demo)
    const completedSessions = sessions.filter(s => s.statusReport !== "Belum Dilaporkan").length + (isDemo ? 24 : 0);

    const claimableSessions = sessions.filter(s => s.statusReport === "Disetujui" && s.feeStatus === "Belum Diajukan");
    const claimableTotal = claimableSessions.reduce((acc, curr) => acc + (curr.feeAmount || 150000), 0) + (isDemo ? 620000 : 0);

    const pendingClaims = fees.filter(f => f.status === "Menunggu Verifikasi");
    const pendingTotal = pendingClaims.reduce((acc, curr) => acc + curr.feeAmount, 0) + (isDemo ? 1050000 : 0);

    const paidClaims = fees.filter(f => f.status === "Telah Dibayarkan");
    const paidTotal = paidClaims.reduce((acc, curr) => acc + curr.feeAmount, 0) + (isDemo ? 4350000 : 0);

    document.getElementById("fee-stat-completed-sessions").textContent = `${completedSessions} Sesi`;
    document.getElementById("fee-stat-claimable").textContent = `Rp ${claimableTotal.toLocaleString("id-ID")}`;
    document.getElementById("fee-stat-pending").textContent = `Rp ${pendingTotal.toLocaleString("id-ID")}`;
    document.getElementById("fee-stat-paid").textContent = `Rp ${paidTotal.toLocaleString("id-ID")}`;

    // Populate Eligible Sessions Dropdown
    const sessionSelect = document.getElementById("fee-session-select");
    const tutorNameInput = document.getElementById("fee-tutor-name");
    const studentNameInput = document.getElementById("fee-student-name");
    const subjectInput = document.getElementById("fee-subject");
    const sessionDateInput = document.getElementById("fee-session-date");
    const meetingsCountInput = document.getElementById("fee-meetings-count");
    const feeAmountInput = document.getElementById("fee-amount");
    const waPreviewBox = document.getElementById("fee-wa-message-preview");
    const sessionStatusAlert = document.getElementById("fee-session-eligibility-alert");
    const btnSubmitWA = document.getElementById("btn-submit-fee-wa");

    if (tutorNameInput) tutorNameInput.value = profile.name;

    if (sessionSelect) {
      sessionSelect.innerHTML = `<option value="">-- Pilih Sesi Mengajar yang Selesai --</option>` + 
        sessions.map(s => `
          <option value="${s.id}" data-report-status="${s.statusReport}" data-fee-status="${s.feeStatus}" ${params.prefillSessionId === s.id ? "selected" : ""}>
            ${s.date} — ${s.studentName} (${s.subject}) [Laporan: ${s.statusReport}]
          </option>
        `).join("");

      const updateFeeForm = () => {
        const selectedId = sessionSelect.value;
        const targetSes = sessions.find(s => s.id === selectedId);

        if (!targetSes) {
          if (studentNameInput) studentNameInput.value = "";
          if (subjectInput) subjectInput.value = "";
          if (sessionDateInput) sessionDateInput.value = "";
          if (meetingsCountInput) meetingsCountInput.value = "1";
          if (feeAmountInput) feeAmountInput.value = "Rp 150.000";
          if (sessionStatusAlert) sessionStatusAlert.style.display = "none";
          if (btnSubmitWA) btnSubmitWA.disabled = false;
          this.updateWAMessagePreview();
          return;
        }

        if (studentNameInput) studentNameInput.value = targetSes.studentName;
        if (subjectInput) subjectInput.value = targetSes.subject;
        if (sessionDateInput) sessionDateInput.value = targetSes.date;
        if (meetingsCountInput) meetingsCountInput.value = "1";
        if (feeAmountInput) feeAmountInput.value = `Rp ${(targetSes.feeAmount || 150000).toLocaleString("id-ID")}`;

        // Verify that report is "Disetujui" before fee can be claimed!
        if (targetSes.statusReport !== "Disetujui") {
          if (sessionStatusAlert) {
            sessionStatusAlert.style.display = "block";
            sessionStatusAlert.className = "privacy-alert-box";
            sessionStatusAlert.style.background = "#fffbeb";
            sessionStatusAlert.style.borderColor = "#fde68a";
            sessionStatusAlert.innerHTML = `
              <i data-lucide="alert-triangle" style="color: #d97706; width: 18px; height: 18px;"></i>
              <div style="font-size: 0.8125rem; color: #92400e;">
                <strong>Perhatian:</strong> Sesi ini belum dapat diajukan fee karena laporan mengajar berstatus <strong>${targetSes.statusReport}</strong>. Sesuai SOP EduKita, pengajuan fee hanya dapat diajukan setelah laporan mengajar diverifikasi dan <strong>Disetujui</strong>.
              </div>
            `;
          }
          if (btnSubmitWA) btnSubmitWA.disabled = true;
        } else if (targetSes.feeStatus === "Telah Dibayarkan") {
          if (sessionStatusAlert) {
            sessionStatusAlert.style.display = "block";
            sessionStatusAlert.innerHTML = `
              <i data-lucide="check-circle" style="color: #10b981; width: 18px; height: 18px;"></i>
              <div style="font-size: 0.8125rem; color: #065f46;">
                <strong>Informasi:</strong> Fee untuk sesi ini <strong>Telah Dibayarkan</strong> ke rekening Anda.
              </div>
            `;
          }
          if (btnSubmitWA) btnSubmitWA.disabled = true;
        } else {
          if (sessionStatusAlert) sessionStatusAlert.style.display = "none";
          if (btnSubmitWA) btnSubmitWA.disabled = false;
        }

        this.updateWAMessagePreview();
      };

      sessionSelect.onchange = updateFeeForm;
      if (params.prefillSessionId) {
        updateFeeForm();
      } else {
        updateFeeForm();
      }
    }

    // WhatsApp Submit Action
    if (btnSubmitWA) {
      btnSubmitWA.onclick = (e) => {
        e.preventDefault();
        this.submitFeeViaWhatsApp();
      };
    }

    // Render Fee Claims History Table
    this.renderFeeHistoryTable();
  },

  // Generate WA formatted message preview
  updateWAMessagePreview() {
    const profile = TutorStore.getProfile();
    const tutorName = document.getElementById("fee-tutor-name")?.value.trim() || profile.name || "[Nama Tutor]";
    const studentName = document.getElementById("fee-student-name")?.value.trim() || "[Nama Siswa]";
    const subject = document.getElementById("fee-subject")?.value.trim() || "[Mata Pelajaran]";
    const date = document.getElementById("fee-session-date")?.value || "[Tanggal Mengajar]";
    const meetings = document.getElementById("fee-meetings-count")?.value || "1 Sesi";
    const fee = document.getElementById("fee-amount")?.value || "Rp 150.000";

    const msg = `Halo Admin EduKita, saya ingin mengajukan fee mengajar.

Nama Tutor: ${tutorName}
Nama Siswa: ${studentName}
Mata Pelajaran: ${subject}
Tanggal Mengajar: ${date}
Jumlah Pertemuan: ${meetings}
Total Fee: ${fee}

Saya telah menyelesaikan sesi pembelajaran dan mengisi laporan mengajar.

Mohon bantuannya untuk proses verifikasi pengajuan fee. Terima kasih.`;

    const previewBubble = document.getElementById("wa-message-text-bubble");
    if (previewBubble) {
      previewBubble.textContent = msg;
    }
    return msg;
  },

  // Submit Fee via WhatsApp URL
  submitFeeViaWhatsApp() {
    const studentName = document.getElementById("fee-student-name")?.value.trim();
    const subject = document.getElementById("fee-subject")?.value.trim();
    const date = document.getElementById("fee-session-date")?.value;
    const meetings = document.getElementById("fee-meetings-count")?.value;
    const feeStr = document.getElementById("fee-amount")?.value.replace(/[^\d]/g, "") || "150000";
    const feeAmount = parseInt(feeStr, 10);
    const notes = document.getElementById("fee-notes")?.value.trim();

    if (!studentName || !subject || !date) {
      alert("Silakan pilih sesi mengajar yang valid terlebih dahulu.");
      return;
    }

    const message = this.updateWAMessagePreview();
    const adminPhone = EDUKITA_ADMIN_CONFIG.adminWhatsApp;
    const waUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;

    // Create new Fee Claim record with status "Menunggu Verifikasi"
    const newClaim = {
      id: "fee-" + Date.now(),
      tutorName: TutorStore.getProfile().name,
      studentName,
      subject,
      sessionDate: date,
      meetingsCount: parseInt(meetings, 10) || 1,
      feeAmount,
      claimDate: new Date().toISOString().split("T")[0],
      paymentDate: "-",
      status: "Menunggu Verifikasi",
      notes: notes || "Pengajuan via WhatsApp terkirim. Menunggu verifikasi mutasi."
    };

    const fees = TutorStore.getFees();
    fees.unshift(newClaim);
    TutorStore.saveFees(fees);

    // Update session feeStatus
    const sessions = TutorStore.getSessions();
    const targetSession = sessions.find(s => s.studentName === studentName && s.date === date);
    if (targetSession) {
      targetSession.feeStatus = "Menunggu Verifikasi";
      TutorStore.saveSessions(sessions);
    }

    // Launch WhatsApp in new tab
    window.open(waUrl, "_blank");

    if (typeof showToast !== "undefined") {
      showToast("Pesan WhatsApp telah disiapkan! Pengajuan fee berstatus: Menunggu Verifikasi.", "success");
    } else {
      alert("Pesan WhatsApp telah dibuka. Status pengajuan fee kini: Menunggu Verifikasi.");
    }

    // Refresh fee view and table
    this.renderFeeView();
    this.updateNotificationBadges();
  },

  // Render Fee History Table
  renderFeeHistoryTable() {
    const fees = TutorStore.getFees();
    const tbody = document.getElementById("fee-history-table-body");

    if (tbody) {
      if (fees.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--brand-text-secondary);">
              Belum ada riwayat pengajuan pencairan fee mengajar.
            </td>
          </tr>
        `;
        return;
      }
      tbody.innerHTML = fees.map(f => {
        let badgeClass = "badge-warning";
        if (f.status === "Telah Dibayarkan" || f.status === "Disetujui") badgeClass = "badge-success";
        else if (f.status === "Ditolak") badgeClass = "badge-danger";
        else if (f.status === "Belum Diajukan") badgeClass = "badge-neutral";

        return `
          <tr>
            <td><code>${f.id}</code></td>
            <td>${f.claimDate}</td>
            <td>
              <strong>${f.studentName}</strong>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${f.subject} (${f.sessionDate})</div>
            </td>
            <td>${f.meetingsCount} Pertemuan</td>
            <td><strong>Rp ${f.feeAmount.toLocaleString("id-ID")}</strong></td>
            <td>
              <span class="status-badge ${badgeClass}">${f.status}</span>
            </td>
            <td>
              <div style="font-size: 0.75rem; color: var(--text-muted); max-width: 200px;">
                ${f.notes}
              </div>
            </td>
          </tr>
        `;
      }).join("");

      if (window.lucide) window.lucide.createIcons();
    }
  },

  // ========================================================================
  // 9. VIEW 6: MODUL PEMBELAJARAN
  // ========================================================================
  renderModulesView(params = {}) {
    const classes = TutorStore.getClasses();
    const modules = TutorStore.getModules();

    // Tabs inside Modul: Daftar Modul vs Unggah Modul Baru
    const tabListBtn = document.getElementById("tab-btn-modul-list");
    const tabUploadBtn = document.getElementById("tab-btn-modul-upload");
    const panelList = document.getElementById("tab-panel-modul-list");
    const panelUpload = document.getElementById("tab-panel-modul-upload");

    if (tabListBtn && tabUploadBtn && panelList && panelUpload) {
      tabListBtn.onclick = () => {
        tabListBtn.classList.add("active");
        tabUploadBtn.classList.remove("active");
        panelList.style.display = "block";
        panelUpload.style.display = "none";
      };

      tabUploadBtn.onclick = () => {
        tabUploadBtn.classList.add("active");
        tabListBtn.classList.remove("active");
        panelList.style.display = "none";
        panelUpload.style.display = "block";
      };

      if (params.openUpload) {
        tabUploadBtn.click();
      } else {
        tabListBtn.click();
      }
    }

    // Populate target class dropdown in module upload form
    const classSelect = document.getElementById("modul-target-class");
    if (classSelect) {
      classSelect.innerHTML = `<option value="">-- Pilih Kelas Siswa Tujuan --</option>` + 
        classes.map(c => `
          <option value="${c.id}" ${params.targetClassId === c.id ? "selected" : ""}>
            ${c.studentName} — ${c.subject} (${c.level})
          </option>
        `).join("");
    }

    // Module File Dropzone Handling
    const dropzone = document.getElementById("modul-file-dropzone");
    const fileInput = document.getElementById("modul-file-input");
    const fileAttachedBadge = document.getElementById("modul-attached-file-badge");

    if (dropzone && fileInput) {
      dropzone.onclick = () => fileInput.click();

      fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const allowedExt = ["pdf", "doc", "docx", "ppt", "pptx"];
        const ext = file.name.split(".").pop().toLowerCase();
        if (!allowedExt.includes(ext)) {
          alert("Format file tidak didukung. Mohon gunakan PDF, DOC, DOCX, PPT, atau PPTX.");
          fileInput.value = "";
          return;
        }

        const sizeMB = (file.size / (1024 * 1024)).toFixed(1) + " MB";
        dropzone.setAttribute("data-file-name", file.name);
        dropzone.setAttribute("data-file-size", sizeMB);

        if (fileAttachedBadge) {
          fileAttachedBadge.style.display = "inline-flex";
          fileAttachedBadge.innerHTML = `<i data-lucide="paperclip" style="width: 14px; height: 14px;"></i> ${file.name} (${sizeMB})`;
          if (window.lucide) window.lucide.createIcons();
        }
      };
    }

    // Submit Module Form
    const btnSaveModuleDraft = document.getElementById("btn-modul-save-draft");
    const btnPublishModule = document.getElementById("btn-modul-publish");

    if (btnSaveModuleDraft) {
      btnSaveModuleDraft.onclick = () => this.saveModuleData("Draft");
    }

    if (btnPublishModule) {
      btnPublishModule.onclick = (e) => {
        e.preventDefault();
        this.saveModuleData("Siap Digunakan");
      };
    }

    // Render Modules Cards/Grid
    this.renderModulesGrid();
  },

  // Save Module Data
  saveModuleData(status = "Siap Digunakan") {
    const name = document.getElementById("modul-name")?.value.trim();
    const subject = document.getElementById("modul-subject")?.value.trim();
    const targetClassId = document.getElementById("modul-target-class")?.value;
    const level = document.getElementById("modul-level")?.value;
    const topic = document.getElementById("modul-topic")?.value.trim();
    const objectives = document.getElementById("modul-objectives")?.value.trim();
    const desc = document.getElementById("modul-desc")?.value.trim();
    const materials = document.getElementById("modul-materials")?.value.trim();
    const method = document.getElementById("modul-method")?.value.trim();
    const media = document.getElementById("modul-media")?.value.trim();
    const activities = document.getElementById("modul-activities")?.value.trim();
    const evalMethod = document.getElementById("modul-eval")?.value.trim();
    const scheduleDate = document.getElementById("modul-date")?.value;

    const dropzone = document.getElementById("modul-file-dropzone");
    const fileName = dropzone?.getAttribute("data-file-name") || "Modul_EduKita_Materi.pdf";
    const fileSize = dropzone?.getAttribute("data-file-size") || "2.1 MB";

    if (!name || !subject || !topic) {
      alert("Silakan lengkapi setidaknya Nama Modul, Mata Pelajaran, dan Topik Pembelajaran.");
      return;
    }

    const classes = TutorStore.getClasses();
    const targetClass = classes.find(c => c.id === targetClassId);
    const targetClassName = targetClass ? `${targetClass.studentName} (${targetClass.level})` : "Kelas Umum EduKita";

    const newModule = {
      id: "mod-" + Date.now(),
      tutorName: TutorStore.getProfile().name || "Mitra Tutor",
      name,
      subject,
      targetClassId: targetClassId || "",
      targetClassName,
      educationLevel: level || "SMA Kelas 12",
      topic,
      learningObjectives: objectives || "-",
      description: desc || "-",
      materials: materials || "-",
      learningMethod: method || "Interactive Learning",
      learningMedia: media || "Digital Slides / PDF",
      studentActivities: activities || "-",
      evaluation: evalMethod || "Kuis Formatif",
      scheduledDate: scheduleDate || new Date().toISOString().split("T")[0],
      fileName,
      fileSize,
      status: status,
      createdAt: new Date().toISOString().split("T")[0]
    };

    const modules = TutorStore.getModules();
    modules.unshift(newModule);
    TutorStore.saveModules(modules);

    // Link module to class
    if (targetClass) {
      if (!targetClass.connectedModules) targetClass.connectedModules = [];
      targetClass.connectedModules.push(newModule.id);
      TutorStore.saveClasses(classes);
    }

    // Reset Form
    document.getElementById("tutor-modul-form")?.reset();
    const fileAttachedBadge = document.getElementById("modul-attached-file-badge");
    if (fileAttachedBadge) fileAttachedBadge.style.display = "none";

    if (typeof showToast !== "undefined") {
      showToast(`Modul berhasil disimpan dengan status: ${status}!`, "success");
    } else {
      alert(`Modul berhasil disimpan dengan status: ${status}!`);
    }

    // Switch to List tab
    this.renderModulesGrid();
    this.updateNotificationBadges();
    document.getElementById("tab-btn-modul-list")?.click();
  },

  // Render Modules List / Cards
  renderModulesGrid() {
    const modules = TutorStore.getModules();
    const container = document.getElementById("modules-cards-container");
    const countBadge = document.getElementById("modules-count-badge");

    if (countBadge) countBadge.textContent = modules.length;

    if (container) {
      if (modules.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1 / -1; background: #ffffff; border: 1px dashed var(--border-color); border-radius: 16px; padding: 3rem; text-align: center;">
            <i data-lucide="folder-open" style="width: 48px; height: 48px; color: var(--text-subtle); margin: 0 auto 0.75rem auto;"></i>
            <h4 style="font-size: 1.1rem; font-weight: 800; color: var(--navy-900);">Belum Ada Modul Pembelajaran</h4>
            <p style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1.25rem;">Unggah modul atau silabus pembelajaran untuk mempersiapkan materi mengajar Anda.</p>
            <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('tab-btn-modul-upload')?.click()">+ Unggah Modul Baru</button>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons();
        return;
      }
      container.innerHTML = modules.map(m => {
        let badgeClass = "badge-success";
        if (m.status === "Draft") badgeClass = "badge-neutral";
        else if (m.status === "Menunggu Review") badgeClass = "badge-warning";
        else if (m.status === "Perlu Revisi") badgeClass = "badge-danger";

        return `
          <div class="class-card" style="padding: 1.5rem; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
                <span class="status-badge ${badgeClass}">${m.status}</span>
                <span style="font-size: 0.75rem; color: var(--text-muted);">${m.createdAt}</span>
              </div>
              <h3 style="font-size: 1.1rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.35rem;">
                ${m.name}
              </h3>
              <p style="font-size: 0.8125rem; color: var(--primary-600); font-weight: 700; margin-bottom: 0.5rem;">
                ${m.subject} • ${m.educationLevel}
              </p>
              <p style="font-size: 0.8125rem; color: var(--text-muted); margin-bottom: 1rem; line-height: 1.4;">
                ${m.description}
              </p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.65rem 0.85rem; font-size: 0.75rem; display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem;">
                <span><i data-lucide="user" style="width: 12px; height: 12px;"></i> ${m.targetClassName}</span>
                <span style="font-weight: 700; color: #0284c7;"><i data-lucide="file" style="width: 12px; height: 12px;"></i> ${m.fileName}</span>
              </div>
            </div>

            <div class="module-card-actions">
              <button class="btn btn-secondary btn-sm" onclick="TutorDashboard.openModuleDetailModal('${m.id}')">
                Lihat
              </button>
              <button class="btn btn-secondary btn-sm" onclick="TutorDashboard.editModule('${m.id}')">
                Edit
              </button>
              <button class="btn btn-outline-primary btn-sm" onclick="TutorDashboard.downloadModule('${m.id}')" title="Unduh File">
                Download
              </button>
              <button class="btn btn-sm" style="color: #ef4444; border: 1px solid #fee2e2; background: #fff5f5;" onclick="TutorDashboard.deleteModule('${m.id}')" title="Hapus Modul">
                Hapus
              </button>
            </div>
          </div>
        `;
      }).join("");

      if (window.lucide) window.lucide.createIcons();
    }
  },

  // Modal Detail Modul
  openModuleDetailModal(moduleId) {
    const modules = TutorStore.getModules();
    const mod = modules.find(m => m.id === moduleId) || modules[0];
    if (!mod) return;

    const modalBody = document.getElementById("module-detail-modal-body");
    if (modalBody) {
      modalBody.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color);">
          <div>
            <span class="status-badge badge-success" style="margin-bottom: 0.35rem;">${mod.status}</span>
            <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--navy-900);">${mod.name}</h3>
            <p style="font-size: 0.8125rem; color: var(--primary-600); font-weight: 700;">
              ${mod.subject} • ${mod.educationLevel}
            </p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="TutorDashboard.downloadModule('${mod.id}')">
            <i data-lucide="download" style="width: 14px; height: 14px;"></i> Unduh (${mod.fileSize})
          </button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 1rem; font-size: 0.875rem;">
          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">Topik Pembelajaran:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${mod.topic}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">Tujuan Pembelajaran:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${mod.learningObjectives}</div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">Silabus & Materi Utama:</strong>
            <div style="background: #f8fafc; padding: 0.75rem 1rem; border-radius: 8px; border: 1px solid #e2e8f0; white-space: pre-wrap; font-family: inherit;">
              ${mod.materials}
            </div>
          </div>

          <div class="grid-responsive-2">
            <div>
              <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">Metode Belajar:</strong>
              <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${mod.learningMethod}</div>
            </div>
            <div>
              <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">Media Belajar:</strong>
              <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${mod.learningMedia}</div>
            </div>
          </div>

          <div>
            <strong style="color: var(--navy-900); display: block; margin-bottom: 0.2rem;">Latihan & Evaluasi Siswa:</strong>
            <div style="background: #f8fafc; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid #e2e8f0;">${mod.studentActivities} — Evaluasi: ${mod.evaluation}</div>
          </div>
        </div>
      `;
    }

    this.openModal("modal-module-detail");
  },

  // Download Simulated Module File
  downloadModule(moduleId) {
    const modules = TutorStore.getModules();
    const mod = modules.find(m => m.id === moduleId);
    const fileName = mod ? mod.fileName : "Modul_EduKita.pdf";

    if (typeof showToast !== "undefined") {
      showToast(`Mengunduh file: ${fileName}...`, "info");
    } else {
      alert(`Mengunduh file: ${fileName}...`);
    }

    // Trigger dummy download
    const blob = new Blob([`EduKita Modul: ${mod ? mod.name : 'Materi Belajar'}\nTopik: ${mod ? mod.topic : ''}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // Edit Module
  editModule(moduleId) {
    const modules = TutorStore.getModules();
    const mod = modules.find(m => m.id === moduleId);
    if (!mod) return;

    this.switchView("modul", { openUpload: true });

    document.getElementById("modul-name").value = mod.name;
    document.getElementById("modul-subject").value = mod.subject;
    document.getElementById("modul-target-class").value = mod.targetClassId;
    document.getElementById("modul-level").value = mod.educationLevel;
    document.getElementById("modul-topic").value = mod.topic;
    document.getElementById("modul-objectives").value = mod.learningObjectives;
    document.getElementById("modul-desc").value = mod.description;
    document.getElementById("modul-materials").value = mod.materials;
    document.getElementById("modul-method").value = mod.learningMethod;
    document.getElementById("modul-media").value = mod.learningMedia;
    document.getElementById("modul-activities").value = mod.studentActivities;
    document.getElementById("modul-eval").value = mod.evaluation;
    document.getElementById("modul-date").value = mod.scheduledDate;

    if (typeof showToast !== "undefined") {
      showToast("Formulir telah diisi dengan data modul untuk diedit.", "info");
    }
  },

  // Delete Module
  deleteModule(moduleId) {
    if (confirm("Apakah Anda yakin ingin menghapus modul pembelajaran ini?")) {
      let modules = TutorStore.getModules();
      modules = modules.filter(m => m.id !== moduleId);
      TutorStore.saveModules(modules);
      this.renderModulesGrid();
      this.updateNotificationBadges();

      if (typeof showToast !== "undefined") {
        showToast("Modul berhasil dihapus.", "info");
      }
    }
  },

  // ========================================================================
  // 10. MODAL: PELUANG MENGAJAR & PENGAJUAN DIRI TUTOR KE PESERTA
  // ========================================================================
  openOpportunitiesModal() {
    const opportunities = (typeof EduStorage !== "undefined")
      ? EduStorage.getStudentOpportunities()
      : [];
    const offers = (typeof EduStorage !== "undefined") ? EduStorage.getTutorOffers() : [];
    const profile = TutorStore.getProfile();
    const isDemo = TutorStore.isDemoTutor();

    const modalBody = document.getElementById("opportunities-modal-body");
    if (modalBody) {
      const displayTotal = isDemo ? Math.max(131, opportunities.length) : opportunities.length;
      modalBody.innerHTML = `
        <div style="background: #e0f2fe; border: 1px solid #bae6fd; border-radius: 12px; padding: 1rem; margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 0.625rem;">
            <i data-lucide="compass" style="width: 20px; height: 20px; color: #0284c7; flex-shrink: 0;"></i>
            <div>
              <div style="font-weight: 800; color: #0369a1; font-size: 0.9375rem;">${displayTotal} Peluang Mengajar Tersedia</div>
              <div style="font-size: 0.75rem; color: #075985;">Ajukan diri Anda. Siswa akan menerima notifikasi dan harus menyelesaikan pembayaran sebelum masuk ke Penerimaan Siswa Anda.</div>
            </div>
          </div>
          <span class="badge badge-blue">Terhubung ke Siswa</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.875rem;">
          ${opportunities.map(opp => {
            const existingOffer = offers.find(o =>
              (o.tutorId === profile.id || (profile.email && o.tutorEmail === profile.email)) &&
              ((o.studentEmail && opp.studentEmail && o.studentEmail.toLowerCase() === opp.studentEmail.toLowerCase()) || o.studentName === opp.student)
            );

            let actionHTML = `
              <div style="display: flex; flex-direction: column; gap: 0.4rem; min-width: 170px;">
                <input type="text" class="form-control" id="opp-msg-${opp.id}" placeholder="Pesan singkat ke siswa..." style="min-height: 38px; font-size: 0.75rem; padding: 0.35rem 0.6rem;" />
                <button type="button" class="btn btn-primary btn-sm" onclick="TutorDashboard.submitSelfApplication('${opp.id}')">
                  Ajukan Diri
                </button>
              </div>
            `;

            if (existingOffer) {
              const badgeClr = existingOffer.status.includes("Diterima") || existingOffer.status.includes("Dibayar")
                ? "badge-green"
                : existingOffer.status.includes("Ditolak")
                ? "badge-indigo"
                : "badge-gold";
              actionHTML = `
                <div style="text-align: right;">
                  <span class="badge ${badgeClr}">${existingOffer.status}</span>
                  <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.25rem;">Sudah Diajukan</div>
                </div>
              `;
            }

            return `
              <div class="opportunity-card">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.2rem;">
                    <h4 style="font-size: 0.9375rem; font-weight: 800; color: var(--navy-900);">${opp.student}</h4>
                    <span class="badge badge-gold" style="font-size: 0.7rem;">${opp.level}</span>
                    ${opp.isRegisteredAccount ? `<span class="badge badge-green" style="font-size: 0.7rem;">Akun Terdaftar</span>` : ""}
                  </div>
                  <div style="font-size: 0.8125rem; color: var(--primary-600); font-weight: 700;">
                    ${opp.subject} • ${opp.location}
                  </div>
                  <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.2rem;">
                    Tarif: <strong>${opp.rate}</strong> • Jadwal: ${opp.schedule}
                  </div>
                </div>
                ${actionHTML}
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    this.openModal("modal-opportunities");
  },

  submitSelfApplication(oppId) {
    if (typeof EduStorage === "undefined") return;
    const opportunities = EduStorage.getStudentOpportunities();
    const opp = opportunities.find(o => o.id === oppId);
    if (!opp) return;

    const profile = TutorStore.getProfile();
    const customMsg = document.getElementById(`opp-msg-${oppId}`)?.value?.trim();
    const defaultMsg = `Halo ${opp.student}, saya ${profile.name || "Tutor EduKita"} siap membimbing mata pelajaran ${opp.subject} sesuai jadwal Anda.`;

    const newOffer = {
      id: "offer-" + Date.now(),
      tutorId: profile.id || "tutor-1",
      tutorName: profile.name || "Mitra Tutor",
      tutorEmail: profile.email || "",
      tutorAvatar: profile.avatar || "",
      tutorUniversity: profile.university ? `${profile.university}${profile.major ? " - " + profile.major : ""}` : "Mitra Pengajar EduKita",
      studentName: opp.student,
      studentEmail: opp.studentEmail || "",
      subject: opp.subject,
      level: opp.level,
      mode: opp.location && opp.location.toLowerCase().includes("online") ? "Online (Google Meet)" : "Fleksibel (Online / Tatap Muka)",
      schedule: opp.schedule || "Sesuai Kesepakatan",
      priceNumeric: opp.priceNumeric || 150000,
      priceFormatted: opp.rate ? opp.rate.replace(" / sesi", "") : "Rp 150.000",
      message: customMsg || defaultMsg,
      status: "Menunggu Respon Siswa",
      bookingId: null,
      createdAt: new Date().toISOString()
    };

    EduStorage.addTutorOffer(newOffer);
    EduStorage.addNotification({
      targetEmail: opp.studentEmail || "",
      targetRole: "siswa",
      tab: "penawaran-tutor",
      type: "tutor_offer",
      title: `Tutor ${profile.name || "EduKita"} Mengajukan Diri`,
      message: `Untuk bimbingan ${opp.subject}. Cek profil tutor & selesaikan pembayaran jika setuju.`
    });

    if (typeof showToast !== "undefined") {
      showToast(`Pengajuan diri dikirim ke ${opp.student}! Menunggu respon & pembayaran siswa.`, "success");
    }
    this.openOpportunitiesModal();
  },

  // ========================================================================
  // 11. MODAL: PENAWARAN MENGAJAR AKTIF (PENGAJUAN MASUK DARI SISWA)
  // ========================================================================
  openOffersModal() {
    const bookings = (typeof EduStorage !== "undefined") ? EduStorage.getBookings() : [];
    const pendingBookings = bookings.filter(b =>
      this.matchesCurrentTutor(b) &&
      (b.status === "Menunggu Persetujuan Tutor" || b.status === "Menunggu Konfirmasi")
    );

    const modalBody = document.getElementById("offers-modal-body");
    if (modalBody) {
      if (pendingBookings.length === 0) {
        modalBody.innerHTML = `
          <div style="text-align: center; padding: 2.5rem 1rem;">
            <i data-lucide="check-circle-2" style="width: 48px; height: 48px; color: #10b981; margin: 0 auto 0.75rem auto;"></i>
            <h4 style="font-size: 1.1rem; font-weight: 800; color: var(--navy-900);">Semua Penawaran Telah Ditangani</h4>
            <p style="font-size: 0.875rem; color: var(--text-muted);">Tidak ada pengajuan sesi baru dari siswa yang menunggu persetujuan saat ini.</p>
          </div>
        `;
      } else {
        modalBody.innerHTML = `
          <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 0.75rem 1rem; margin-bottom: 1rem; font-size: 0.8125rem; color: #92400e;">
            Setelah Anda menyetujui pengajuan, siswa akan diminta menyelesaikan pembayaran. Siswa yang sudah <strong>Lunas</strong> akan tampil di tab <strong>Penerimaan Siswa</strong>.
          </div>
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            ${pendingBookings.map(b => `
              <div class="offer-card">
                <div>
                  <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                    <h4 style="font-size: 1rem; font-weight: 800; color: var(--navy-900);">${b.studentName}</h4>
                    <span class="badge badge-gold">Pengajuan Siswa Baru</span>
                  </div>
                  <div style="font-size: 0.8125rem; color: var(--primary-600); font-weight: 700;">
                    ${b.tutorSubject} • ${b.date} (${b.time})
                  </div>
                  <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">
                    Metode: ${b.mode} • Total Fee: <strong>${b.totalFee}</strong>
                  </div>
                  <div style="font-size: 0.75rem; color: var(--navy-700); font-style: italic; margin-top: 0.35rem;">
                    "${b.notes}"
                  </div>
                </div>

                <div class="offer-card-actions">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="TutorDashboard.declineOffer('${b.id}')">
                    Tolak
                  </button>
                  <button type="button" class="btn btn-primary btn-sm" onclick="TutorDashboard.acceptOffer('${b.id}')">
                    Setujui Pengajuan
                  </button>
                </div>
              </div>
            `).join("")}
          </div>
        `;
      }
    }

    this.openModal("modal-offers");
  },

  acceptOffer(bookingId) {
    if (typeof EduStorage !== "undefined") {
      const updated = EduStorage.updateBooking(bookingId, {
        status: "Menunggu Pembayaran"
      });
      if (updated) {
        EduStorage.addNotification({
          targetEmail: updated.studentEmail,
          targetRole: "siswa",
          tab: "tagihan",
          type: "booking_approved",
          title: "Pengajuan Sesi Disetujui Tutor!",
          message: `Tutor ${updated.tutorName} menyetujui sesi ${updated.tutorSubject}. Silakan lanjutkan ke pembayaran di Riwayat Tagihan.`
        });
      }
    }
    if (typeof showToast !== "undefined") {
      showToast("Pengajuan disetujui! Menunggu siswa menyelesaikan pembayaran sebelum masuk Penerimaan Siswa.", "success");
    }
    this.closeModal("modal-offers");
    this.renderDashboardView();
    this.updateNotificationBadges();
  },

  declineOffer(bookingId) {
    if (typeof EduStorage !== "undefined") {
      const updated = EduStorage.updateBookingStatus(bookingId, "Ditolak");
      if (updated) {
        EduStorage.addNotification({
          targetEmail: updated.studentEmail,
          targetRole: "siswa",
          tab: "jadwal",
          type: "booking_declined",
          title: "Pengajuan Sesi Ditolak",
          message: `Mohon maaf, tutor ${updated.tutorName} belum dapat menerima pengajuan sesi ${updated.tutorSubject}.`
        });
      }
    }
    if (typeof showToast !== "undefined") {
      showToast("Permintaan bimbingan telah ditolak.", "info");
    }
    this.closeModal("modal-offers");
    this.renderDashboardView();
    this.updateNotificationBadges();
  }
};

// ==========================================================================
// 12. INITIALIZATION ON DOM READY
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  TutorDashboard.init();
});
