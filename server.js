
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import { OAuth2Client } from "google-auth-library";
import dotenv from "dotenv";
const app = express();
app.use(cors());
app.use(express.json());
dotenv.config();
// === Database Connection ===
// server.js
// const express = require("express");
// const cors = require("cors");
// const mysql = require("mysql2/promise");
// const dotenv = require("dotenv");


const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
});

(async () => {
  try {
    const conn = await db.getConnection();
    console.log("✅ Connected to Railway MySQL!");
    conn.release();
  } catch (err) {
    console.error("❌ MySQL connection failed:", err);
  }
})();



app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await db.query(
      "SELECT * FROM users WHERE username = ? AND password = ?",
      [username, password]
    );

    if (rows.length > 0) {
      res.json({
        success: true,
        fullname: rows[0].fullname,
        message: "Login successful",
      });
    } else {
      res.json({ success: false, message: "Invalid credentials" });
    }
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});



// GET: All Departments
app.get("/departments", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM department");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching departments:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET: Single Department by ID
app.get("/departments/:id", async (req, res) => {
  const { id } = req.params;
  try {
   const [rows] = await db.query(
      "SELECT * FROM department WHERE id = ?",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching department:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// POST: Create Department
app.post("/departments", async (req, res) => {
  const { abbreviation, name, description, status } = req.body;

  if (!abbreviation || !name || !description || !status) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    await db.query(
      "INSERT INTO department (abbreviation, name, description, status) VALUES (?, ?, ?, ?)",
      [abbreviation, name, description, status]
    );
    res.json({ success: true, message: "Department added successfully" });
  } catch (error) {
    console.error("Error adding department:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// PUT: Update Department
app.put("/departments/:id", async (req, res) => {
  const { id } = req.params;
  const { abbreviation, name, description, status } = req.body;

  try {
    const [result]= await db.query(
      "UPDATE department SET abbreviation = ?, name = ?, description = ?, status = ? WHERE id = ?",
      [abbreviation, name, description, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.json({ success: true, message: "Department updated successfully" });
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE: Remove Department
app.delete("/departments/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result]= await db.query("DELETE FROM department WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Department not found" });
    }

    res.json({ success: true, message: "Department deleted successfully" });
  } catch (error) {
    console.error("Error deleting department:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


app.listen(4001, () =>
  console.log("Server running at http://localhost:4001")
);




