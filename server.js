const express = require('express');
const cors = require('cors');
const xlsx = require('xlsx');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static('public')); // biar bisa akses index.html

// API untuk baca data Excel
app.get('/api/data', (req, res) => {
    const filePath = path.join(__dirname, 'data', 'beasiswa.xlsx');
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);
    res.json(data);
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server Node.js Berjalan di http://localhost:${PORT}`);
});
