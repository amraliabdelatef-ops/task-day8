// Express Server Entry Point
const express = require('express');
const { loadTasks, loadUsers, saveTasks } = require('./bouns');
const { ifError } = require('assert');

const app = express();
const PORT = 6060;

// Local Database
const tasks = [];
const users = [];

loadTasks(tasks, "data/tasks.json");
loadUsers(users, "data/users.json");

// Middleware
app.use(express.json());

// Routes
app.get('/api/tasks', (req, res) => {
    // should get all tasks from tasks array
    res.json(tasks)
});

app.get('/api/tasks/search', (req, res) => {
    // query string should contain keyword and we should search in tasks array using this keyword
    // If the keyword exists on title or description we should respond with this task
    const keyword = req.query.keyword
    if (!keyword) {
        return res.json({Message:"enter keword"})
    }
    const results = tasks.filter(task => 
        task.title.tolowercase().includes(keyword.toLowerCase())||
        task.description.tolowercase().includes(keyword.toLowerCase())
    )
    if (results.length === 0) {
        return res.json({message : 'not found'})
    }res.json(results)

});

app.post('/api/tasks', (req, res) => {
    // body should contain these info title, description, priority(high, low, medium)

    // KEEP THIS CODE AFTER ADDING TASK TO TASKS ARRAY
    
    const { title, description, priority } = req.body;

   
    if (!title || !description || !priority) {
        return res.status(400).json({ message: "title, description and priority are required" });
    }

    
    const allowedPriorities = ["high", "medium", "low"];
    if (!allowedPriorities.includes(priority.toLowerCase())) {
        return res.status(400).json({ message: "priority must be high, medium, or low" });
    }

    
    const newTask = {
        id: tasks.length + 1,  
        title,
        description,
        priority: priority.toLowerCase(),
        createdAt: new Date()
    };

    
    tasks.push(newTask);

    
    saveTasks(tasks, "data/tasks.json");
    res.status(201).json({ message: "Task added successfully", task: newTask });
});


    

app.get("/profile", (req, res)  => {
    // we get query string from req and search user in users array
    
    const { username, email } = req.query;

    
    if (!username && !email) {
        return res.status(400).json({ message: "Please provide username or email in query string" });
    }

    
    const user = users.find(u => 
        (username && u.username.toLowerCase() === username.toLowerCase()) ||
        (email && u.email.toLowerCase() === email.toLowerCase())
    );

    
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    
    const { password, ...userData } = user;
    res.json(userData);
});



app.post("/register", (req, res)  => {
    // body should contain these info username, email, password

    // KEEP THIS CODE AFTER ADDING USER TO USERS ARRAY
   
    const { username, email, password } = req.body;

    
    if (!username || !email || !password) {
        return res.status(400).json({ message: "username, email and password are required" });
    }

    
    const userExists = users.find(
        u => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
    );
    if (userExists) {
        return res.status(400).json({ message: "Username or email already exists" });
    }

    
    const newUser = {
        id: users.length + 1,
        username,
        email,
        password,
        createdAt: new Date()
    };

    
    users.push(newUser);

    
    saveTasks(users, "data/users.json");

    
    res.status(201).json({ message: "User registered successfully", user: { id: newUser.id, username, email } });
});

   

app.post("/login", (req, res)  => {
    // body should contain these info username or email, password
    
    const { username, email, password } = req.body;

    
    if ((!username && !email) || !password) {
        return res.status(400).json({ message: "Please provide username or email and password" });
    }

    
    const user = users.find(u =>
        (username && u.username.toLowerCase() === username.toLowerCase()) ||
        (email && u.email.toLowerCase() === email.toLowerCase())
    );

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    
    if (user.password !== password) {
        return res.status(401).json({ message: "Invalid password" });
    }

    
    res.json({
        message: "Login successful",
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    });
});



app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
