/**
 * ==========================================================================
 * EDUKITA - CORE JAVASCRIPT (ES6+ VANILLA JS)
 * Handles mock data, search & filters, auth simulation, booking modal,
 * dashboards, FAQ, and mobile navigation.
 * ==========================================================================
 */

// 0. AVATAR & IMAGE HELPERS
function getInitialAvatarSVG(name) {
  const clean = (name || "E").trim();
  const parts = clean.split(/\s+/);
  const initials = (parts.length > 1
    ? (parts[0].charAt(0) + parts[1].charAt(0))
    : clean.slice(0, 2)).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#45B9E8"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="44" font-weight="800">${initials}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function getTutorAvatarSrc(avatar, fallbackName) {
  if (!avatar) return getInitialAvatarSVG(fallbackName || "Tutor");
  if (
    avatar.startsWith("data:") ||
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("../") ||
    avatar.startsWith("assets/")
  ) {
    return avatar;
  }
  const isInsidePages = window.location.pathname.includes("/pages/");
  const base = isInsidePages ? "../assets/images/" : "assets/images/";
  const filename = avatar.split("/").pop();
  return base + filename;
}

function compressImageToDataURL(file, maxWidth = 640, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target.result;
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch (err) {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

// 1. COMPREHENSIVE TUTOR DEMONSTRATION DATA (MITRA TUTOR EDUKITA)
const EDUKITA_TUTORS = [
  {
    id: "tutor-1",
    name: "Rizky Megantara",
    title: "Tutor Spesialis Matematika & Penalaran UTBK",
    university: "Universitas Pendidikan Indonesia (UPI) - Pendidikan Matematika",
    avatar: "megantara.jpeg",
    rating: 4.96,
    reviewsCount: 148,
    sessionsCount: 320,
    pricePerHour: 110000,
    priceFormatted: "Rp 110.000",
    location: "Bandung & Online",
    modes: ["Online", "Tatap Muka"],
    levels: ["SMP", "SMA", "UTBK/SNBT"],
    subjects: ["Matematika", "UTBK/SNBT", "Statistika"],
    bio: "Pengajar Pendidikan Matematika UPI berpengalaman mendampingi ratusan siswa menembus PTN impian lewat metode konsep dasar mendalam tanpa hafalan rumus mati.",
    education: [
      { year: "2021 - Sekarang", title: "Pendidikan Matematika, Universitas Pendidikan Indonesia (UPI)" },
      { year: "2023", title: "Finalis Kompetisi Pengajaran Kreatif Nasional" }
    ],
    teachingPhilosophy: "Matematika bukan tentang menghafal trik cepat, melainkan memahami logika di balik pola angka sehingga soal model apapun dapat diselesaikan dengan tenang.",
    schedules: ["Senin (16:00 - 18:00)", "Rabu (19:00 - 21:00)", "Sabtu (09:00 - 12:00)"],
    reviews: [
      { name: "Dimas Aditya (Siswa SMA 3 Bandung)", text: "Kak Rizky Megantara cara ngajarnya enak banget! TPS Penalaran Matematika ku naik dari 520 jadi 715 di SNBT!", rating: 5 },
      { name: "Bu Rina (Orang Tua Siswa)", text: "Anak saya yang tadinya takut matematika sekarang malah minta jadwal les tambahan sama Kak Rizky.", rating: 5 }
    ]
  },
  {
    id: "tutor-2",
    name: "Adriel Ramdhan",
    title: "Tutor Kimia SMA & Reaksi Stoikiometri",
    university: "Universitas Pendidikan Indonesia (UPI) - Pendidikan Kimia",
    avatar: "adriel.jpeg",
    rating: 4.91,
    reviewsCount: 94,
    sessionsCount: 210,
    pricePerHour: 90000,
    priceFormatted: "Rp 90.000",
    location: "Bandung & Online",
    modes: ["Online", "Tatap Muka"],
    levels: ["SMA", "UTBK/SNBT"],
    subjects: ["Kimia", "IPA", "UTBK/SNBT"],
    bio: "Pengajar Pendidikan Kimia UPI yang ahli membimbing siswa SMA menaklukkan stoikiometri, termokimia, larutan asam-basa, dan kimia organik secara runtut dan gamblang.",
    education: [
      { year: "2021 - Sekarang", title: "Pendidikan Kimia, Universitas Pendidikan Indonesia (UPI)" },
      { year: "2023", title: "Asisten Laboratorium Kimia Anorganik" }
    ],
    teachingPhilosophy: "Kimia bukan menghafal tabel periodik secara buta, tetapi memahami bagaimana partikel berinteraksi membentuk zat baru.",
    schedules: ["Selasa (16:30 - 18:30)", "Kamis (16:30 - 18:30)", "Sabtu (14:00 - 17:00)"],
    reviews: [
      { name: "Rian Hidayat", text: "Stoikiometri dan asam-basa yang tadinya bikin pusing langsung plong setelah bimbingan bareng Kak Adriel. Mantap!", rating: 5 }
    ]
  },
  {
    id: "tutor-3",
    name: "Azkia Jasmine",
    title: "Tutor Biologi, IPA & Persiapan Ujian Sains",
    university: "Universitas Pendidikan Indonesia (UPI) - Pendidikan Biologi",
    avatar: "azkia.jpeg",
    rating: 4.95,
    reviewsCount: 132,
    sessionsCount: 280,
    pricePerHour: 105000,
    priceFormatted: "Rp 105.000",
    location: "Bandung & Online",
    modes: ["Online", "Tatap Muka"],
    levels: ["SMP", "SMA", "UTBK/SNBT"],
    subjects: ["Biologi", "IPA", "UTBK/SNBT"],
    bio: "Pengajar Pendidikan Biologi UPI dengan metode mnemonik visual dan pendekatan studi kasus aplikatif. Membantu siswa memahami konsep biologi tubuh dan sains secara menyenangkan.",
    education: [
      { year: "2021 - Sekarang", title: "Pendidikan Biologi, Universitas Pendidikan Indonesia (UPI)" },
      { year: "2023", title: "Peneliti Muda Pembelajaran Sains Interaktif" }
    ],
    teachingPhilosophy: "Biologi adalah ilmu kehidupan di sekitar kita. Belajar biologi dengan analogi visual membuat materi terserap alami tanpa beban menghafal buta.",
    schedules: ["Selasa (16:30 - 18:30)", "Kamis (19:00 - 21:00)", "Sabtu (10:00 - 12:00)"],
    reviews: [
      { name: "Nadine Kirana (Siswi SMA)", text: "Kak Azkia juara bikin materi genetika dan sistem organ jadi gampang nempel di kepala!", rating: 5 }
    ]
  },
  {
    id: "tutor-4",
    name: "Fauzan Fahmi",
    title: "Tutor Fisika & Sains Terapan",
    university: "Universitas Pendidikan Indonesia (UPI) - Pendidikan Fisika",
    avatar: "fauzan.jpeg",
    rating: 4.92,
    reviewsCount: 115,
    sessionsCount: 260,
    pricePerHour: 115000,
    priceFormatted: "Rp 115.000",
    location: "Bandung & Online",
    modes: ["Online", "Tatap Muka"],
    levels: ["SMA", "UTBK/SNBT"],
    subjects: ["Fisika", "IPA", "UTBK/SNBT"],
    bio: "Berpengalaman mengajar penguatan konsep mekanika, fluida, optika, serta termodinamika. Menjelaskan rumus fisika lewat analogi kehidupan sehari-hari dan bedah soal bertahap.",
    education: [
      { year: "2021 - Sekarang", title: "Pendidikan Fisika, Universitas Pendidikan Indonesia (UPI)" },
      { year: "2022", title: "Instruktur Praktikum Fisika Dasar" }
    ],
    teachingPhilosophy: "Fisika menjelaskan bagaimana alam semesta bekerja. Jika paham konsep intinya, penurunan rumus apa pun bisa ditemukan sendiri.",
    schedules: ["Selasa (19:00 - 21:00)", "Kamis (19:00 - 21:00)", "Minggu (10:00 - 14:00)"],
    reviews: [
      { name: "Farhan Maulana (Siswa SMA)", text: "Fisika mekanika yang tadinya mimpi buruk jadi gampang dipahami lewat analogi Kak Fauzan. Recommended!", rating: 5 }
    ]
  },
  {
    id: "tutor-5",
    name: "Nasywa Naila",
    title: "Tutor Bahasa Inggris & TOEFL / IELTS Preparation",
    university: "Universitas Pendidikan Indonesia (UPI) - Pendidikan Bahasa Inggris",
    avatar: "nasywa.jpeg",
    rating: 4.98,
    reviewsCount: 165,
    sessionsCount: 380,
    pricePerHour: 95000,
    priceFormatted: "Rp 95.000",
    location: "Bandung & Online Seluruh Indonesia",
    modes: ["Online"],
    levels: ["SMP", "SMA", "Kuliah/Umum"],
    subjects: ["Bahasa Inggris", "TOEFL / IELTS"],
    bio: "Pendidik Bahasa Inggris UPI dengan sertifikasi TOEFL ITP 600+ dan keahlian communicative language teaching. Berpengalaman melatih speaking aktif dan persiapan tes akademik.",
    education: [
      { year: "2021 - Sekarang", title: "Pendidikan Bahasa Inggris, Universitas Pendidikan Indonesia (UPI)" },
      { year: "2023", title: "Certified English for Academic Purposes Facilitator" }
    ],
    teachingPhilosophy: "Belajar bahasa Inggris adalah tentang membangun rasa percaya diri untuk berekspresi, bukan tentang rasa takut salah grammar.",
    schedules: ["Senin s/d Jumat (18:30 - 20:30)", "Sabtu (13:00 - 17:00)"],
    reviews: [
      { name: "Alisha Nadira (Mahasiswi)", text: "Skor TOEFL ITP ku naik drastis dari 480 ke 570 berkat tips reading dan structure dari Kak Nasywa!", rating: 5 }
    ]
  },
  {
    id: "tutor-6",
    name: "Ilham Sidqi",
    title: "Tutor Coding, Informatika & Logika Algoritma",
    university: "Universitas Pendidikan Indonesia (UPI) - Ilmu Komputer",
    avatar: "ilham.jpeg",
    rating: 4.94,
    reviewsCount: 98,
    sessionsCount: 220,
    pricePerHour: 125000,
    priceFormatted: "Rp 125.000",
    location: "Bandung & Online Seluruh Indonesia",
    modes: ["Online", "Tatap Muka"],
    levels: ["SMP", "SMA", "Kuliah/Umum"],
    subjects: ["Coding / Informatika", "UTBK/SNBT"],
    bio: "Spesialis logika pemrograman Python, dasar algoritma, web development, dan persiapan Olimpiade Sains Nasional (OSN) bidang Informatika dengan latihan kasus langsung.",
    education: [
      { year: "2021 - Sekarang", title: "Ilmu Komputer, Universitas Pendidikan Indonesia (UPI)" },
      { year: "2023", title: "Juara Hackathon Aplikasi Edukasi Digital" }
    ],
    teachingPhilosophy: "Setiap orang bisa coding dengan melatih alur logika langkah demi langkah layaknya memecahkan teka-teki seru.",
    schedules: ["Senin (19:00 - 21:00)", "Rabu (16:30 - 18:30)", "Minggu (13:00 - 16:00)"],
    reviews: [
      { name: "Bagus Tri (Siswa SMA)", text: "Seru banget belajar algoritma bareng Kak Ilham, diajarin dari nol sampe bisa bikin program mini sendiri!", rating: 5 }
    ]
  }
];

// 2. DEFAULT INITIAL SESSIONS (FOR DEMONSTRATION IN DASHBOARD)
const DEFAULT_DEMO_BOOKINGS = [
  {
    id: "book-101",
    origin: "student_request",
    invoiceNumber: "INV-EDU-101001",
    tutorId: "tutor-1",
    tutorName: "Rizky Megantara",
    tutorEmail: "megantara@edukita.id",
    tutorSubject: "Matematika",
    tutorAvatar: "megantara.jpeg",
    studentName: "Budi Santoso",
    studentEmail: "budi@edukita.id",
    date: "2026-10-14",
    time: "16:00 - 18:00 WIB",
    mode: "Online (Google Meet)",
    locationNote: "Link Meet: meet.google.com/edu-kita-math",
    notes: "Fokus pembahasan soal Penalaran Matematika SNBT 2025 dan turunan fungsi.",
    status: "Terkonfirmasi",
    paymentStatus: "Lunas",
    paymentMethod: "Virtual Account BCA",
    paidAt: "2026-10-12T09:30:00.000Z",
    tutorAcceptedIntoClass: true,
    feeNumeric: 220000,
    totalFee: "Rp 220.000",
    createdAt: "2026-10-11T08:00:00.000Z"
  },
  {
    id: "book-102",
    origin: "student_request",
    invoiceNumber: "INV-EDU-102002",
    tutorId: "tutor-4",
    tutorName: "Fauzan Fahmi",
    tutorEmail: "fauzan@edukita.id",
    tutorSubject: "Fisika",
    tutorAvatar: "fauzan.jpeg",
    studentName: "Budi Santoso",
    studentEmail: "budi@edukita.id",
    date: "2026-10-16",
    time: "19:00 - 21:00 WIB",
    mode: "Tatap Muka",
    locationNote: "Perpustakaan Daerah / Kafe Belajar Bandung",
    notes: "Latihan soal Hukum Newton dan Usaha & Energi persiapan PAS semester 1.",
    status: "Menunggu Persetujuan Tutor",
    paymentStatus: "Belum Bayar",
    tutorAcceptedIntoClass: false,
    feeNumeric: 230000,
    totalFee: "Rp 230.000",
    createdAt: "2026-10-13T10:00:00.000Z"
  }
];

const DEFAULT_DEMO_TUTOR_OFFERS = [
  {
    id: "offer-demo-1",
    tutorId: "tutor-5",
    tutorName: "Nasywa Naila",
    tutorEmail: "nasywa@edukita.id",
    tutorAvatar: "nasywa.jpeg",
    tutorUniversity: "Universitas Pendidikan Indonesia (UPI) - Pendidikan Bahasa Inggris",
    studentName: "Budi Santoso",
    studentEmail: "budi@edukita.id",
    subject: "Bahasa Inggris & Persiapan UTBK Literasi",
    level: "SMA Kelas 12",
    mode: "Online (Google Meet)",
    schedule: "Sabtu, 13:00 - 15:00 WIB",
    priceNumeric: 190000,
    priceFormatted: "Rp 190.000",
    message: "Halo Budi! Saya siap mendampingi persiapan Literasi Bahasa Inggris SNBT dengan latihan reading terarah dan trik eliminasi cepat.",
    status: "Menunggu Respon Siswa",
    bookingId: null,
    createdAt: "2026-10-13T14:00:00.000Z"
  }
];

const STARTER_STUDENT_MODULES = [
  {
    id: "mod-starter-1",
    name: "Panduan Strategi Konsep & Latihan Soal Penalaran UTBK",
    subject: "Matematika",
    educationLevel: "SMA / UTBK",
    tutorName: "Rizky Megantara",
    topic: "Penalaran Kuantitatif & Turunan Fungsi",
    learningObjectives: "Memahami pola soal HOTS tanpa menghafal rumus mati.",
    description: "Ringkasan konsep inti Matematika SMA dan strategi manajemen waktu pengerjaan soal UTBK.",
    materials: "1. Peta Konsep Aljabar & Fungsi\n2. Aturan Rantai Turunan\n3. 10 Latihan Soal Terkurasi",
    fileName: "Starter_Modul_Matematika_EduKita.pdf",
    fileSize: "1.4 MB",
    status: "Siap Digunakan"
  },
  {
    id: "mod-starter-2",
    name: "Starter Pack Literasi Bahasa Inggris & Reading Comprehension",
    subject: "Bahasa Inggris",
    educationLevel: "SMA / Umum",
    tutorName: "Nasywa Naila",
    topic: "Main Idea, Inference & Academic Vocabulary",
    learningObjectives: "Meningkatkan kecepatan skimming dan akurasi menjawab soal bacaan.",
    description: "Panduan praktis membaca teks akademik panjang dengan teknik scanning terstruktur.",
    materials: "1. Teknik Skimming & Scanning\n2. Pola Pertanyaan Inference\n3. Kosakata Akademik Esensial",
    fileName: "Starter_Modul_English_EduKita.pdf",
    fileSize: "1.1 MB",
    status: "Siap Digunakan"
  }
];

// 3. STORAGE HELPERS
const EduStorage = {
  getAuth() {
    const raw = localStorage.getItem("edukita_auth");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  },
  setAuth(user) {
    localStorage.setItem("edukita_auth", JSON.stringify(user));
  },
  getUsers() {
    const raw = localStorage.getItem("edukita_users");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },
  saveUser(userObj) {
    if (!userObj || !userObj.email) return;
    const users = this.getUsers();
    const idx = users.findIndex(u => (u.email || "").toLowerCase() === userObj.email.toLowerCase());
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...userObj };
    } else {
      users.unshift(userObj);
    }
    localStorage.setItem("edukita_users", JSON.stringify(users));
  },
  findUserByEmail(email) {
    if (!email) return null;
    const users = this.getUsers();
    return users.find(u => (u.email || "").toLowerCase() === email.toLowerCase()) || null;
  },
  getRegisteredTutors() {
    const raw = localStorage.getItem("edukita_registered_tutors");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },
  saveRegisteredTutor(tutorObj) {
    if (!tutorObj || !tutorObj.id) return;
    const list = this.getRegisteredTutors();
    const idx = list.findIndex(t => t.id === tutorObj.id || (tutorObj.email && t.email === tutorObj.email));
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...tutorObj };
    } else {
      list.unshift(tutorObj);
    }
    localStorage.setItem("edukita_registered_tutors", JSON.stringify(list));
  },
  getAllTutors() {
    const registered = this.getRegisteredTutors();
    return [...registered, ...EDUKITA_TUTORS];
  },
  logout() {
    localStorage.removeItem("edukita_auth");
    showToast("Anda telah keluar dari akun EduKita.", "info");
    setTimeout(() => {
      const isPagesDir = window.location.pathname.includes("/pages/");
      window.location.href = isPagesDir ? "../index.html" : "index.html";
    }, 650);
  },
  getBookings() {
    const raw = localStorage.getItem("edukita_bookings");
    if (!raw || raw.includes("Sarah Amalia") || raw.includes("unsplash.com")) {
      localStorage.setItem("edukita_bookings", JSON.stringify(DEFAULT_DEMO_BOOKINGS));
      return JSON.parse(JSON.stringify(DEFAULT_DEMO_BOOKINGS));
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_DEMO_BOOKINGS));
    }
  },
  saveBookings(bookings) {
    localStorage.setItem("edukita_bookings", JSON.stringify(bookings));
  },
  addBooking(booking) {
    const bookings = this.getBookings();
    bookings.unshift(booking);
    this.saveBookings(bookings);
  },
  updateBooking(id, patch) {
    const bookings = this.getBookings();
    const target = bookings.find(b => b.id === id);
    if (target) {
      Object.assign(target, patch);
      this.saveBookings(bookings);
    }
    return target || null;
  },
  updateBookingStatus(id, newStatus) {
    return this.updateBooking(id, { status: newStatus });
  },
  getTutorOffers() {
    const raw = localStorage.getItem("edukita_tutor_offers");
    if (!raw) {
      localStorage.setItem("edukita_tutor_offers", JSON.stringify(DEFAULT_DEMO_TUTOR_OFFERS));
      return JSON.parse(JSON.stringify(DEFAULT_DEMO_TUTOR_OFFERS));
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  },
  saveTutorOffers(offers) {
    localStorage.setItem("edukita_tutor_offers", JSON.stringify(offers));
  },
  addTutorOffer(offer) {
    const offers = this.getTutorOffers();
    offers.unshift(offer);
    this.saveTutorOffers(offers);
  },
  updateTutorOffer(id, patch) {
    const offers = this.getTutorOffers();
    const target = offers.find(o => o.id === id);
    if (target) {
      Object.assign(target, patch);
      this.saveTutorOffers(offers);
    }
    return target || null;
  },
  getStudentRequests() {
    const raw = localStorage.getItem("edukita_student_requests");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch (e) {
      return [];
    }
  },
  saveStudentRequest(req) {
    const list = this.getStudentRequests();
    const idx = list.findIndex(r => (r.studentEmail || "").toLowerCase() === (req.studentEmail || "").toLowerCase());
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...req };
    } else {
      list.unshift(req);
    }
    localStorage.setItem("edukita_student_requests", JSON.stringify(list));
  },
  getNotifications(targetEmail, targetRole) {
    const raw = localStorage.getItem("edukita_notifications");
    if (!raw) return [];
    try {
      const list = JSON.parse(raw);
      if (!targetEmail && !targetRole) return list;
      const emailLower = (targetEmail || "").toLowerCase();
      return list.filter(n => {
        if (targetRole && n.targetRole && n.targetRole !== targetRole) return false;
        if (!n.targetEmail) return true;
        return n.targetEmail.toLowerCase() === emailLower;
      });
    } catch (e) {
      return [];
    }
  },
  addNotification(notif) {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem("edukita_notifications") || "[]");
    } catch (e) {
      list = [];
    }
    list.unshift({
      id: "notif-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      read: false,
      createdAt: new Date().toISOString(),
      ...notif
    });
    localStorage.setItem("edukita_notifications", JSON.stringify(list.slice(0, 60)));
  },
  markAllNotificationsRead(targetEmail, targetRole) {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem("edukita_notifications") || "[]");
    } catch (e) {
      return;
    }
    const emailLower = (targetEmail || "").toLowerCase();
    list.forEach(n => {
      const matchRole = !targetRole || !n.targetRole || n.targetRole === targetRole;
      const matchEmail = !n.targetEmail || n.targetEmail.toLowerCase() === emailLower;
      if (matchRole && matchEmail) n.read = true;
    });
    localStorage.setItem("edukita_notifications", JSON.stringify(list));
  },
  getStudentOpportunities() {
    const users = this.getUsers().filter(u => u.role === "siswa");
    const customReqs = this.getStudentRequests();

    const registeredOpps = users.map((u, idx) => {
      const req = customReqs.find(r => (r.studentEmail || "").toLowerCase() === (u.email || "").toLowerCase());
      return {
        id: "opp-user-" + (u.email || idx),
        student: u.name || "Siswa Baru EduKita",
        studentEmail: u.email,
        subject: req?.subject || u.targetSubject || "Konsultasi & Bimbingan Privat",
        level: req?.level || u.educationLevel || "Pelajar Terdaftar",
        location: u.city || req?.mode || "Online / Fleksibel",
        rate: req?.budget || "Rp 150.000 / sesi",
        priceNumeric: req?.priceNumeric || 150000,
        schedule: req?.schedule || "Jadwal Fleksibel (Menunggu Tutor)",
        notes: req?.notes || "Siswa terdaftar EduKita mencari tutor pendamping.",
        isRegisteredAccount: true
      };
    });

    const demoOpps = [
      { id: "opp-1", student: "Arkananta Dwi", studentEmail: "arkananta.demo@edukita.id", subject: "Matematika SNBT", level: "SMA 12", location: "Bandung (Offline)", rate: "Rp 160.000 / sesi", priceNumeric: 160000, schedule: "3x Seminggu" },
      { id: "opp-2", student: "Nabila Syakirah", studentEmail: "nabila.demo@edukita.id", subject: "Kalkulus & Aljabar", level: "Kuliah TPB", location: "Online (Meet)", rate: "Rp 180.000 / sesi", priceNumeric: 180000, schedule: "Weekend" },
      { id: "opp-3", student: "Rayhan Alfarizi", studentEmail: "rayhan.demo@edukita.id", subject: "Fisika Mekanika", level: "SMA 11", location: "Cimahi / Dago", rate: "Rp 150.000 / sesi", priceNumeric: 150000, schedule: "Selasa & Kamis" },
      { id: "opp-4", student: "Clarissa Aurel", studentEmail: "clarissa.demo@edukita.id", subject: "Matematika SMP", level: "SMP 8", location: "Bandung Wetan", rate: "Rp 130.000 / sesi", priceNumeric: 130000, schedule: "Senin & Rabu" },
      { id: "opp-5", student: "Farel Pratama", studentEmail: "farel.demo@edukita.id", subject: "Penalaran Kuantitatif", level: "Gap Year", location: "Online (Meet)", rate: "Rp 165.000 / sesi", priceNumeric: 165000, schedule: "Fleksibel" }
    ];

    return [...registeredOpps, ...demoOpps];
  },
  getAllPublishedModules(studentUser) {
    const collected = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("edukita_tutor_modules")) {
        try {
          const mods = JSON.parse(localStorage.getItem(k) || "[]");
          if (Array.isArray(mods)) {
            mods.forEach(m => {
              if (m && m.status !== "Draft") {
                collected.push(m);
              }
            });
          }
        } catch (e) {}
      }
    }
    const merged = [...collected, ...STARTER_STUDENT_MODULES];
    const seen = new Set();
    return merged.filter(m => {
      if (!m || !m.id || seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  }
};

// 4. FLOATING TOAST NOTIFICATION
function showToast(message, type = "info") {
  let container = document.getElementById("edukita-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "edukita-toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const iconName = type === "success" ? "check-circle" : type === "error" ? "alert-circle" : "info";
  toast.innerHTML = `
    <i data-lucide="${iconName}" style="width: 20px; height: 20px; flex-shrink: 0;"></i>
    <div style="font-size: 0.875rem; font-weight: 600; line-height: 1.4;">${message}</div>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(12px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// 5. NAVBAR & MOBILE MENU LOGIC
function initNavbar() {
  const authUser = EduStorage.getAuth();
  const navAuthSlots = document.querySelectorAll(".nav-auth-slot");
  const isPagesDir = window.location.pathname.includes("/pages/");
  const prefix = isPagesDir ? "" : "pages/";

  navAuthSlots.forEach((slot, slotIdx) => {
    if (authUser) {
      const dashboardLink = authUser.role === "tutor"
        ? `${prefix}dashboard-tutor.html`
        : `${prefix}dashboard-siswa.html`;
      const profileLink = `${dashboardLink}#profil`;
      const notifLink = authUser.role === "tutor"
        ? `${dashboardLink}#dashboard`
        : `${dashboardLink}#penawaran-tutor`;

      const unreadNotifs = EduStorage.getNotifications(authUser.email, authUser.role).filter(n => !n.read).length;
      const pendingOffers = authUser.role === "siswa"
        ? EduStorage.getTutorOffers().filter(o =>
            (o.studentEmail || "").toLowerCase() === (authUser.email || "").toLowerCase() &&
            o.status === "Menunggu Respon Siswa"
          ).length
        : 0;
      const totalNotifCount = unreadNotifs + pendingOffers;

      const avatarImgSrc = authUser.selfiePhoto || (authUser.avatar ? getTutorAvatarSrc(authUser.avatar, authUser.name) : "");
      const avatarHTML = avatarImgSrc
        ? `<img src="${avatarImgSrc}" alt="${authUser.name || 'Profil'}" class="user-avatar-img" />`
        : `<div class="user-avatar-mini">${authUser.name ? authUser.name.charAt(0).toUpperCase() : "U"}</div>`;

      const menuId = `profile-dropdown-menu-${slotIdx}`;

      slot.innerHTML = `
        <div class="profile-dropdown-wrap">
          <button type="button" class="user-menu-pill btn-profile-dropdown-toggle" aria-expanded="false" aria-controls="${menuId}" title="Menu Akun & Profil">
            ${avatarHTML}
            <div class="user-meta-text">
              <span class="user-meta-name">${authUser.name || "Pengguna"}</span>
              <span class="user-meta-role">${authUser.role === "tutor" ? "Tutor" : "Siswa"}</span>
            </div>
            <i data-lucide="chevron-down" style="width: 15px; height: 15px; color: var(--navy-600);"></i>
            ${totalNotifCount > 0 ? `<span class="nav-notif-dot" title="${totalNotifCount} notifikasi baru"></span>` : ""}
          </button>

          <div class="profile-dropdown-menu" id="${menuId}" role="menu">
            <div class="profile-dropdown-header">
              <div style="font-size: 0.8125rem; font-weight: 800; color: var(--navy-900);">${authUser.name || "Pengguna"}</div>
              <div style="font-size: 0.72rem; color: var(--text-muted);">${authUser.email || ""}</div>
            </div>
            <a href="${dashboardLink}" class="profile-dropdown-item" role="menuitem">
              <span class="profile-dropdown-item-left">
                <i data-lucide="layout-dashboard" style="width: 16px; height: 16px; color: var(--primary-600);"></i>
                <span>Dashboard Saya</span>
              </span>
            </a>
            <a href="${profileLink}" class="profile-dropdown-item" role="menuitem">
              <span class="profile-dropdown-item-left">
                <i data-lucide="user-check" style="width: 16px; height: 16px; color: var(--primary-600);"></i>
                <span>${authUser.role === "tutor" ? "Profil Tutor" : "Profil & Lengkapi Akun"}</span>
              </span>
            </a>
            <a href="${notifLink}" class="profile-dropdown-item" role="menuitem">
              <span class="profile-dropdown-item-left">
                <i data-lucide="bell" style="width: 16px; height: 16px; color: #d97706;"></i>
                <span>Notifikasi</span>
              </span>
              ${totalNotifCount > 0 ? `<span class="nav-count-badge">${totalNotifCount}</span>` : ""}
            </a>
            <button type="button" class="profile-dropdown-item danger btn-logout-action" role="menuitem">
              <span class="profile-dropdown-item-left">
                <i data-lucide="log-out" style="width: 16px; height: 16px;"></i>
                <span>Keluar Akun</span>
              </span>
            </button>
          </div>
        </div>
      `;
    } else {
      // Not Logged In
      slot.innerHTML = `
        <a href="${prefix}login.html" class="btn btn-secondary btn-sm">Masuk</a>
        <a href="${prefix}register.html" class="btn btn-primary btn-sm">Daftar Akun</a>
      `;
    }
  });

  // Profile Dropdown toggle handlers
  document.querySelectorAll(".btn-profile-dropdown-toggle").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wrap = btn.closest(".profile-dropdown-wrap");
      const menu = wrap ? wrap.querySelector(".profile-dropdown-menu") : null;
      const isOpen = menu ? menu.classList.contains("open") : false;
      document.querySelectorAll(".profile-dropdown-menu.open").forEach(m => m.classList.remove("open"));
      document.querySelectorAll(".btn-profile-dropdown-toggle").forEach(b => b.setAttribute("aria-expanded", "false"));
      if (menu && !isOpen) {
        menu.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".profile-dropdown-wrap")) {
      document.querySelectorAll(".profile-dropdown-menu.open").forEach(m => m.classList.remove("open"));
      document.querySelectorAll(".btn-profile-dropdown-toggle").forEach(b => b.setAttribute("aria-expanded", "false"));
    }
  });

  // Attach logout handler
  document.querySelectorAll(".btn-logout-action, #btn-logout-action").forEach(btn => {
    btn.addEventListener("click", () => {
      EduStorage.logout();
    });
  });

  // Mobile Menu Drawer Toggling
  const toggleBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-nav-drawer");
  const overlay = document.getElementById("mobile-overlay");
  const closeBtn = document.getElementById("mobile-drawer-close");

  function openDrawer() {
    if (drawer) drawer.classList.add("open");
    if (overlay) overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (drawer) drawer.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (toggleBtn) toggleBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDrawer();
      document.querySelectorAll(".profile-dropdown-menu.open").forEach(m => m.classList.remove("open"));
    }
  });

  if (window.lucide) window.lucide.createIcons();
}

// 6. TUTOR CARD TEMPLATE GENERATOR
function renderTutorCardHTML(tutor, isInsidePages = false) {
  const detailLink = isInsidePages 
    ? `detail-tutor.html?id=${tutor.id}` 
    : `pages/detail-tutor.html?id=${tutor.id}`;

  const tagsHTML = tutor.subjects.map(s => `
    <span class="subject-tag ${s === 'UTBK/SNBT' ? 'primary' : ''}">${s}</span>
  `).join("");

  const modesBadge = tutor.modes.join(" • ");

  return `
    <article class="tutor-card" data-id="${tutor.id}">
      <div class="tutor-card-top">
        <div class="tutor-avatar-box">
          <img src="${getTutorAvatarSrc(tutor.avatar, tutor.name)}" alt="${tutor.name}" class="tutor-avatar" loading="lazy" />
          <span class="tutor-online-status" title="Tutor Aktif"></span>
        </div>
        <div class="tutor-info-meta">
          <h3 class="tutor-name">
            ${tutor.name}
            <i data-lucide="check-check" style="width: 16px; height: 16px; color: #0284c7;" title="Tutor Terverifikasi"></i>
          </h3>
          <p class="tutor-univ">${tutor.university}</p>
          <div class="tutor-rating-row">
            <span class="rating-stars">
              <i data-lucide="star" style="width: 15px; height: 15px; fill: #f59e0b; color: #f59e0b;"></i>
              ${tutor.rating}
            </span>
            <span class="rating-reviews">(${tutor.reviewsCount} ulasan • ${tutor.sessionsCount}+ sesi)</span>
          </div>
        </div>
      </div>

      <div class="tutor-subjects-tags">
        ${tagsHTML}
      </div>

      <p class="tutor-bio-snippet">${tutor.bio}</p>

      <div class="tutor-card-meta-list">
        <div class="meta-row">
          <span>Metode:</span>
          <span>${modesBadge}</span>
        </div>
        <div class="meta-row">
          <span>Lokasi:</span>
          <span>${tutor.location}</span>
        </div>
      </div>

      <div class="tutor-card-bottom">
        <div class="tutor-price-box">
          <span class="price-sub">Tarif per jam</span>
          <div class="price-val">${tutor.priceFormatted}</div>
        </div>
        <div class="tutor-card-actions">
          <a href="${detailLink}" class="btn btn-secondary btn-sm">Profil</a>
          <button type="button" class="btn btn-primary btn-sm btn-open-booking" data-tutor-id="${tutor.id}">
            Ajukan Sesi
          </button>
        </div>
      </div>
    </article>
  `;
}

// 7. TUTOR SEARCH & FILTER SYSTEM (For cari-tutor.html and index hero)
function initTutorCatalog() {
  const container = document.getElementById("tutor-catalog-grid");
  const counterEl = document.getElementById("catalog-result-count");
  if (!container) return;

  const searchInput = document.getElementById("filter-keyword");
  const subjectFilter = document.getElementById("filter-subject");
  const modeRadios = document.querySelectorAll("input[name='filter-mode']");
  const sortSelect = document.getElementById("catalog-sort");
  const resetBtn = document.getElementById("btn-reset-filters");
  const priceRadios = document.querySelectorAll("input[name='filter-price']");

  // Check URL query parameters for initial filters (e.g., ?kategori=UTBK/SNBT)
  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get("kategori");
  const initialKeyword = urlParams.get("q");

  if (initialCategory && subjectFilter) {
    subjectFilter.value = initialCategory;
  }
  if (initialKeyword && searchInput) {
    searchInput.value = initialKeyword;
  }

  function applyFilters() {
    let list = [...EduStorage.getAllTutors()];

    // Keyword filter
    const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (keyword) {
      list = list.filter(t => 
        t.name.toLowerCase().includes(keyword) ||
        t.subjects.some(s => s.toLowerCase().includes(keyword)) ||
        t.university.toLowerCase().includes(keyword) ||
        t.location.toLowerCase().includes(keyword) ||
        t.bio.toLowerCase().includes(keyword)
      );
    }

    // Subject Filter
    const selectedSubject = subjectFilter ? subjectFilter.value : "";
    if (selectedSubject && selectedSubject !== "semua") {
      list = list.filter(t => t.subjects.includes(selectedSubject));
    }

    // Mode Filter
    let selectedMode = "semua";
    modeRadios.forEach(r => {
      if (r.checked) selectedMode = r.value;
    });
    if (selectedMode !== "semua") {
      list = list.filter(t => t.modes.includes(selectedMode));
    }

    // Price Filter
    let selectedPrice = "semua";
    priceRadios.forEach(r => {
      if (r.checked) selectedPrice = r.value;
    });
    if (selectedPrice === "under-100") {
      list = list.filter(t => t.pricePerHour <= 100000);
    } else if (selectedPrice === "100-130") {
      list = list.filter(t => t.pricePerHour > 100000 && t.pricePerHour <= 130000);
    } else if (selectedPrice === "above-130") {
      list = list.filter(t => t.pricePerHour > 130000);
    }

    // Sorting
    const sortVal = sortSelect ? sortSelect.value : "rating-desc";
    if (sortVal === "rating-desc") {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortVal === "price-asc") {
      list.sort((a, b) => a.pricePerHour - b.pricePerHour);
    } else if (sortVal === "price-desc") {
      list.sort((a, b) => b.pricePerHour - a.pricePerHour);
    } else if (sortVal === "sessions-desc") {
      list.sort((a, b) => b.sessionsCount - a.sessionsCount);
    }

    // Render cards
    const isInsidePages = window.location.pathname.includes("/pages/");
    if (list.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; background: #ffffff; padding: 3.5rem 2rem; border-radius: 16px; border: 1px dashed var(--border-color); text-align: center;">
          <i data-lucide="search-x" style="width: 48px; height: 48px; color: var(--text-muted); margin: 0 auto 1rem auto;"></i>
          <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.5rem;">Tidak Ada Tutor yang Cocok</h3>
          <p style="color: var(--text-muted); max-width: 450px; margin: 0 auto 1.5rem auto;">
            Coba ubah kata kunci pencarian, hilangkan filter mata pelajaran, atau reset filter untuk melihat semua tutor yang tersedia.
          </p>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-empty-reset">Reset Semua Filter</button>
        </div>
      `;
      const emptyReset = document.getElementById("btn-empty-reset");
      if (emptyReset) {
        emptyReset.addEventListener("click", () => {
          if (resetBtn) resetBtn.click();
        });
      }
    } else {
      container.innerHTML = list.map(t => renderTutorCardHTML(t, isInsidePages)).join("");
    }

    if (counterEl) {
      counterEl.textContent = `Menampilkan ${list.length} tutor pilihan`;
    }

    if (window.lucide) window.lucide.createIcons();
    attachBookingModalTriggers();
  }

  // Event Listeners for Filters
  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (subjectFilter) subjectFilter.addEventListener("change", applyFilters);
  modeRadios.forEach(r => r.addEventListener("change", applyFilters));
  priceRadios.forEach(r => r.addEventListener("change", applyFilters));
  if (sortSelect) sortSelect.addEventListener("change", applyFilters);

  if (resetBtn) {
    resetBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (searchInput) searchInput.value = "";
      if (subjectFilter) subjectFilter.value = "semua";
      modeRadios.forEach(r => { r.checked = r.value === "semua"; });
      priceRadios.forEach(r => { r.checked = r.value === "semua"; });
      if (sortSelect) sortSelect.value = "rating-desc";
      applyFilters();
      showToast("Filter pencarian telah direset.", "info");
    });
  }

  // Run initial filter
  applyFilters();
}

// 8. DETAIL TUTOR PAGE LOGIC
function initTutorDetail() {
  const detailContainer = document.getElementById("tutor-detail-content");
  if (!detailContainer) return;

  const urlParams = new URLSearchParams(window.location.search);
  const tutorId = urlParams.get("id") || "tutor-1";
  const allTutors = EduStorage.getAllTutors();
  const tutor = allTutors.find(t => t.id === tutorId) || allTutors[0];

  document.title = `${tutor.name} - Tutor EduKita`;

  // Render detail profile page
  const subjectsPills = tutor.subjects.map(s => `<span class="badge badge-primary">${s}</span>`).join(" ");
  const levelsPills = tutor.levels.map(l => `<span class="badge badge-indigo">${l}</span>`).join(" ");
  const modesPills = tutor.modes.map(m => `<span class="badge badge-green">${m}</span>`).join(" ");

  const eduTimeline = tutor.education.map(e => `
    <div class="timeline-item">
      <div class="timeline-title">${e.title}</div>
      <div class="timeline-sub">${e.year}</div>
    </div>
  `).join("");

  const schedulesList = tutor.schedules.map(sch => `
    <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; font-size: 0.875rem;">
      <i data-lucide="calendar" style="width: 16px; height: 16px; color: var(--primary-500);"></i>
      <span>${sch}</span>
    </div>
  `).join("");

  const reviewsList = tutor.reviews.map(rev => `
    <div style="background: var(--navy-50); border: 1px solid var(--border-color); border-radius: 12px; padding: 1.25rem; margin-bottom: 1rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
        <span style="font-weight: 700; font-size: 0.9375rem; color: var(--navy-900);">${rev.name}</span>
        <div style="display: flex; gap: 2px; color: #f59e0b;">
          ${Array(rev.rating).fill('<i data-lucide="star" style="width: 14px; height: 14px; fill: #f59e0b;"></i>').join("")}
        </div>
      </div>
      <p style="font-size: 0.875rem; color: var(--navy-600); line-height: 1.6;">"${rev.text}"</p>
    </div>
  `).join("");

  detailContainer.innerHTML = `
    <div class="tutor-detail-layout">
      <!-- Left Column: Details -->
      <div class="tutor-detail-left">
        <div class="tutor-profile-header">
          <div class="tutor-detail-avatar-box">
            <img src="${getTutorAvatarSrc(tutor.avatar, tutor.name)}" alt="${tutor.name}" class="tutor-detail-avatar" />
          </div>
          <div class="tutor-detail-main-info">
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
              <span class="badge badge-verified">
                <i data-lucide="check-check" style="width: 14px; height: 14px;"></i> Tutor Terverifikasi
              </span>
              <span class="badge badge-gold">⭐ ${tutor.rating} / 5.0</span>
            </div>
            <h1 class="detail-name-title">${tutor.name}</h1>
            <p class="detail-headline">${tutor.title}</p>
            <p style="font-size: 0.875rem; color: var(--navy-600);">📍 ${tutor.location} • ${tutor.university}</p>

            <div class="detail-stats-bar">
              <div class="detail-stat-unit">
                <i data-lucide="book-open" style="color: var(--primary-500); width: 18px; height: 18px;"></i>
                <span><strong>${tutor.sessionsCount}+</strong> Sesi Selesai</span>
              </div>
              <div class="detail-stat-unit">
                <i data-lucide="users" style="color: var(--primary-500); width: 18px; height: 18px;"></i>
                <span><strong>${tutor.reviewsCount}</strong> Ulasan Siswa</span>
              </div>
              <div class="detail-stat-unit">
                <i data-lucide="clock" style="color: var(--primary-500); width: 18px; height: 18px;"></i>
                <span>Respon Cepat (&lt; 15 mnt)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bio & Philosophy -->
        <div class="detail-section-card">
          <h2 class="detail-card-title"><i data-lucide="user"></i> Tentang Tutor</h2>
          <p class="detail-text-body" style="margin-bottom: 1.25rem;">${tutor.bio}</p>
          <div style="background: var(--primary-50); border-left: 4px solid var(--primary-500); padding: 1rem 1.25rem; border-radius: 0 8px 8px 0;">
            <p style="font-size: 0.875rem; font-style: italic; color: var(--primary-800);">"${tutor.teachingPhilosophy}"</p>
          </div>
        </div>

        <!-- Subjects & Specialization -->
        <div class="detail-section-card">
          <h2 class="detail-card-title"><i data-lucide="award"></i> Bidang Studi & Jenjang Ajar</h2>
          <div style="margin-bottom: 1rem;">
            <span style="font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.5rem;">Mata Pelajaran:</span>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">${subjectsPills}</div>
          </div>
          <div style="margin-bottom: 1rem;">
            <span style="font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.5rem;">Tingkat / Jenjang:</span>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">${levelsPills}</div>
          </div>
          <div>
            <span style="font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); display: block; margin-bottom: 0.5rem;">Metode Belajar:</span>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">${modesPills}</div>
          </div>
        </div>

        <!-- Education History -->
        <div class="detail-section-card">
          <h2 class="detail-card-title"><i data-lucide="graduation-cap"></i> Riwayat Pendidikan & Prestasi</h2>
          <div class="timeline-list">${eduTimeline}</div>
        </div>

        <!-- Reviews -->
        <div class="detail-section-card">
          <h2 class="detail-card-title"><i data-lucide="message-square"></i> Ulasan Siswa (${tutor.reviewsCount})</h2>
          ${reviewsList}
        </div>
      </div>

      <!-- Right Column: Sticky Booking Widget -->
      <div class="tutor-detail-right">
        <div class="sticky-booking-widget">
          <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.05em;">Tarif Privat 1-on-1</span>
          <div class="widget-price-tag">
            <span class="widget-price-amount">${tutor.priceFormatted}</span>
            <span class="widget-price-period">/ jam pelajaran</span>
          </div>

          <div class="widget-perks-list">
            <div class="widget-perk-item">
              <i data-lucide="check-circle-2"></i>
              <span>Konsultasi rencana belajar gratis</span>
            </div>
            <div class="widget-perk-item">
              <i data-lucide="check-circle-2"></i>
              <span>Bahan ajar & bank soal terkurasi</span>
            </div>
            <div class="widget-perk-item">
              <i data-lucide="check-circle-2"></i>
              <span>Jaminan tutor cocok atau ganti</span>
            </div>
            <div class="widget-perk-item">
              <i data-lucide="check-circle-2"></i>
              <span>Fleksibel jadwal online/offline</span>
            </div>
          </div>

          <div style="margin-bottom: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
            <span style="font-size: 0.8125rem; font-weight: 700; color: var(--navy-800); display: block; margin-bottom: 0.5rem;">Pilihan Jadwal Rutin:</span>
            ${schedulesList}
          </div>

          <button type="button" class="btn btn-primary btn-block btn-lg btn-open-booking" data-tutor-id="${tutor.id}">
            Ajukan Sesi Belajar
          </button>
          <p style="font-size: 0.75rem; text-align: center; color: var(--text-muted); margin-top: 0.75rem;">
            Tidak dikenakan biaya saat pengajuan. Pembayaran aman dilakukan setelah jadwal disepakati.
          </p>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  attachBookingModalTriggers();
}

// 9. BOOKING MODAL LOGIC (AJUKAN SESI BELAJAR)
function initBookingModal() {
  const modal = document.getElementById("edukita-booking-modal");
  if (!modal) return;

  const closeBtn = document.getElementById("modal-booking-close");
  const cancelBtn = document.getElementById("modal-booking-cancel");
  const form = document.getElementById("booking-submission-form");

  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const tutorId = document.getElementById("booking-tutor-id").value;
      const allTutors = EduStorage.getAllTutors();
      const tutor = allTutors.find(t => t.id === tutorId) || allTutors[0];
      const subject = document.getElementById("booking-subject").value;
      const mode = document.getElementById("booking-mode").value;
      const date = document.getElementById("booking-date").value;
      const time = document.getElementById("booking-time").value;
      const durationHours = parseInt(document.getElementById("booking-duration").value || "2", 10);
      const notes = document.getElementById("booking-notes").value;
      const studentName = document.getElementById("booking-student-name").value.trim();
      const studentEmail = document.getElementById("booking-student-email").value.trim();

      if (!date || !time || !studentName || !studentEmail) {
        showToast("Mohon lengkapi formulir pengajuan sesi belajar.", "error");
        return;
      }

      const calculatedTotal = tutor.pricePerHour * durationHours;
      const formatter = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
      const nowId = Date.now();

      const newBooking = {
        id: "book-" + nowId,
        origin: "student_request",
        invoiceNumber: "INV-EDU-" + String(nowId).slice(-6),
        tutorId: tutor.id,
        tutorName: tutor.name,
        tutorEmail: tutor.email || "",
        tutorSubject: subject,
        tutorAvatar: tutor.avatar,
        studentName: studentName,
        studentEmail: studentEmail,
        date: date,
        time: time,
        mode: mode,
        locationNote: mode === "Online" ? "Link Tatap Maya (Google Meet otomatis)" : "Tatap Muka di Rumah / Lokasi Kesepakatan",
        notes: notes || "Pendampingan materi dan latihan soal.",
        status: "Menunggu Persetujuan Tutor",
        paymentStatus: "Belum Bayar",
        tutorAcceptedIntoClass: false,
        feeNumeric: calculatedTotal,
        totalFee: formatter.format(calculatedTotal),
        createdAt: new Date().toISOString()
      };

      EduStorage.addBooking(newBooking);

      // Kirim notifikasi ke akun tutor yang dituju
      EduStorage.addNotification({
        targetEmail: tutor.email || tutor.id,
        targetRole: "tutor",
        type: "booking_request",
        title: "Pengajuan Sesi Belajar Baru",
        message: `${studentName} mengajukan sesi ${subject} (${date}, ${time}). Menunggu persetujuan Anda.`
      });

      closeModal();
      showToast(`Pengajuan sesi dikirim ke ${tutor.name}! Pantau status & pembayaran di Riwayat Tagihan.`, "success");

      // If on student dashboard, re-render
      if (document.getElementById("student-bookings-list")) {
        StudentDashboard.renderAll();
      }
    });

    // Dynamic fee calculator on duration change
    const durationSelect = document.getElementById("booking-duration");
    const feeDisplay = document.getElementById("booking-fee-estimate");

    function updateEstimatedFee() {
      if (!durationSelect || !feeDisplay) return;
      const tutorId = document.getElementById("booking-tutor-id").value;
      const allTutors = EduStorage.getAllTutors();
      const tutor = allTutors.find(t => t.id === tutorId) || allTutors[0];
      const hours = parseInt(durationSelect.value || "2", 10);
      const total = tutor.pricePerHour * hours;
      const formatter = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
      feeDisplay.textContent = `${formatter.format(total)} (${hours} Jam)`;
    }

    if (durationSelect) {
      durationSelect.addEventListener("change", updateEstimatedFee);
    }
  }
}

function attachBookingModalTriggers() {
  const modal = document.getElementById("edukita-booking-modal");
  if (!modal) return;

  const triggerButtons = document.querySelectorAll(".btn-open-booking");
  triggerButtons.forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      const tutorId = btn.getAttribute("data-tutor-id") || "tutor-1";
      const allTutors = EduStorage.getAllTutors();
      const tutor = allTutors.find(t => t.id === tutorId) || allTutors[0];

      // Pre-fill modal data
      const tutorIdInput = document.getElementById("booking-tutor-id");
      const tutorNameDisp = document.getElementById("modal-booking-tutor-name");
      const tutorRateDisp = document.getElementById("modal-booking-tutor-rate");
      const subjectSelect = document.getElementById("booking-subject");
      const studentNameInput = document.getElementById("booking-student-name");
      const studentEmailInput = document.getElementById("booking-student-email");
      const dateInput = document.getElementById("booking-date");

      if (tutorIdInput) tutorIdInput.value = tutor.id;
      if (tutorNameDisp) tutorNameDisp.textContent = tutor.name;
      if (tutorRateDisp) tutorRateDisp.textContent = `${tutor.priceFormatted} / jam`;

      // Pre-populate subjects
      if (subjectSelect) {
        subjectSelect.innerHTML = tutor.subjects.map(s => `<option value="${s}">${s}</option>`).join("");
      }

      // Pre-populate student data if logged in
      const currentAuth = EduStorage.getAuth();
      if (currentAuth) {
        if (studentNameInput && !studentNameInput.value) studentNameInput.value = currentAuth.name;
        if (studentEmailInput && !studentEmailInput.value) studentEmailInput.value = currentAuth.email;
      }

      // Set default date to tomorrow
      if (dateInput && !dateInput.value) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 2);
        dateInput.value = tomorrow.toISOString().split("T")[0];
      }

      // Trigger estimate calculation
      const durationSelect = document.getElementById("booking-duration");
      const feeDisplay = document.getElementById("booking-fee-estimate");
      if (durationSelect && feeDisplay) {
        const hours = parseInt(durationSelect.value || "2", 10);
        const formatter = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
        feeDisplay.textContent = `${formatter.format(tutor.pricePerHour * hours)} (${hours} Jam)`;
      }

      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    };
  });
}

// 10. AUTHENTICATION (LOGIN & REGISTRATION) LOGIC
function initAuthForms() {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const roleTabs = document.querySelectorAll(".role-tab");
  const roleInput = document.getElementById("auth-role-input");

  // Role Switcher Tabs
  if (roleTabs.length > 0) {
    roleTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        roleTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        const role = tab.getAttribute("data-role");
        if (roleInput) roleInput.value = role;

        const roleHint = document.getElementById("role-hint-text");
        if (roleHint) {
          roleHint.textContent = role === "tutor" 
            ? "Masuk sebagai Tutor untuk mengelola jadwal dan siswa bimbingan Anda."
            : "Masuk sebagai Siswa / Orang Tua untuk mencari tutor dan memantau sesi belajar.";
        }
      });
    });
  }

  // Demo Login Buttons
  const demoStudentBtn = document.getElementById("btn-demo-student");
  const demoTutorBtn = document.getElementById("btn-demo-tutor");

  if (demoStudentBtn) {
    demoStudentBtn.addEventListener("click", () => {
      const demoUser = {
        name: "Budi Santoso",
        email: "budi@edukita.id",
        phone: "081234567890",
        role: "siswa",
        isDemo: true,
        profileCompleted: true,
        snbtScore: 685,
        educationLevel: "SMA Kelas 12",
        school: "SMAN 3 Bandung",
        city: "Bandung"
      };
      EduStorage.setAuth(demoUser);
      showToast("Berhasil masuk sebagai Siswa Demo (Budi Santoso)", "success");
      setTimeout(() => {
        window.location.href = "dashboard-siswa.html";
      }, 600);
    });
  }

  if (demoTutorBtn) {
    demoTutorBtn.addEventListener("click", () => {
      const demoUser = {
        name: "Rizky Megantara",
        email: "megantara@edukita.id",
        role: "tutor",
        tutorId: "tutor-1",
        isDemo: true
      };
      EduStorage.setAuth(demoUser);
      showToast("Berhasil masuk sebagai Tutor Demo (Rizky Megantara)", "success");
      setTimeout(() => {
        window.location.href = "dashboard-tutor.html";
      }, 600);
    });
  }

  // Form Submissions
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;
      const role = roleInput ? roleInput.value : "siswa";

      if (!email || !password) {
        showToast("Harap isi email dan kata sandi.", "error");
        return;
      }

      if (password.length < 6) {
        showToast("Kata sandi minimal 6 karakter.", "error");
        return;
      }

      const lowerEmail = email.toLowerCase();
      const existing = EduStorage.findUserByEmail(email);

      let user;
      if (lowerEmail === "budi@edukita.id" && role === "siswa") {
        user = {
          name: "Budi Santoso",
          email: "budi@edukita.id",
          phone: "081234567890",
          role: "siswa",
          isDemo: true,
          profileCompleted: true,
          snbtScore: 685,
          educationLevel: "SMA Kelas 12",
          school: "SMAN 3 Bandung",
          city: "Bandung"
        };
      } else if (lowerEmail === "megantara@edukita.id" && role === "tutor") {
        user = {
          name: "Rizky Megantara",
          email: "megantara@edukita.id",
          role: "tutor",
          tutorId: "tutor-1",
          isDemo: true
        };
      } else if (existing && existing.role === role) {
        user = { ...existing, isDemo: false };
      } else {
        const displayName = existing?.name || email.split("@")[0];
        user = {
          name: displayName,
          email: email,
          role: role,
          tutorId: role === "tutor" ? ("tutor-" + lowerEmail.replace(/[^a-z0-9]/g, "")) : undefined,
          isDemo: false,
          profileCompleted: false,
          snbtScore: 0
        };
        EduStorage.saveUser(user);
      }

      EduStorage.setAuth(user);
      showToast(`Login berhasil! Selamat datang, ${user.name}`, "success");
      setTimeout(() => {
        window.location.href = role === "tutor" ? "dashboard-tutor.html" : "dashboard-siswa.html";
      }, 600);
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const phone = document.getElementById("reg-phone").value.trim();
      const password = document.getElementById("reg-password").value;
      const role = roleInput ? roleInput.value : "siswa";

      if (!name || !email || !password) {
        showToast("Lengkapi semua kolom formulir pendaftaran.", "error");
        return;
      }

      if (password.length < 6) {
        showToast("Kata sandi minimal 6 karakter.", "error");
        return;
      }

      const user = {
        name,
        email,
        phone,
        role,
        isDemo: false,
        isNewAccount: true,
        profileCompleted: false,
        snbtScore: 0,
        educationLevel: "",
        school: "",
        city: "",
        identityType: "",
        identityPhoto: "",
        selfiePhoto: "",
        avatar: "",
        createdAt: new Date().toISOString()
      };

      EduStorage.saveUser(user);
      EduStorage.setAuth(user);

      showToast("Registrasi berhasil! Silakan lengkapi identitas akun Anda di Dashboard.", "success");
      setTimeout(() => {
        window.location.href = role === "tutor" ? "dashboard-tutor.html" : "dashboard-siswa.html?onboarding=1";
      }, 600);
    });
  }
}

// 11. STUDENT DASHBOARD SPA CONTROLLER
const StudentDashboard = {
  currentTab: "jadwal",
  tabs: ["jadwal", "penawaran-tutor", "tagihan", "modul", "profil"],
  pendingIdPhotoData: "",
  pendingSelfiePhotoData: "",
  pendingPaymentProof: "",
  pendingPaymentProofName: "",
  activePaymentBookingId: null,

  getCurrentStudent() {
    const auth = EduStorage.getAuth();
    if (!auth) return null;
    const saved = EduStorage.findUserByEmail(auth.email);
    return saved ? { ...auth, ...saved } : auth;
  },

  matchesStudent(record, user) {
    if (!record || !user) return false;
    const uEmail = (user.email || "").toLowerCase();
    const uName = (user.name || "").toLowerCase();
    if (record.studentEmail && uEmail) {
      return record.studentEmail.toLowerCase() === uEmail;
    }
    return record.studentName && uName && record.studentName.toLowerCase() === uName;
  },

  init() {
    const bookingsContainer = document.getElementById("student-bookings-list");
    if (!bookingsContainer) return;

    let user = this.getCurrentStudent();
    if (!user || user.role !== "siswa") {
      user = {
        name: "Budi Santoso",
        email: "budi@edukita.id",
        phone: "081234567890",
        role: "siswa",
        isDemo: true,
        profileCompleted: true,
        snbtScore: 685,
        educationLevel: "SMA Kelas 12",
        school: "SMAN 3 Bandung",
        city: "Bandung"
      };
      EduStorage.setAuth(user);
    }

    this.bindNavigation();
    this.bindNotificationBell();
    this.bindProfileForm();
    this.bindPaymentModal();
    this.bindModuleModal();
    this.bindStudentRequestForm();

    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (this.tabs.includes(hash)) {
      this.switchTab(hash);
    } else if (params.get("onboarding") === "1" && !user.profileCompleted) {
      this.switchTab("jadwal");
    } else {
      this.switchTab("jadwal");
    }

    this.renderAll();
  },

  bindNavigation() {
    document.querySelectorAll(".student-tab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        this.switchTab(target);
      });
    });

    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      if (this.tabs.includes(hash) && hash !== this.currentTab) {
        this.switchTab(hash);
      }
    });

    const mobileToggle = document.getElementById("btn-student-mobile-menu");
    const sidebar = document.getElementById("student-sidebar");
    const overlay = document.getElementById("student-sidebar-overlay");

    const closeDrawer = () => {
      if (sidebar) sidebar.classList.remove("drawer-open");
      if (overlay) overlay.classList.remove("active");
      document.body.style.overflow = "";
    };

    if (mobileToggle && sidebar && overlay) {
      mobileToggle.addEventListener("click", () => {
        sidebar.classList.add("drawer-open");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
      });
    }
    if (overlay) overlay.addEventListener("click", closeDrawer);

    const logoutBtn = document.getElementById("btn-student-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => EduStorage.logout());
    }
  },

  switchTab(tabName) {
    if (!this.tabs.includes(tabName)) tabName = "jadwal";
    this.currentTab = tabName;

    document.querySelectorAll(".student-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".student-view-panel").forEach(panel => {
      panel.classList.toggle("active", panel.id === `student-panel-${tabName}`);
    });

    if (history.pushState) {
      history.pushState(null, null, `#${tabName}`);
    }

    const sidebar = document.getElementById("student-sidebar");
    const overlay = document.getElementById("student-sidebar-overlay");
    if (sidebar) sidebar.classList.remove("drawer-open");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";

    this.renderAll();
  },

  bindNotificationBell() {
    const bellBtn = document.getElementById("btn-student-notif");
    const dropdown = document.getElementById("student-notif-dropdown");
    const readAllBtn = document.getElementById("btn-student-notif-read-all");

    if (bellBtn && dropdown) {
      bellBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !dropdown.classList.contains("open");
        dropdown.classList.toggle("open", open);
        bellBtn.setAttribute("aria-expanded", String(open));
      });
    }

    if (readAllBtn) {
      readAllBtn.addEventListener("click", () => {
        const user = this.getCurrentStudent();
        if (user) {
          EduStorage.markAllNotificationsRead(user.email, "siswa");
          this.renderNotifications();
        }
      });
    }

    document.addEventListener("click", (e) => {
      if (dropdown && !e.target.closest(".notif-bell-wrap")) {
        dropdown.classList.remove("open");
        if (bellBtn) bellBtn.setAttribute("aria-expanded", "false");
      }
    });
  },

  renderAll() {
    const user = this.getCurrentStudent();
    if (!user) return;

    this.renderIdentityChrome(user);
    this.renderNotifications();
    this.renderDashboardAndBookings(user);
    this.renderTutorOffers(user);
    this.renderInvoices(user);
    this.renderModules(user);
    this.populateProfileForm(user);

    if (window.lucide) window.lucide.createIcons();
  },

  renderIdentityChrome(user) {
    const nameEl = document.getElementById("student-user-name");
    const sideNameEl = document.getElementById("student-sidebar-name");
    const sideStatusEl = document.getElementById("student-sidebar-status");
    const topNameEl = document.getElementById("student-topbar-name");
    const sideAvatarEl = document.getElementById("student-sidebar-avatar");
    const topAvatarEl = document.getElementById("student-topbar-avatar");

    const avatarSrc = user.selfiePhoto || getInitialAvatarSVG(user.name);
    if (nameEl) nameEl.textContent = user.name || "Peserta EduKita";
    if (sideNameEl) sideNameEl.textContent = user.name || "Peserta EduKita";
    if (topNameEl) topNameEl.textContent = user.name || "Peserta";
    if (sideAvatarEl) sideAvatarEl.src = avatarSrc;
    if (topAvatarEl) topAvatarEl.src = avatarSrc;

    if (sideStatusEl) {
      if (user.profileCompleted) {
        sideStatusEl.textContent = "Akun Terverifikasi";
        sideStatusEl.style.color = "#059669";
      } else {
        sideStatusEl.textContent = "Perlu Lengkapi Identitas";
        sideStatusEl.style.color = "#d97706";
      }
    }

    const onboardingBanner = document.getElementById("student-onboarding-banner");
    if (onboardingBanner) {
      onboardingBanner.style.display = user.profileCompleted ? "none" : "flex";
    }

    const profBadge = document.getElementById("badge-student-profile");
    if (profBadge) {
      profBadge.style.display = user.profileCompleted ? "none" : "inline-flex";
    }
  },

  renderNotifications() {
    const user = this.getCurrentStudent();
    if (!user) return;

    const notifs = EduStorage.getNotifications(user.email, "siswa");
    const offers = EduStorage.getTutorOffers().filter(o => this.matchesStudent(o, user) && o.status === "Menunggu Respon Siswa");
    const unreadNotifs = notifs.filter(n => !n.read);

    const totalAlert = unreadNotifs.length + offers.length;
    const badgeEl = document.getElementById("student-notif-badge");
    if (badgeEl) {
      badgeEl.textContent = totalAlert;
      badgeEl.style.display = totalAlert > 0 ? "inline-flex" : "none";
    }

    const listEl = document.getElementById("student-notif-list");
    if (!listEl) return;

    const items = [];
    offers.forEach(o => {
      items.push({
        title: `Tutor ${o.tutorName} Mengajukan Diri`,
        message: `${o.subject} (${o.priceFormatted}) — klik untuk melihat & merespon.`,
        unread: true,
        tab: "penawaran-tutor"
      });
    });
    notifs.forEach(n => {
      items.push({
        title: n.title || "Notifikasi EduKita",
        message: n.message || "",
        unread: !n.read,
        tab: n.tab || (n.type === "booking_approved" ? "tagihan" : n.type === "tutor_offer" ? "penawaran-tutor" : "jadwal")
      });
    });

    if (items.length === 0) {
      listEl.innerHTML = `
        <div style="padding: 1.5rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.8125rem;">
          Belum ada notifikasi baru saat ini.
        </div>
      `;
    } else {
      listEl.innerHTML = items.map(it => `
        <div class="notif-item ${it.unread ? "unread" : ""}" onclick="StudentDashboard.switchTab('${it.tab}'); document.getElementById('student-notif-dropdown')?.classList.remove('open');">
          <i data-lucide="bell" style="width: 16px; height: 16px; color: var(--primary-600); flex-shrink: 0; margin-top: 2px;"></i>
          <div>
            <div style="font-size: 0.8125rem; font-weight: 700; color: var(--navy-900);">${it.title}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); line-height: 1.4;">${it.message}</div>
          </div>
        </div>
      `).join("");
    }
  },

  renderDashboardAndBookings(user) {
    const bookings = EduStorage.getBookings().filter(b => this.matchesStudent(b, user));
    const offers = EduStorage.getTutorOffers().filter(o => this.matchesStudent(o, user) && o.status === "Menunggu Respon Siswa");
    const unpaidApproved = bookings.filter(b => b.status === "Menunggu Pembayaran" && b.paymentStatus !== "Lunas");

    const totalBookingsEl = document.getElementById("metric-student-total-sessions");
    const upcomingCountEl = document.getElementById("metric-student-upcoming");
    const snbtScoreEl = document.getElementById("metric-student-snbt-score");

    if (totalBookingsEl) totalBookingsEl.textContent = String(bookings.length);
    if (upcomingCountEl) {
      const activeCount = bookings.filter(b => b.status !== "Ditolak" && b.status !== "Ditolak Siswa" && b.status !== "Selesai").length;
      upcomingCountEl.textContent = String(activeCount);
    }
    if (snbtScoreEl) {
      const score = user.isDemo ? (user.snbtScore || 685) : (user.snbtScore || 0);
      snbtScoreEl.textContent = String(score);
    }

    // Quick alert banners on Ringkasan
    const offersAlert = document.getElementById("student-offers-alert-banner");
    const offersAlertText = document.getElementById("student-offers-alert-text");
    if (offersAlert && offersAlertText) {
      if (offers.length > 0) {
        offersAlert.style.display = "flex";
        offersAlertText.innerHTML = `Ada <strong>${offers.length} tutor mengajukan diri</strong> untuk membimbing Anda! Tinjau profilnya lalu selesaikan pembayaran jika setuju.`;
      } else {
        offersAlert.style.display = "none";
      }
    }

    const payAlert = document.getElementById("student-payment-alert-banner");
    const payAlertText = document.getElementById("student-payment-alert-text");
    if (payAlert && payAlertText) {
      if (unpaidApproved.length > 0) {
        payAlert.style.display = "flex";
        payAlertText.innerHTML = `Ada <strong>${unpaidApproved.length} pengajuan sesi disetujui</strong> yang menunggu pembayaran sebelum Anda masuk ke daftar Penerimaan Siswa tutor.`;
      } else {
        payAlert.style.display = "none";
      }
    }

    const container = document.getElementById("student-bookings-list");
    if (!container) return;

    if (bookings.length === 0) {
      container.innerHTML = `
        <div style="background: var(--navy-50); padding: 2.5rem 1.5rem; border-radius: 16px; border: 1px dashed var(--border-color); text-align: center;">
          <i data-lucide="calendar-x" style="width: 44px; height: 44px; color: var(--text-muted); margin: 0 auto 0.875rem auto;"></i>
          <h4 style="font-weight: 800; color: var(--navy-900); margin-bottom: 0.4rem;">Belum Ada Sesi Belajar</h4>
          <p style="color: var(--text-muted); font-size: 0.875rem; max-width: 460px; margin: 0 auto 1.25rem auto;">
            Akun Anda masih baru. Cari tutor terbaik sesuai kebutuhanmu atau cek notifikasi apabila ada tutor yang mengajukan diri.
          </p>
          <a href="cari-tutor.html" class="btn btn-primary btn-sm">Cari Tutor EduKita</a>
        </div>
      `;
      return;
    }

    container.innerHTML = bookings.map(b => {
      let badgeHTML = `<span class="badge badge-gold"><i data-lucide="clock" style="width: 13px; height: 13px;"></i> ${b.status}</span>`;
      if (b.status === "Terkonfirmasi") {
        badgeHTML = `<span class="badge badge-green"><i data-lucide="check-circle-2" style="width: 13px; height: 13px;"></i> Kelas Aktif / Terkonfirmasi</span>`;
      } else if (b.status === "Menunggu Pembayaran") {
        badgeHTML = `<span class="badge badge-gold"><i data-lucide="credit-card" style="width: 13px; height: 13px;"></i> Disetujui - Menunggu Pembayaran</span>`;
      } else if (b.status === "Sudah Dibayar - Menunggu Penerimaan Tutor") {
        badgeHTML = `<span class="badge badge-primary"><i data-lucide="hourglass" style="width: 13px; height: 13px;"></i> Lunas - Menunggu Penerimaan Tutor</span>`;
      } else if (b.status === "Ditolak") {
        badgeHTML = `<span class="badge" style="background: #fee2e2; color: #b91c1c;">Ditolak Tutor</span>`;
      }

      const dateParts = (b.date || "2026-11-15").split("-");
      const day = dateParts[2] || "15";
      const monthNames = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGT", "SEP", "OKT", "NOV", "DES"];
      const month = dateParts[1] ? (monthNames[parseInt(dateParts[1], 10) - 1] || "NOV") : "NOV";

      const actionBtn = (b.status === "Menunggu Pembayaran" && b.paymentStatus !== "Lunas")
        ? `<button type="button" class="btn btn-primary btn-sm" onclick="StudentDashboard.openPaymentModal('${b.id}')">Bayar Sekarang</button>`
        : `<a href="detail-tutor.html?id=${b.tutorId}" class="btn btn-secondary btn-sm">Profil Tutor</a>`;

      return `
        <div class="session-card">
          <div class="session-main-meta">
            <div class="session-date-badge">
              <div class="session-date-day">${day}</div>
              <div class="session-date-month">${month}</div>
            </div>
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                <h4 class="session-subject-title">${b.tutorSubject} (1-on-1)</h4>
                ${badgeHTML}
              </div>
              <p class="session-partner-name">Tutor: <strong>${b.tutorName}</strong> • ${b.time}</p>
              <p style="font-size: 0.8125rem; color: var(--text-muted); margin-top: 0.25rem;">
                Metode: ${b.mode} | ${b.locationNote}
              </p>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
            <div style="text-align: right; margin-right: 0.25rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Biaya Sesi</span>
              <span style="font-weight: 800; color: var(--navy-900); font-size: 0.9375rem;">${b.totalFee}</span>
            </div>
            ${actionBtn}
          </div>
        </div>
      `;
    }).join("");
  },

  renderTutorOffers(user) {
    const offers = EduStorage.getTutorOffers().filter(o => this.matchesStudent(o, user));
    const pendingCount = offers.filter(o => o.status === "Menunggu Respon Siswa").length;

    const badge = document.getElementById("badge-student-offers");
    if (badge) {
      badge.textContent = pendingCount;
      badge.style.display = pendingCount > 0 ? "inline-flex" : "none";
    }

    const container = document.getElementById("student-tutor-offers-list");
    if (!container) return;

    if (offers.length === 0) {
      container.innerHTML = `
        <div style="background: var(--navy-50); padding: 2.5rem 1.5rem; border-radius: 16px; border: 1px dashed var(--border-color); text-align: center;">
          <i data-lucide="user-plus" style="width: 44px; height: 44px; color: var(--text-muted); margin: 0 auto 0.875rem auto;"></i>
          <h4 style="font-weight: 800; color: var(--navy-900); margin-bottom: 0.4rem;">Belum Ada Tutor yang Mengajukan Diri</h4>
          <p style="color: var(--text-muted); font-size: 0.875rem; max-width: 480px; margin: 0 auto;">
            Lengkapi kebutuhan belajar Anda di atas agar tutor EduKita yang sesuai dapat melihat profil belajar Anda dan mengajukan diri.
          </p>
        </div>
      `;
      return;
    }

    const bookings = EduStorage.getBookings();

    container.innerHTML = offers.map(offer => {
      const linkedBooking = offer.bookingId ? bookings.find(b => b.id === offer.bookingId) : null;
      const isPaid = linkedBooking?.paymentStatus === "Lunas";
      const isAcceptedTutor = linkedBooking?.status === "Terkonfirmasi" || offer.status === "Diterima Tutor";
      const isDeclined = offer.status === "Ditolak Siswa";
      const isWaitingStudent = offer.status === "Menunggu Respon Siswa";
      const isWaitingPay = !isWaitingStudent && !isDeclined && !isPaid;

      const s1 = "done";
      const s2 = isWaitingStudent ? "active" : isDeclined ? "" : "done";
      const s3 = isWaitingPay ? "active" : isPaid ? "done" : "";
      const s4 = isAcceptedTutor ? "done" : isPaid ? "active" : "";

      let actionsHTML = "";
      if (isWaitingStudent) {
        actionsHTML = `
          <button type="button" class="btn btn-secondary btn-sm" onclick="StudentDashboard.declineTutorOffer('${offer.id}')">Tolak</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="StudentDashboard.acceptTutorOffer('${offer.id}')">Terima &amp; Lanjut Pembayaran</button>
        `;
      } else if (isWaitingPay && linkedBooking) {
        actionsHTML = `
          <button type="button" class="btn btn-primary btn-sm" onclick="StudentDashboard.openPaymentModal('${linkedBooking.id}')">Selesaikan Pembayaran (${offer.priceFormatted})</button>
        `;
      } else if (isAcceptedTutor) {
        actionsHTML = `<span class="badge badge-green">Sudah Diterima ke Kelas Aktif ✓</span>`;
      } else if (isPaid) {
        actionsHTML = `<span class="badge badge-primary">Pembayaran Lunas • Menunggu Penerimaan Tutor</span>`;
      } else if (isDeclined) {
        actionsHTML = `<span class="badge" style="background: #fee2e2; color: #b91c1c;">Ditolak</span>`;
      }

      return `
        <div class="student-section-card" style="padding: 1.35rem; margin-bottom: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <img src="${getTutorAvatarSrc(offer.tutorAvatar, offer.tutorName)}" alt="${offer.tutorName}" style="width: 56px; height: 56px; border-radius: 14px; object-fit: cover; border: 2px solid var(--primary-100);" />
              <div>
                <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--navy-900);">${offer.tutorName}</h4>
                <div style="font-size: 0.8125rem; color: var(--primary-600); font-weight: 700;">${offer.subject} • ${offer.priceFormatted}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${offer.tutorUniversity || "Mitra Tutor EduKita"} • ${offer.schedule} (${offer.mode || "Fleksibel"})</div>
              </div>
            </div>
            <span class="badge ${isAcceptedTutor ? "badge-green" : isPaid ? "badge-primary" : isDeclined ? "badge-indigo" : "badge-gold"}">${offer.status}</span>
          </div>

          <p style="font-size: 0.875rem; color: var(--navy-700); background: var(--navy-50); padding: 0.75rem 1rem; border-radius: 10px; margin: 0.875rem 0; border-left: 3px solid var(--primary-500);">
            "${offer.message}"
          </p>

          <div class="process-stepper" aria-label="Tahap Pengajuan Diri Tutor">
            <div class="step-node ${s1}"><span class="step-circle">1</span><span>Tutor Ajukan Diri</span></div>
            <div class="step-node ${s2}"><span class="step-circle">2</span><span>Persetujuan Siswa</span></div>
            <div class="step-node ${s3}"><span class="step-circle">3</span><span>Pembayaran Lunas</span></div>
            <div class="step-node ${s4}"><span class="step-circle">4</span><span>Penerimaan Tutor</span></div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.5rem; flex-wrap: wrap;">
            <a href="detail-tutor.html?id=${offer.tutorId}" class="btn btn-secondary btn-sm">Lihat Profil Tutor</a>
            ${actionsHTML}
          </div>
        </div>
      `;
    }).join("");
  },

  acceptTutorOffer(offerId) {
    const user = this.getCurrentStudent();
    const offer = EduStorage.getTutorOffers().find(o => o.id === offerId);
    if (!offer || !user) return;

    const nowId = Date.now();
    const newBooking = {
      id: "book-" + nowId,
      origin: "tutor_offer",
      offerId: offer.id,
      invoiceNumber: "INV-EDU-" + String(nowId).slice(-6),
      tutorId: offer.tutorId,
      tutorName: offer.tutorName,
      tutorEmail: offer.tutorEmail || "",
      tutorSubject: offer.subject,
      tutorAvatar: offer.tutorAvatar || "",
      studentName: user.name,
      studentEmail: user.email,
      date: new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0],
      time: offer.schedule || "Sesuai Kesepakatan",
      mode: offer.mode || "Online (Google Meet)",
      locationNote: "Tersinkronisasi dari Pengajuan Diri Tutor",
      notes: offer.message || "Pengajuan diri tutor disetujui siswa.",
      status: "Menunggu Pembayaran",
      paymentStatus: "Belum Bayar",
      tutorAcceptedIntoClass: false,
      feeNumeric: offer.priceNumeric || 150000,
      totalFee: offer.priceFormatted || "Rp 150.000",
      createdAt: new Date().toISOString()
    };

    EduStorage.addBooking(newBooking);
    EduStorage.updateTutorOffer(offerId, {
      status: "Disetujui Siswa - Menunggu Pembayaran",
      bookingId: newBooking.id
    });

    EduStorage.addNotification({
      targetEmail: offer.tutorEmail || offer.tutorId,
      targetRole: "tutor",
      type: "offer_accepted_waiting_payment",
      title: "Siswa Menyetujui Pengajuan Diri Anda",
      message: `${user.name} menyetujui pengajuan Anda dan sedang diarahkan ke proses pembayaran.`
    });

    this.renderAll();
    showToast("Pengajuan tutor diterima! Silakan selesaikan pembayaran sekarang.", "success");
    this.openPaymentModal(newBooking.id);
  },

  declineTutorOffer(offerId) {
    EduStorage.updateTutorOffer(offerId, { status: "Ditolak Siswa" });
    this.renderAll();
    showToast("Pengajuan diri tutor telah ditolak.", "info");
  },

  renderInvoices(user) {
    const bookings = EduStorage.getBookings().filter(b => this.matchesStudent(b, user));
    const unpaidCount = bookings.filter(b => b.paymentStatus !== "Lunas" && b.status !== "Ditolak").length;
    const paidCount = bookings.filter(b => b.paymentStatus === "Lunas").length;
    const needsPayNow = bookings.filter(b => b.status === "Menunggu Pembayaran" && b.paymentStatus !== "Lunas").length;

    const badge = document.getElementById("badge-student-invoices");
    if (badge) {
      badge.textContent = needsPayNow > 0 ? needsPayNow : unpaidCount;
      badge.style.display = (needsPayNow > 0 || unpaidCount > 0) ? "inline-flex" : "none";
    }

    const unpaidStat = document.getElementById("invoice-stat-unpaid");
    const paidStat = document.getElementById("invoice-stat-paid");
    const totalStat = document.getElementById("invoice-stat-total");
    if (unpaidStat) unpaidStat.textContent = String(unpaidCount);
    if (paidStat) paidStat.textContent = String(paidCount);
    if (totalStat) totalStat.textContent = String(bookings.length);

    const container = document.getElementById("student-invoices-list");
    if (!container) return;

    if (bookings.length === 0) {
      container.innerHTML = `
        <div style="background: var(--navy-50); padding: 2.5rem 1.5rem; border-radius: 16px; border: 1px dashed var(--border-color); text-align: center;">
          <i data-lucide="receipt" style="width: 44px; height: 44px; color: var(--text-muted); margin: 0 auto 0.875rem auto;"></i>
          <h4 style="font-weight: 800; color: var(--navy-900); margin-bottom: 0.4rem;">Belum Ada Riwayat Tagihan</h4>
          <p style="color: var(--text-muted); font-size: 0.875rem; max-width: 460px; margin: 0 auto 1.25rem auto;">
            Setelah Anda mengajukan sesi belajar atau menyetujui tutor yang mengajukan diri, rincian tagihan dan tombol lanjut pembayaran akan muncul di sini.
          </p>
          <a href="cari-tutor.html" class="btn btn-primary btn-sm">Ajukan Sesi Belajar</a>
        </div>
      `;
      return;
    }

    container.innerHTML = bookings.map(b => {
      const isPaid = b.paymentStatus === "Lunas";
      const isRejected = b.status === "Ditolak";
      const canPay = b.status === "Menunggu Pembayaran" && !isPaid;
      const isWaitingTutorApproval = b.status === "Menunggu Persetujuan Tutor" || b.status === "Menunggu Konfirmasi";

      let infoNote = "";
      if (isWaitingTutorApproval) {
        infoNote = `<div style="margin-top: 0.5rem; font-size: 0.8125rem; color: #92400e; background: #fffbeb; padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid #fde68a;">Pengajuan sesi telah dikirim ke <strong>${b.tutorName}</strong>. Tombol lanjut ke proses pembayaran akan aktif segera setelah tutor menyetujui pengajuan Anda.</div>`;
      } else if (canPay) {
        infoNote = `<div style="margin-top: 0.5rem; font-size: 0.8125rem; color: #0369a1; background: #e0f2fe; padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid #bae6fd;"><strong>Informasi Pembayaran:</strong> Sesi telah disetujui! Silakan lanjut ke proses pembayaran agar Anda masuk ke daftar <em>Penerimaan Siswa</em> tutor.</div>`;
      } else if (isPaid && b.status !== "Terkonfirmasi") {
        infoNote = `<div style="margin-top: 0.5rem; font-size: 0.8125rem; color: #065f46; background: #d1fae5; padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid #a7f3d0;">Pembayaran <strong>Lunas</strong> (${b.paymentMethod || "EduKita Pay"}). Data Anda kini telah masuk ke menu Penerimaan Siswa pada akun tutor.</div>`;
      }

      return `
        <div class="session-card" style="flex-direction: column; align-items: stretch; gap: 0.75rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                <span style="font-size: 0.75rem; font-weight: 800; color: var(--primary-700); background: var(--primary-50); padding: 0.15rem 0.5rem; border-radius: 6px;">${b.invoiceNumber || "INV-EDU"}</span>
                <span class="badge ${isPaid ? "badge-green" : isRejected ? "badge-indigo" : "badge-gold"}">${isPaid ? "Lunas ✓" : b.status}</span>
              </div>
              <h4 style="font-size: 1rem; font-weight: 800; color: var(--navy-900);">${b.tutorSubject} bersama ${b.tutorName}</h4>
              <p style="font-size: 0.8125rem; color: var(--text-muted);">Jadwal: ${b.date} • ${b.time} (${b.mode})</p>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 0.75rem; color: var(--text-muted);">Total Tagihan</div>
              <div style="font-size: 1.15rem; font-weight: 800; color: var(--navy-900);">${b.totalFee}</div>
            </div>
          </div>

          ${infoNote}

          <div style="display: flex; justify-content: flex-end; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            ${canPay ? `
              <button type="button" class="btn btn-primary btn-sm" onclick="StudentDashboard.openPaymentModal('${b.id}')">
                <i data-lucide="credit-card" style="width: 15px; height: 15px;"></i> Lanjut ke Pembayaran
              </button>
            ` : isPaid ? `
              <span style="font-size: 0.8125rem; font-weight: 700; color: #059669; display: inline-flex; align-items: center; gap: 0.35rem;">
                <i data-lucide="check-circle-2" style="width: 16px; height: 16px;"></i> Dibayar via ${b.paymentMethod || "Transfer Bank"}
              </span>
              ${b.paymentProof ? `
                <button type="button" class="btn btn-secondary btn-sm" onclick="StudentDashboard.openPaymentProofModal('${b.id}')">
                  Lihat Bukti Transfer
                </button>
              ` : ""}
            ` : ""}
          </div>
        </div>
      `;
    }).join("");
  },

  bindPaymentModal() {
    const modal = document.getElementById("student-payment-modal");
    if (!modal) return;
    const close = () => {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    };
    document.getElementById("btn-close-payment-modal")?.addEventListener("click", close);
    document.getElementById("btn-cancel-payment-modal")?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });

    const toggleMethodDetails = () => {
      const selected = document.querySelector("input[name='student_payment_method']:checked")?.value || "";
      const bcaBox = document.getElementById("pay-detail-bca");
      const qrisBox = document.getElementById("pay-detail-qris");
      const isQris = selected.toLowerCase().includes("qris");
      if (bcaBox) bcaBox.style.display = isQris ? "none" : "block";
      if (qrisBox) qrisBox.style.display = isQris ? "block" : "none";
    };

    document.querySelectorAll("input[name='student_payment_method']").forEach(r => {
      r.addEventListener("change", toggleMethodDetails);
    });

    document.getElementById("btn-copy-bca-rek")?.addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("090000").catch(() => {});
      }
      showToast("Nomor rekening BCA 090000 berhasil disalin!", "success");
    });

    const qrisBtn = document.getElementById("btn-toggle-qris-img");
    const qrisFrame = document.getElementById("qris-image-box");
    if (qrisBtn && qrisFrame) {
      qrisBtn.addEventListener("click", () => {
        const isOpen = qrisFrame.classList.toggle("open");
        qrisBtn.setAttribute("aria-expanded", String(isOpen));
        qrisBtn.innerHTML = isOpen
          ? `<i data-lucide="eye-off" style="width: 16px; height: 16px;"></i> Sembunyikan Gambar QRIS`
          : `<i data-lucide="qr-code" style="width: 16px; height: 16px;"></i> Lihat Gambar QRIS`;
        if (window.lucide) window.lucide.createIcons();
      });
    }

    const proofInput = document.getElementById("pay-proof-input");
    const proofPrev = document.getElementById("pay-proof-preview");
    const proofNameEl = document.getElementById("pay-proof-filename");
    const removeProofBtn = document.getElementById("btn-remove-pay-proof");

    if (proofInput) {
      proofInput.addEventListener("change", async () => {
        const file = proofInput.files && proofInput.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
          showToast("Format screenshot bukti transfer harus JPG, JPEG, atau PNG.", "error");
          proofInput.value = "";
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          showToast("Ukuran gambar bukti transfer maksimal 5 MB.", "error");
          proofInput.value = "";
          return;
        }
        try {
          const compressed = await compressImageToDataURL(file, 640, 0.78);
          this.pendingPaymentProof = compressed;
          this.pendingPaymentProofName = file.name;
          if (proofPrev) {
            proofPrev.src = compressed;
            proofPrev.classList.add("visible");
          }
          if (proofNameEl) proofNameEl.textContent = `File siap dikirim: ${file.name}`;
          if (removeProofBtn) removeProofBtn.style.display = "inline-flex";
          showToast("Screenshot bukti transfer berhasil dimuat.", "info");
        } catch (err) {
          showToast("Gagal memproses gambar bukti transfer.", "error");
        }
      });
    }

    if (removeProofBtn) {
      removeProofBtn.addEventListener("click", () => {
        this.resetPaymentProofUI();
      });
    }

    document.getElementById("btn-confirm-payment-submit")?.addEventListener("click", () => {
      this.confirmPayment();
    });
  },

  resetPaymentProofUI() {
    this.pendingPaymentProof = "";
    this.pendingPaymentProofName = "";
    const proofInput = document.getElementById("pay-proof-input");
    const proofPrev = document.getElementById("pay-proof-preview");
    const proofNameEl = document.getElementById("pay-proof-filename");
    const removeProofBtn = document.getElementById("btn-remove-pay-proof");
    if (proofInput) proofInput.value = "";
    if (proofPrev) {
      proofPrev.src = "";
      proofPrev.classList.remove("visible");
    }
    if (proofNameEl) proofNameEl.textContent = "";
    if (removeProofBtn) removeProofBtn.style.display = "none";
  },

  openPaymentModal(bookingId) {
    const modal = document.getElementById("student-payment-modal");
    const booking = EduStorage.getBookings().find(b => b.id === bookingId);
    if (!modal || !booking) return;

    this.activePaymentBookingId = bookingId;
    const invEl = document.getElementById("pay-modal-invoice");
    const tutorEl = document.getElementById("pay-modal-tutor");
    const subjEl = document.getElementById("pay-modal-subject");
    const amountEl = document.getElementById("pay-modal-amount");

    if (invEl) invEl.textContent = booking.invoiceNumber || booking.id;
    if (tutorEl) tutorEl.textContent = booking.tutorName;
    if (subjEl) subjEl.textContent = `${booking.tutorSubject} (${booking.date})`;
    if (amountEl) amountEl.textContent = booking.totalFee;

    // Reset payment selection & proof
    const firstRadio = document.querySelector("input[name='student_payment_method']");
    if (firstRadio) firstRadio.checked = true;
    const bcaBox = document.getElementById("pay-detail-bca");
    const qrisBox = document.getElementById("pay-detail-qris");
    const qrisFrame = document.getElementById("qris-image-box");
    const qrisBtn = document.getElementById("btn-toggle-qris-img");
    if (bcaBox) bcaBox.style.display = "block";
    if (qrisBox) qrisBox.style.display = "none";
    if (qrisFrame) qrisFrame.classList.remove("open");
    if (qrisBtn) {
      qrisBtn.setAttribute("aria-expanded", "false");
      qrisBtn.innerHTML = `<i data-lucide="qr-code" style="width: 16px; height: 16px;"></i> Lihat Gambar QRIS`;
    }
    this.resetPaymentProofUI();

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    if (window.lucide) window.lucide.createIcons();
  },

  confirmPayment() {
    if (!this.activePaymentBookingId) return;
    if (!this.pendingPaymentProof) {
      showToast("Harap kirim screenshot bukti transfer terlebih dahulu sebelum konfirmasi pembayaran.", "error");
      return;
    }

    const methodEl = document.querySelector("input[name='student_payment_method']:checked");
    const paymentMethod = methodEl ? methodEl.value : "BCA - No. Rek 090000";

    const updated = EduStorage.updateBooking(this.activePaymentBookingId, {
      paymentStatus: "Lunas",
      paymentMethod: paymentMethod,
      paymentProof: this.pendingPaymentProof,
      paymentProofName: this.pendingPaymentProofName || "bukti_transfer.jpg",
      paidAt: new Date().toISOString(),
      status: "Sudah Dibayar - Menunggu Penerimaan Tutor"
    });

    if (updated) {
      if (updated.offerId) {
        EduStorage.updateTutorOffer(updated.offerId, { status: "Sudah Dibayar" });
      }
      EduStorage.addNotification({
        targetEmail: updated.tutorEmail || updated.tutorId,
        targetRole: "tutor",
        type: "student_paid",
        title: "Siswa Telah Melakukan Pembayaran (Lunas)",
        message: `${updated.studentName} telah melunasi ${updated.totalFee} via ${paymentMethod} beserta bukti transfer. Silakan terima siswa di menu Penerimaan Siswa.`
      });
    }

    document.getElementById("student-payment-modal")?.classList.remove("open");
    document.body.style.overflow = "";
    this.resetPaymentProofUI();
    this.renderAll();
    showToast("Bukti transfer diterima & pembayaran Lunas! Data Anda masuk ke Penerimaan Siswa tutor.", "success");
  },

  openPaymentProofModal(bookingId) {
    const booking = EduStorage.getBookings().find(b => b.id === bookingId);
    const modal = document.getElementById("student-module-modal");
    const titleEl = document.getElementById("student-module-modal-title");
    const body = document.getElementById("student-module-modal-body");
    if (!booking || !modal || !body) return;

    if (titleEl) titleEl.textContent = `Bukti Transfer (${booking.invoiceNumber || booking.id})`;
    body.innerHTML = `
      <div style="margin-bottom: 1rem; font-size: 0.875rem;">
        <div><strong>Metode Pembayaran:</strong> ${booking.paymentMethod || "-"}</div>
        <div><strong>Nominal:</strong> ${booking.totalFee}</div>
        <div><strong>Nama File:</strong> ${booking.paymentProofName || "bukti_transfer.jpg"}</div>
      </div>
      <img src="${booking.paymentProof}" alt="Screenshot Bukti Transfer" style="width: 100%; max-height: 420px; object-fit: contain; border-radius: 12px; border: 1px solid var(--border-color); background: #f8fafc;" />
    `;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  },

  renderModules(user) {
    const filterEl = document.getElementById("student-modul-filter-subject");
    if (filterEl && !filterEl.dataset.bound) {
      filterEl.dataset.bound = "1";
      filterEl.addEventListener("change", () => this.renderModules(this.getCurrentStudent()));
    }

    const selectedSubject = filterEl ? filterEl.value : "Semua";
    let modules = EduStorage.getAllPublishedModules(user);
    if (selectedSubject && selectedSubject !== "Semua") {
      modules = modules.filter(m => (m.subject || "").toLowerCase().includes(selectedSubject.toLowerCase()));
    }

    const container = document.getElementById("student-modules-list");
    if (!container) return;

    if (modules.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; background: var(--navy-50); padding: 2.5rem; border-radius: 16px; border: 1px dashed var(--border-color); text-align: center;">
          <p style="color: var(--text-muted); font-size: 0.875rem;">Tidak ada modul pembelajaran untuk kategori mata pelajaran ini.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = modules.map(m => `
      <article class="student-module-card">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
            <span class="badge badge-primary">${m.subject || "Umum"}</span>
            <span style="font-size: 0.72rem; color: var(--text-muted);">${m.educationLevel || "Semua Jenjang"}</span>
          </div>
          <h4 style="font-size: 1rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.35rem;">${m.name}</h4>
          <p style="font-size: 0.8125rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 0.75rem;">${m.description || m.topic || ""}</p>
          <div style="font-size: 0.75rem; color: var(--navy-700); background: var(--navy-50); padding: 0.5rem 0.75rem; border-radius: 8px;">
            <strong>Berkas:</strong> ${m.fileName || "Modul_EduKita.pdf"} (${m.fileSize || "1.5 MB"})
          </div>
        </div>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          <button type="button" class="btn btn-secondary btn-sm" style="flex: 1;" onclick="StudentDashboard.openModuleModal('${m.id}')">Lihat Materi</button>
          <button type="button" class="btn btn-primary btn-sm" style="flex: 1;" onclick="StudentDashboard.downloadModule('${m.id}')">Unduh Modul</button>
        </div>
      </article>
    `).join("");
  },

  bindModuleModal() {
    const modal = document.getElementById("student-module-modal");
    if (!modal) return;
    const close = () => {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    };
    document.getElementById("btn-close-student-module-modal")?.addEventListener("click", close);
    document.getElementById("btn-footer-close-student-module-modal")?.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
  },

  openModuleModal(moduleId) {
    const mod = EduStorage.getAllPublishedModules(this.getCurrentStudent()).find(m => m.id === moduleId);
    const modal = document.getElementById("student-module-modal");
    const titleEl = document.getElementById("student-module-modal-title");
    const body = document.getElementById("student-module-modal-body");
    if (!mod || !modal || !body) return;

    if (titleEl) titleEl.textContent = "Ringkasan Modul Pembelajaran";

    body.innerHTML = `
      <div style="margin-bottom: 1rem;">
        <span class="badge badge-primary">${mod.subject} • ${mod.educationLevel || "Umum"}</span>
        <h3 style="font-size: 1.25rem; font-weight: 800; color: var(--navy-900); margin-top: 0.5rem;">${mod.name}</h3>
      </div>
      <div style="display: flex; flex-direction: column; gap: 0.875rem; font-size: 0.875rem;">
        <div>
          <strong>Topik Utama:</strong>
          <p style="background: var(--navy-50); padding: 0.65rem 0.85rem; border-radius: 8px; margin-top: 0.25rem;">${mod.topic || "-"}</p>
        </div>
        <div>
          <strong>Tujuan Pembelajaran:</strong>
          <p style="background: var(--navy-50); padding: 0.65rem 0.85rem; border-radius: 8px; margin-top: 0.25rem;">${mod.learningObjectives || "-"}</p>
        </div>
        <div>
          <strong>Rincian Materi &amp; Silabus:</strong>
          <pre style="background: var(--navy-50); padding: 0.75rem 0.85rem; border-radius: 8px; margin-top: 0.25rem; white-space: pre-wrap; font-family: inherit;">${mod.materials || mod.description || "-"}</pre>
        </div>
      </div>
    `;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  },

  downloadModule(moduleId) {
    const mod = EduStorage.getAllPublishedModules(this.getCurrentStudent()).find(m => m.id === moduleId);
    if (!mod) return;
    const content = `EDUKITA - MODUL PEMBELAJARAN\nJudul: ${mod.name}\nMata Pelajaran: ${mod.subject}\nJenjang: ${mod.educationLevel || "-"}\nTopik: ${mod.topic || "-"}\n\nTujuan:\n${mod.learningObjectives || "-"}\n\nMateri:\n${mod.materials || mod.description || "-"}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (mod.fileName || "Modul_EduKita").replace(/\s+/g, "_") + ".txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Mengunduh ringkasan modul: ${mod.name}`, "success");
  },

  bindStudentRequestForm() {
    const form = document.getElementById("student-learning-request-form");
    if (!form || form.dataset.bound) return;
    form.dataset.bound = "1";

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = this.getCurrentStudent();
      if (!user) return;
      const subject = document.getElementById("req-learn-subject")?.value || "Matematika";
      const level = document.getElementById("req-learn-level")?.value || "SMA Kelas 12";
      const schedule = document.getElementById("req-learn-schedule")?.value.trim() || "Fleksibel";
      const notes = document.getElementById("req-learn-notes")?.value.trim() || "";

      EduStorage.saveStudentRequest({
        studentEmail: user.email,
        studentName: user.name,
        subject,
        level,
        schedule,
        notes,
        budget: "Rp 150.000 / sesi",
        priceNumeric: 150000
      });
      showToast("Kebutuhan belajar Anda dipublikasikan ke daftar Peluang Mengajar tutor!", "success");
    });
  },

  bindProfileForm() {
    const form = document.getElementById("student-profile-form");
    if (!form || form.dataset.bound) return;
    form.dataset.bound = "1";

    const bindImageInput = (inputId, previewId, targetField) => {
      const inp = document.getElementById(inputId);
      const prev = document.getElementById(previewId);
      if (!inp) return;
      inp.addEventListener("change", async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
          showToast("Format foto harus JPG, JPEG, atau PNG.", "error");
          inp.value = "";
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          showToast("Ukuran file maksimal 5 MB.", "error");
          inp.value = "";
          return;
        }
        try {
          const compressed = await compressImageToDataURL(file, 640, 0.78);
          this[targetField] = compressed;
          if (prev) {
            prev.src = compressed;
            prev.classList.add("visible");
          }
          showToast("Foto siap disimpan. Klik 'Simpan & Lengkapi Akun'.", "info");
        } catch (err) {
          showToast("Gagal memproses gambar.", "error");
        }
      });
    };

    bindImageInput("student-id-photo-input", "student-id-photo-preview", "pendingIdPhotoData");
    bindImageInput("student-id-photo-camera", "student-id-photo-preview", "pendingIdPhotoData");
    bindImageInput("student-selfie-photo-input", "student-selfie-photo-preview", "pendingSelfiePhotoData");
    bindImageInput("student-selfie-photo-camera", "student-selfie-photo-preview", "pendingSelfiePhotoData");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = this.getCurrentStudent();
      if (!user) return;

      const name = document.getElementById("student-prof-name")?.value.trim();
      const phone = document.getElementById("student-prof-phone")?.value.trim();
      const level = document.getElementById("student-prof-level")?.value;
      const school = document.getElementById("student-prof-school")?.value.trim();
      const city = document.getElementById("student-prof-city")?.value.trim();
      const idType = document.getElementById("student-id-type")?.value;

      const idPhoto = this.pendingIdPhotoData || user.identityPhoto || "";
      const selfiePhoto = this.pendingSelfiePhotoData || user.selfiePhoto || "";

      if (!name || !phone || !idType) {
        showToast("Mohon isi nama, nomor WhatsApp, dan jenis kartu identitas.", "error");
        return;
      }
      if (!idPhoto) {
        showToast("Wajib mengunggah foto kartu identitas (KTP / KTM / Kartu Pelajar).", "error");
        return;
      }
      if (!selfiePhoto) {
        showToast("Wajib mengunggah foto diri sendiri untuk verifikasi akun.", "error");
        return;
      }

      const updatedUser = {
        ...user,
        name,
        phone,
        educationLevel: level,
        school,
        city,
        identityType: idType,
        identityPhoto: idPhoto,
        selfiePhoto: selfiePhoto,
        avatar: selfiePhoto,
        profileCompleted: true
      };

      EduStorage.saveUser(updatedUser);
      EduStorage.setAuth(updatedUser);
      this.renderAll();
      showToast("Akun & verifikasi identitas berhasil disimpan!", "success");
    });
  },

  populateProfileForm(user) {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = val || "";
    };
    setVal("student-prof-name", user.name);
    setVal("student-prof-email", user.email);
    setVal("student-prof-phone", user.phone);
    setVal("student-prof-level", user.educationLevel);
    setVal("student-prof-school", user.school);
    setVal("student-prof-city", user.city);
    setVal("student-id-type", user.identityType);

    const idPrev = document.getElementById("student-id-photo-preview");
    const selfiePrev = document.getElementById("student-selfie-photo-preview");
    const idPhoto = this.pendingIdPhotoData || user.identityPhoto;
    const selfiePhoto = this.pendingSelfiePhotoData || user.selfiePhoto;

    if (idPrev && idPhoto) {
      idPrev.src = idPhoto;
      idPrev.classList.add("visible");
    }
    if (selfiePrev && selfiePhoto) {
      selfiePrev.src = selfiePhoto;
      selfiePrev.classList.add("visible");
    }
  }
};

function initStudentDashboard() {
  StudentDashboard.init();
}

// 12. TUTOR DASHBOARD
function initTutorDashboard() {
  const container = document.getElementById("tutor-requests-list");
  if (!container) return;

  const authUser = EduStorage.getAuth();
  const userNameEl = document.getElementById("tutor-user-name");
  if (userNameEl && authUser) {
    userNameEl.textContent = authUser.name;
  }

  const bookings = EduStorage.getBookings();
  const pendingRequests = bookings.filter(b => b.status === "Menunggu Konfirmasi");
  const confirmedSessions = bookings.filter(b => b.status === "Terkonfirmasi");

  const pendingCountEl = document.getElementById("metric-tutor-pending-count");
  const activeStudentsEl = document.getElementById("metric-tutor-active-students");
  if (pendingCountEl) pendingCountEl.textContent = pendingRequests.length;
  if (activeStudentsEl) activeStudentsEl.textContent = confirmedSessions.length + 3; // + mock historical students

  if (pendingRequests.length === 0) {
    container.innerHTML = `
      <div style="background: #ffffff; padding: 2.5rem; border-radius: 16px; border: 1px dashed var(--border-color); text-align: center;">
        <i data-lucide="check-check" style="width: 42px; height: 42px; color: var(--accent-green); margin: 0 auto 0.75rem auto;"></i>
        <h4 style="font-weight: 700; margin-bottom: 0.35rem;">Semua Permintaan Telah Ditangani</h4>
        <p style="color: var(--text-muted); font-size: 0.875rem;">Tidak ada permintaan sesi baru yang menunggu konfirmasi saat ini.</p>
      </div>
    `;
  } else {
    container.innerHTML = pendingRequests.map(req => `
      <div class="session-card" id="request-card-${req.id}">
        <div class="session-main-meta">
          <div class="user-avatar-mini" style="width: 48px; height: 48px; font-size: 1.1rem;">
            ${req.studentName ? req.studentName.charAt(0) : "S"}
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
              <h4 class="session-subject-title">${req.studentName}</h4>
              <span class="badge badge-gold">Permintaan Baru</span>
            </div>
            <p class="session-partner-name">
              Mata Pelajaran: <strong>${req.tutorSubject}</strong> • Jadwal: ${req.date} (${req.time})
            </p>
            <p style="font-size: 0.8125rem; color: var(--navy-600); margin-top: 0.25rem;">
              <em>Catatan Siswa: "${req.notes}"</em>
            </p>
          </div>
        </div>

        <div style="display: flex; gap: 0.5rem;">
          <button type="button" class="btn btn-outline-primary btn-sm btn-action-decline" data-id="${req.id}">
            Tolak
          </button>
          <button type="button" class="btn btn-primary btn-sm btn-action-accept" data-id="${req.id}">
            Terima Sesi
          </button>
        </div>
      </div>
    `).join("");
  }

  // Schedule list on tutor dashboard
  const scheduleContainer = document.getElementById("tutor-confirmed-schedule-list");
  if (scheduleContainer) {
    if (confirmedSessions.length === 0) {
      scheduleContainer.innerHTML = `<p style="color: var(--text-muted); font-size: 0.875rem;">Belum ada jadwal mengajar yang terkonfirmasi minggu ini.</p>`;
    } else {
      scheduleContainer.innerHTML = confirmedSessions.map(cs => `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 1rem 0; border-bottom: 1px solid var(--border-color);">
          <div>
            <span style="font-weight: 700; color: var(--navy-900); display: block;">${cs.tutorSubject} dengan ${cs.studentName}</span>
            <span style="font-size: 0.8125rem; color: var(--text-muted);">${cs.date} • ${cs.time} (${cs.mode})</span>
          </div>
          <span class="badge badge-green">Siap Mengajar</span>
        </div>
      `).join("");
    }
  }

  // Attach Accept / Decline events
  document.querySelectorAll(".btn-action-accept").forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-id");
      EduStorage.updateBookingStatus(id, "Terkonfirmasi");
      showToast("Sesi belajar berhasil diterima! Siswa akan menerima konfirmasi.", "success");
      initTutorDashboard();
    };
  });

  document.querySelectorAll(".btn-action-decline").forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute("data-id");
      EduStorage.updateBookingStatus(id, "Ditolak");
      showToast("Permintaan sesi belajar telah ditolak.", "info");
      initTutorDashboard();
    };
  });

  if (window.lucide) window.lucide.createIcons();
}

// 13. TUTOR PARTNER REGISTRATION FORM
function initTutorRegistrationForm() {
  const form = document.getElementById("tutor-registration-form");
  if (!form) return;

  const fileInput = document.getElementById("tutor-cv-file");
  const fileNameDisplay = document.getElementById("cv-file-name");

  if (fileInput && fileNameDisplay) {
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) {
        fileNameDisplay.textContent = `File terpilih: ${fileInput.files[0].name} (${(fileInput.files[0].size / 1024).toFixed(1)} KB)`;
        fileNameDisplay.style.color = "var(--primary-700)";
      }
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fullName = document.getElementById("tutor-reg-name").value.trim();
    const email = document.getElementById("tutor-reg-email").value.trim();
    const phone = document.getElementById("tutor-reg-phone").value.trim();
    const city = document.getElementById("tutor-reg-city")?.value.trim() || "Indonesia";
    const university = document.getElementById("tutor-reg-univ").value.trim();
    const major = document.getElementById("tutor-reg-major").value.trim();
    const degree = document.getElementById("tutor-reg-degree")?.value || "S1";
    const subject = document.getElementById("tutor-reg-subject").value;
    const rate = document.getElementById("tutor-reg-rate").value;
    const agree = document.getElementById("tutor-reg-agree").checked;

    if (!fullName || !email || !phone || !university || !major || !rate) {
      showToast("Mohon lengkapi seluruh kolom wajib pada formulir mitra tutor.", "error");
      return;
    }

    if (!agree) {
      showToast("Harap setujui Syarat & Ketentuan Kemitraan Tutor EduKita.", "error");
      return;
    }

    const tutorId = "tutor-" + Date.now();
    const rateNum = parseInt(rate, 10) || 120000;
    const rateFormatted = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(rateNum);

    // Save application
    const application = {
      tutorId, fullName, email, phone, city, university, major, degree, subject, rate: rateNum,
      submittedAt: new Date().toISOString()
    };
    const existing = JSON.parse(localStorage.getItem("edukita_tutor_applications") || "[]");
    existing.push(application);
    localStorage.setItem("edukita_tutor_applications", JSON.stringify(existing));

    // Register tutor into public catalog & users store (with empty clean-slate dashboard)
    const newTutorUser = {
      id: tutorId,
      tutorId: tutorId,
      name: fullName,
      email: email,
      phone: phone,
      city: city,
      university: university,
      major: major,
      degree: degree,
      subject: subject,
      rate: rateNum,
      role: "tutor",
      isDemo: false,
      isNewAccount: true,
      avatar: "",
      createdAt: new Date().toISOString()
    };
    EduStorage.saveUser(newTutorUser);
    EduStorage.setAuth(newTutorUser);

    EduStorage.saveRegisteredTutor({
      id: tutorId,
      name: fullName,
      email: email,
      title: `Tutor ${subject} • ${university}`,
      university: `${university} - ${major}`,
      avatar: "",
      rating: "Baru",
      reviewsCount: 0,
      sessionsCount: 0,
      pricePerHour: rateNum,
      priceFormatted: rateFormatted,
      location: `${city} & Online`,
      modes: ["Online", "Tatap Muka"],
      levels: ["SMP", "SMA", "UTBK/SNBT"],
      subjects: [subject],
      bio: `Mitra pengajar baru EduKita dari ${university} (${major}). Siap membimbing siswa secara konsep dan interaktif.`,
      education: [{ year: degree, title: `${major}, ${university}` }],
      teachingPhilosophy: "Mendampingi belajar secara personal sesuai kecepatan pemahaman setiap siswa.",
      schedules: ["Jadwal Fleksibel (Sesuai Kesepakatan)"],
      reviews: []
    });

    showToast("Pendaftaran tutor berhasil! Anda kini dapat mengakses Dashboard Pengajar.", "success");

    // Replace form with success state
    form.innerHTML = `
      <div style="text-align: center; padding: 3rem 1.5rem;">
        <div style="width: 72px; height: 72px; border-radius: 50%; background: var(--accent-green-light); color: var(--accent-green); display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem auto;">
          <i data-lucide="check" style="width: 36px; height: 36px;"></i>
        </div>
        <h2 style="font-size: 1.75rem; font-weight: 800; color: var(--navy-900); margin-bottom: 0.75rem;">Pendaftaran Berhasil Dikirim!</h2>
        <p style="color: var(--navy-600); max-width: 520px; margin: 0 auto 2rem auto; line-height: 1.7;">
          Terima kasih, <strong>${fullName}</strong>! Akun tutor Anda telah dibuat dalam kondisi bersih (belum ada data kelas). Silakan masuk ke Dashboard Tutor untuk melengkapi profil dan menjelajahi peluang mengajar.
        </p>
        <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
          <a href="../index.html" class="btn btn-secondary">Kembali ke Beranda</a>
          <a href="dashboard-tutor.html" class="btn btn-primary">Masuk ke Dashboard Tutor</a>
        </div>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
  });
}

// 14. FAQ ACCORDION LOGIC
function initFAQAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(item => {
    const questionBtn = item.querySelector(".faq-question-btn");
    if (questionBtn) {
      questionBtn.addEventListener("click", () => {
        const isActive = item.classList.contains("active");
        // Close other items
        faqItems.forEach(other => other.classList.remove("active"));
        if (!isActive) {
          item.classList.add("active");
        }
      });
    }
  });
}

// 15. MAIN INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons if loaded
  if (window.lucide) {
    window.lucide.createIcons();
  }

  initNavbar();
  initTutorCatalog();
  initTutorDetail();
  initBookingModal();
  attachBookingModalTriggers();
  initAuthForms();
  initStudentDashboard();
  initTutorDashboard();
  initTutorRegistrationForm();
  initFAQAccordion();
});
