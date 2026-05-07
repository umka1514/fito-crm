# FITO CRM — O'rnatish va Ishlatish Yo'riqnomasi

## 📁 Fayl Tuzilmasi
```
fito-crm/
├── index.html              ← Asosiy HTML
├── style.css               ← Dizayn
├── app.js                  ← Asosiy mantiq
├── config.js               ← Konfiguratsiya
├── google-apps-script.js   ← Google Sheets backend
└── README.md
```

---

## 🚀 1-QADAM: Google Sheets Tayyorlash

1. [sheets.google.com](https://sheets.google.com) ga kiring
2. Yangi Sheet yarating: **"FITO CRM"**
3. Sheet URL dagi ID ni ko'chiring:
   - URL: `https://docs.google.com/spreadsheets/d/**ID_BU_YERDA**/edit`
4. Bu ID ni `google-apps-script.js` faylida `SPREADSHEET_ID` ga joylashtiring

---

## ⚙️ 2-QADAM: Google Apps Script Sozlash

1. [script.google.com](https://script.google.com) ga kiring
2. **"New project"** tugmasini bosing
3. `google-apps-script.js` ichidagi kodni to'liq ko'chiring va joylashtiring
4. `SPREADSHEET_ID` ni o'zgartiring (1-qadamda olgan ID)
5. **"Run > setupSheets"** ni ishga tushiring (sheetlar avtomatik yaratiladi)
6. **"Deploy > New deployment"** bosing:
   - Type: **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Deploy URL ni ko'chiring (https://script.google.com/macros/s/.../exec)

---

## 🔧 3-QADAM: config.js Sozlash

`config.js` faylida `GAS_URL` ni o'zgartiring:

```javascript
GAS_URL: "https://script.google.com/macros/s/SIZNING_URL/exec",
```

---

## 🌐 4-QADAM: GitHub Pages ga Yuklash

```bash
git init
git add .
git commit -m "FITO CRM first version"
git remote add origin https://github.com/SIZNING_USERNAME/fito-crm.git
git push -u origin main
```

GitHub dagi repo Settings > Pages > Source: main branch > Save

---

## 👤 Demo Foydalanuvchilar

| Username   | Parol    | Rol        |
|-----------|----------|------------|
| admin      | admin123 | Admin      |
| rop1       | rop123   | ROP        |
| rop2       | rop456   | ROP        |
| operator1  | op123    | Operator   |
| operator2  | op456    | Operator   |
| operator3  | op789    | Operator   |
| dispatcher | dis123   | Tasdiqlovchi |

---

## 🗂️ Rollar va Huquqlar

| Funksiya                        | Admin | ROP | Operator | Dispatcher |
|--------------------------------|-------|-----|----------|-----------|
| Yangi buyurtma qo'shish        | ✅    | ❌  | ✅       | ❌        |
| O'z buyurtmalarini ko'rish     | ✅    | ✅  | ✅       | ✅        |
| Barcha buyurtmalarni ko'rish   | ✅    | ❌  | ❌       | ❌        |
| Jamoa buyurtmalarini ko'rish   | ✅    | ✅  | ❌       | ❌        |
| Status o'zgartirish            | ✅    | ❌  | ❌       | ✅        |
| Buyurtmalarni tahrirlash       | ✅    | ❌  | ❌       | ❌        |
| Xodimlarni boshqarish          | ✅    | ❌  | ❌       | ❌        |
| CSV eksport                    | ✅    | ❌  | ❌       | ❌        |
| Sozlamalar                     | ✅    | ❌  | ❌       | ❌        |

---

## 🔄 Auto-Refresh

Tizim har **30 soniyada** Google Sheets dan ma'lumotlarni yangilaydi.
Admin panelida intervalni o'zgartirish mumkin.

---

## 📞 Yordam

Savollar bo'lsa, README ni diqqat bilan o'qing yoki dasturchi bilan bog'laning.
