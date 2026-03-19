const express = require('express');
require('dotenv').config();

const bcrypt = require("bcryptjs");
const cors = require('cors');
const mysql = require('mysql2/promise');
const morgan = require('morgan')

const PORT = process.env.PORT || 10000;

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,    
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

async function testConnection() {
  try {
    await db.query("SELECT 1");
    console.log("✅ Підключення до БД успішне"); 
  } catch (err) {
    console.error("❌ Помилка підключення до БД:", err.message);
  }
}

testConnection();

const app = express()
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());


app.post('/tasks', async (req, res) => {
    try {
        const { task } = req.body;

        if (!task) {
            return res.status(400).send("Task is required");
        }

        const [result] = await db.execute(
            "INSERT INTO tasks (task) VALUES (?)",
            [task]
        );

        
        res.json({
            id: result.insertId,
            task: task
        });

    } catch (err) {
        console.log(`помилка: ${err}`);
        res.status(500).send("Server error");
    }
});
app.get("/tasks", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM tasks");
    res.json(rows);
  } catch (err) {
    console.error("Помилка при отриманні tasks:", err);
    res.status(500).send("Server error");
  }
});
app.delete("/tasks/:id", async (req, res) => {
    try{  const { id } = req.params;

  await db.execute("DELETE FROM tasks WHERE id = ?", [id]);

  res.send("Deleted");}
catch (err){
    console.log()
}
});

app.listen(PORT,()=>{
    console.log(`сервер запустився на порту:  ${PORT}`)
})