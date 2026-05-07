// =============================================
// FITO CRM — Google Apps Script (Backend)
// =============================================
// Bu faylni Google Apps Script ga ko'chiring:
// 1. script.google.com ga kiring
// 2. Yangi loyiha yarating
// 3. Bu kodni joylashtiring
// 4. Deploy > New deployment > Web App qiling
// 5. Execute as: Me, Who has access: Anyone
// 6. URL ni config.js ga kiriting
// =============================================

const SPREADSHEET_ID = "https://script.google.com/macros/s/AKfycbxZ6w8UOnSp_n71eI7P554GIIeTVTprGW-KQxZqOoMu7DvoUQRhmgJmxdwyWXO5tdxX/exec";

// Sheet nomlari
const SHEETS = {
  ORDERS:      "Orders",
  USERS:       "Users",
  ROP:         "ROP",
  DISPATCHER:  "Dispatcher",
};

// Orders Sheet ustunlari
const ORDER_COLS = [
  "id","sana","vaqt","mijozFIO","telefon","telefon2",
  "viloyat","shahar","manzil","narxi","tovar",
  "chiqishSana","izoh","operatorIsmi","ropId","status","dispatcherId"
];

// ---- MAIN HANDLER ----
function doGet(e) {
  const action = e.parameter.action;
  let result;
  try {
    if      (action === "getOrders") result = getOrders();
    else if (action === "getUsers")  result = getUsers();
    else if (action === "ping")      result = { ok: true };
    else                             result = { error: "Unknown action" };
  } catch (err) {
    result = { error: err.message };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let result;
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    if      (action === "addOrder")    result = addOrder(body.data);
    else if (action === "updateOrder") result = updateOrder(body.data);
    else if (action === "addUser")     result = addUser(body.data);
    else if (action === "updateUser")  result = updateUser(body.data);
    else                               result = { error: "Unknown action" };
  } catch (err) {
    result = { error: err.message };
  }
  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- ORDERS ----
function getOrders() {
  const ss = SpreadsheetApp.openById('1k3nXlEQbrQ_5SbHmJS9p3dJ9_NXemkXMbE8lk0uiIHg');
  const sh = ss.getSheetByName(SHEETS.ORDERS);
  const data = sh.getDataRange().getValues();
  if (data.length <= 1) return { orders: [] };
  const headers = data[0];
  const orders = data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
  return { orders };
}

function addOrder(order) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = getOrCreateSheet(ss, SHEETS.ORDERS, ORDER_COLS);
  sh.appendRow(ORDER_COLS.map(col => order[col] || ""));
  return { ok: true };
}

function updateOrder(order) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(SHEETS.ORDERS);
  const data = sh.getDataRange().getValues();
  const idCol = data[0].indexOf("id");
  for (let i = 1; i < data.length; i++) {
    if (data[i][idCol] === order.id) {
      ORDER_COLS.forEach((col, j) => {
        const colIdx = data[0].indexOf(col);
        if (colIdx >= 0) sh.getRange(i + 1, colIdx + 1).setValue(order[col] || "");
      });
      return { ok: true };
    }
  }
  return { error: "Order not found" };
}

// ---- USERS ----
const USER_COLS = ["username","password","role","name","ropId","dispatcherId"];

function getUsers() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(SHEETS.USERS);
  if (!sh) return { users: [] };
  const data = sh.getDataRange().getValues();
  if (data.length <= 1) return { users: [] };
  const headers = data[0];
  const users = data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
  return { users };
}

function addUser(user) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = getOrCreateSheet(ss, SHEETS.USERS, USER_COLS);
  sh.appendRow(USER_COLS.map(col => user[col] || ""));
  return { ok: true };
}

function updateUser(user) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(SHEETS.USERS);
  const data = sh.getDataRange().getValues();
  const idCol = data[0].indexOf("username");
  for (let i = 1; i < data.length; i++) {
    if (data[i][idCol] === user.username) {
      USER_COLS.forEach((col) => {
        const colIdx = data[0].indexOf(col);
        if (colIdx >= 0) sh.getRange(i + 1, colIdx + 1).setValue(user[col] || "");
      });
      return { ok: true };
    }
  }
  return { error: "User not found" };
}

// ---- HELPER ----
function getOrCreateSheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
  }
  return sh;
}

// ---- SETUP (bir marta ishga tushiring) ----
function setupSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  getOrCreateSheet(ss, SHEETS.ORDERS, ORDER_COLS);
  getOrCreateSheet(ss, SHEETS.USERS, USER_COLS);
  Logger.log("Sheetlar tayyor!");
}
