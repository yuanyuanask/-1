module.exports = (req, res, next) => {
  // 处理登录请求
  if (req.method === 'POST' && (req.path === '/api/login' || req.path === '/login')) {
    const { username, password } = req.body;
    
    // 从数据库中查找用户
    const users = require('./db.json').users;
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      // 返回用户信息（不包含密码）
      const { password, ...userInfo } = user;
      res.status(200).json(userInfo);
    } else {
      res.status(401).json({ message: '用户名或密码错误' });
    }
    return;
  }
  
  // 处理注册请求
  if (req.method === 'POST' && (req.path === '/api/register' || req.path === '/register')) {
    const { username, password, role, email, phone, companyName } = req.body;
    
    // 检查用户名是否已存在
    const db = require('./db.json');
    const existingUser = db.users.find(u => u.username === username);
    
    if (existingUser) {
      res.status(400).json({ message: '用户名已存在' });
      return;
    }
    
    // 创建新用户
    const newUser = {
      id: db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1,
      username,
      password,
      role,
      email,
      phone,
      ...(role === 'employer' && { companyName })
    };
    
    // 将新用户添加到数据库
    db.users.push(newUser);
    
    // 将更新后的数据写回文件
    const fs = require('fs');
    fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
    
    // 返回成功消息（不包含密码）
    const { password: _, ...userInfo } = newUser;
    res.status(201).json({ message: '注册成功', user: userInfo });
    return;
  }
  
  // 处理获取职位列表请求
  if (req.method === 'GET' && (req.path === '/api/jobs' || req.path === '/jobs')) {
    const jobs = require('./db.json').jobs;
    res.status(200).json(jobs);
    return;
  }
  
  // 处理获取单个职位请求
  if (req.method === 'GET' && (req.path.startsWith('/api/jobs/') || req.path.startsWith('/jobs/'))) {
    const jobId = parseInt(req.path.split('/').pop());
    const jobs = require('./db.json').jobs;
    const job = jobs.find(j => j.id === jobId);
    
    if (job) {
      res.status(200).json(job);
    } else {
      res.status(404).json({ message: '职位不存在' });
    }
    return;
  }
  
  // 处理获取申请列表请求
  if (req.method === 'GET' && (req.path === '/api/applications' || req.path === '/applications')) {
    const applications = require('./db.json').applications;
    res.status(200).json(applications);
    return;
  }
  
  // 处理获取单个申请请求
  if (req.method === 'GET' && (req.path.startsWith('/api/applications/') || req.path.startsWith('/applications/'))) {
    const applicationId = parseInt(req.path.split('/').pop());
    const applications = require('./db.json').applications;
    const application = applications.find(a => a.id === applicationId);
    
    if (application) {
      res.status(200).json(application);
    } else {
      res.status(404).json({ message: '申请不存在' });
    }
    return;
  }
  
  // 处理用户相关请求
  if (req.path.startsWith('/api/users/') || req.path.startsWith('/users/')) {
    const userId = parseInt(req.path.split('/').pop());
    const db = require('./db.json');
    const user = db.users.find(u => u.id === userId);
    
    if (!user) {
      res.status(404).json({ message: '用户不存在' });
      return;
    }
    
    if (req.method === 'GET') {
      // 返回用户信息（不包含密码）
      const { password, ...userInfo } = user;
      res.status(200).json(userInfo);
    } else if (req.method === 'PUT') {
      // 更新用户信息
      const { password, ...updateData } = req.body;
      Object.assign(user, updateData);
      if (password) user.password = password;
      
      // 将更新后的数据写回文件
      const fs = require('fs');
      fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
      
      // 返回更新后的用户信息（不包含密码）
      const { password: _, ...userInfo } = user;
      res.status(200).json(userInfo);
    } else if (req.method === 'DELETE') {
      // 删除用户
      db.users = db.users.filter(u => u.id !== userId);
      
      // 将更新后的数据写回文件
      const fs = require('fs');
      fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
      
      res.status(200).json({ message: '用户删除成功' });
    }
    return;
  }
  
  // 处理获取所有用户请求
  if ((req.path === '/api/users' || req.path === '/users') && req.method === 'GET') {
    const users = require('./db.json').users;
    // 返回用户列表（不包含密码）
    const usersWithoutPassword = users.map(({ password, ...user }) => user);
    res.status(200).json(usersWithoutPassword);
    return;
  }
  
  // 处理职位相关请求
  if (req.path.startsWith('/api/jobs/') || req.path.startsWith('/jobs/')) {
    const jobId = parseInt(req.path.split('/').pop());
    const db = require('./db.json');
    const job = db.jobs.find(j => j.id === jobId);
    
    if (!job) {
      res.status(404).json({ message: '职位不存在' });
      return;
    }
    
    if (req.method === 'PUT') {
      // 更新职位信息
      Object.assign(job, req.body);
      
      // 将更新后的数据写回文件
      const fs = require('fs');
      fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
      
      res.status(200).json(job);
    } else if (req.method === 'DELETE') {
      // 删除职位
      db.jobs = db.jobs.filter(j => j.id !== jobId);
      
      // 将更新后的数据写回文件
      const fs = require('fs');
      fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
      
      res.status(200).json({ message: '职位删除成功' });
    }
    return;
  }
  
  // 处理创建职位请求
  if ((req.path === '/api/jobs' || req.path === '/jobs') && req.method === 'POST') {
    const db = require('./db.json');
    const newJob = {
      id: db.jobs.length > 0 ? Math.max(...db.jobs.map(j => j.id)) + 1 : 1,
      ...req.body,
      createdAt: new Date().toISOString()
    };
    
    // 将新职位添加到数据库
    db.jobs.push(newJob);
    
    // 将更新后的数据写回文件
    const fs = require('fs');
    fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
    
    res.status(201).json(newJob);
    return;
  }
  
  // 处理申请相关请求
  if (req.path.startsWith('/api/applications/') || req.path.startsWith('/applications/')) {
    const applicationId = parseInt(req.path.split('/').pop());
    const db = require('./db.json');
    const application = db.applications.find(a => a.id === applicationId);
    
    if (!application) {
      res.status(404).json({ message: '申请不存在' });
      return;
    }
    
    if (req.method === 'PUT') {
      // 更新申请信息
      Object.assign(application, req.body);
      
      // 将更新后的数据写回文件
      const fs = require('fs');
      fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
      
      res.status(200).json(application);
    } else if (req.method === 'DELETE') {
      // 删除申请
      db.applications = db.applications.filter(a => a.id !== applicationId);
      
      // 将更新后的数据写回文件
      const fs = require('fs');
      fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
      
      res.status(200).json({ message: '申请删除成功' });
    }
    return;
  }
  
  // 处理创建申请请求
  if ((req.path === '/api/applications' || req.path === '/applications') && req.method === 'POST') {
    const db = require('./db.json');
    const newApplication = {
      id: db.applications.length > 0 ? Math.max(...db.applications.map(a => a.id)) + 1 : 1,
      ...req.body,
      appliedAt: new Date().toISOString(),
      status: 'pending'
    };
    
    // 将新申请添加到数据库
    db.applications.push(newApplication);
    
    // 将更新后的数据写回文件
    const fs = require('fs');
    fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
    
    res.status(201).json(newApplication);
    return;
  }
  
  // 继续处理其他请求
  next();
};