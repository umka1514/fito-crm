// =============================================
// FITO CRM — Konfiguratsiya
// =============================================

const CONFIG = {
  // Google Apps Script Web App URL ni shu yerga qo'ying
  GAS_URL: "https://script.google.com/macros/s/AKfycbx2k2OVrwFubR6AV6iDcUWToivnJikAfj0_jniJol-ib8xjnd1sB7rJcemOsPbYxHHy/exec",

  // Auto-refresh interval (millisecond) — 30 soniya
  REFRESH_INTERVAL: 30000,

  // Demo foydalanuvchilar (real tizimda Google Sheets dan olinadi)
  DEMO_USERS: [
    { username: "admin",      password: "admin123",  role: "admin",      name: "Sardor Toshmatov",   ropId: null,        dispatcherId: null },
    { username: "rop1",       password: "rop123",    role: "rop",        name: "Jasur Rahimov",      ropId: "ROP-1",     dispatcherId: "DISP-1" },
    { username: "rop2",       password: "rop456",    role: "rop",        name: "Kamola Yusupova",    ropId: "ROP-2",     dispatcherId: "DISP-1" },
    { username: "operator1",  password: "op123",     role: "operator",   name: "Malika Hasanova",    ropId: "ROP-1",     dispatcherId: null },
    { username: "operator2",  password: "op456",     role: "operator",   name: "Sherzod Qodirov",    ropId: "ROP-1",     dispatcherId: null },
    { username: "operator3",  password: "op789",     role: "operator",   name: "Zulfiya Nazarova",   ropId: "ROP-2",     dispatcherId: null },
    { username: "dispatcher", password: "dis123",    role: "dispatcher", name: "Nodira Ergasheva",   ropId: null,        dispatcherId: "DISP-1" },
  ],

  // Viloyatlar
  VILOYATLAR: [
    "Toshkent shahri","Toshkent viloyati","Samarqand","Buxoro","Namangan",
    "Farg'ona","Andijon","Xorazm","Qashqadaryo","Surxondaryo",
    "Sirdaryo","Jizzax","Navoiy","Qoraqalpog'iston"
  ],

  // Tovar turlari
  TOVARLAR: [
    "FITO Diabetic Standard (1 oy)",
    "FITO Diabetic Plus (1 oy)",
    "FITO Diabetic Premium (3 oy)",
    "FITO Diabetic Standard (6 oy)",
    "FITO Diabetic Premium (6 oy)",
  ]
};
