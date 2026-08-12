// server.js (带文件存储的持久化版本)
const express = require('express');
const cors = require('cors');
const fs = require('fs'); // 引入文件读写模块
const path = require('path');

const app = express();
const PORT = 3000;

// 定义存放数据的文件路径
const DATA_FILE = path.join(__dirname, 'data.json');

// 允许跨域和解析 JSON
app.use(cors());
app.use(express.json());

// ==========================================
// 核心功能：读取和写入本地文件
// ==========================================

// 读取数据的函数
function loadData() {
    // 如果文件不存在，创建初始默认数据并写入
    if (!fs.existsSync(DATA_FILE)) {
        const defaultData = {
            "MYR_CNY": 1.6300,
            "MYR_CNY_Sell": 1.6000,
            "CNY_MYR": 0.5988,
            "USDT_MYR": 4.0000,
            "CNY_USDT": 0.1497,
            "USDT_CNY": 6.5200
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
    
    // 如果文件存在，读取文件里的最新数据
    const rawData = fs.readFileSync(DATA_FILE);
    return JSON.parse(rawData);
}

// 保存数据的函数 (写入本地文件)
function saveData(newData) {
    // 读取当前数据，与新的数据合并
    const currentData = loadData();
    Object.assign(currentData, newData);
    
    // 把合并后的最新数据写入 data.json 文件
    fs.writeFileSync(DATA_FILE, JSON.stringify(currentData, null, 2));
    return currentData;
}

// ==========================================
// API 接口
// ==========================================

// 1. 获取汇率 (GET)
app.get('/api/rates', (req, res) => {
    const data = loadData();
    res.json({
        code: 200,
        data: data,
        msg: "获取成功"
    });
});

// 2. 保存汇率 (POST) -> 这里是真正写入硬盘的地方
app.post('/api/save', (req, res) => {
    const newData = req.body;
    console.log('收到保存请求:', newData);

    if (!newData || typeof newData !== 'object') {
        return res.status(400).json({ code: 400, msg: "数据格式错误" });
    }

    // 关键步骤：把数据写入本地文件 data.json
    const updatedData = saveData(newData);

    console.log('✅ 数据已成功保存到硬盘文件!');
    res.json({
        code: 200,
        msg: "汇率已保存到服务器",
        currentData: updatedData
    });
});

// ==========================================
// 启动服务
// ==========================================
app.listen(PORT, () => {
    console.log(`✅ 持久化后台 API 已启动！`);
    console.log(`📌 读取接口: http://localhost:${PORT}/api/rates`);
    console.log(`📌 保存接口: http://localhost:${PORT}/api/save`);
    console.log(`💾 数据将自动保存在当前目录下的 data.json 文件中，重启电脑数据还在！`);
});