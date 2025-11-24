const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 读取数据库
function getDB() {
  const dbPath = path.join(__dirname, 'db.json');
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
}

// 写入数据库
function saveDB(data) {
  const dbPath = path.join(__dirname, 'db.json');
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// 登录端点
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const db = getDB();
  
  const user = db.users.find(u => u.username === username && u.password === password);
  
  if (user) {
    const { password, ...userInfo } = user;
    res.json(userInfo);
  } else {
    res.status(401).json({ message: '用户名或密码错误' });
  }
});

// 注册端点
app.post('/register', (req, res) => {
  const { username, password, role, email, phone, companyName } = req.body;
  const db = getDB();
  
  const existingUser = db.users.find(u => u.username === username);
  
  if (existingUser) {
    return res.status(400).json({ message: '用户名已存在' });
  }
  
  const newUser = {
    id: db.users.length > 0 ? Math.max(...db.users.map(u => parseInt(u.id) || 0)) + 1 : 1,
    username,
    password,
    role,
    email,
    phone,
    ...(role === 'employer' && { companyName })
  };
  
  db.users.push(newUser);
  saveDB(db);
  
  const { password: _, ...userInfo } = newUser;
  res.status(201).json({ message: '注册成功', user: userInfo });
});

// 其他端点 - 简单的JSON Server模拟
app.get('/users', (req, res) => {
  const db = getDB();
  const usersWithoutPassword = db.users.map(({ password, ...user }) => user);
  res.json(usersWithoutPassword);
});

app.get('/jobs', (req, res) => {
  const db = getDB();
  res.json(db.jobs);
});

app.get('/applications', (req, res) => {
  const db = getDB();
  res.json(db.applications);
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});