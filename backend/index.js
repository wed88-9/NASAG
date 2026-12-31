const express = require("express");
const cors = require("cors");
require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const pool = require("./db");
const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet());

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    message: "محاولات كثيرة، حاولي مرة أخرى بعد 15 دقيقة"
  }
});
const requireAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.nasag_token;

    if (!token) {
      return res.status(401).json({
        message: "غير مصرح بالدخول",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const result = await pool.query(
      `SELECT id, role, is_active
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    const user = result.rows[0];

    if (!user || user.role !== "admin" || !user.is_active) {
      return res.status(403).json({
        message: "ليس لديك صلاحية الوصول",
      });
    }

    req.admin = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "جلسة غير صالحة",
    });
  }
};
// الصفحة الرئيسية للخادم
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to NASAQ API",
    status: "Server is running successfully",
  });
});
// اختبار الاتصال بقاعدة البيانات
app.get("/api/db-test", requireAdmin, async (req, res) => {  try {
    const result = await pool.query("SELECT current_database()");

    res.json({
      status: "success",
      message: "Database connected successfully",
      database: result.rows[0].current_database,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});
// جلب جميع الخدمات النشطة
app.get("/api/services", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name_ar, name_en, description_ar, description_en FROM services WHERE is_active = TRUE ORDER BY id ASC"
    );

    res.json({
      status: "success",
      data: result.rows,
    });
  } catch (error) {
    console.error("Services error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch services",
    });
  }
});
app
// جلب جميع الباقات النشطة
app.get("/api/packages", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM packages
       WHERE is_active = TRUE
       ORDER BY id ASC`
    );

    res.json({
      status: "success",
      data: result.rows,
    });
  } catch (error) {
    console.error("Packages error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch packages",
    });
  }
});
// تعديل باقة
app.put("/api/packages/:id", requireAdmin, async (req, res) => {
  try {
    const {
      name_ar,
      name_en,
      description_ar,
      description_en,
      price,
      show_price,
      is_active,
    } = req.body;

    const result = await pool.query(
      `UPDATE packages
       SET name_ar = $1,
           name_en = $2,
           description_ar = $3,
           description_en = $4,
           price = $5,
           show_price = $6,
           is_active = $7,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [
        name_ar,
        name_en,
        description_ar,
        description_en,
        price,
        show_price,
        is_active,
        req.params.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Package not found",
      });
    }

    res.json({
      status: "success",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update package error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to update package",
    });
  }
});
// إضافة باقة جديدة
app.post("/api/packages", requireAdmin, async (req, res) => {  try {
    const {
      name_ar,
      name_en,
      description_ar,
      description_en,
      price,
      show_price,
      is_active,
    } = req.body;

    if (!name_ar || !name_en) {
      return res.status(400).json({
        status: "error",
        message: "اسم الباقة بالعربي والإنجليزي مطلوب",
      });
    }

    const result = await pool.query(
      `INSERT INTO packages
       (name_ar, name_en, description_ar, description_en,
        price, show_price, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        name_ar,
        name_en,
        description_ar || "",
        description_en || "",
        price ?? null,
        show_price ?? false,
        is_active ?? true,
      ]
    );

    res.status(201).json({
      status: "success",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add package error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to add package",
    });
  }
});
// حذف باقة
app.delete("/api/packages/:id", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM packages WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Package not found",
      });
    }

    res.json({
      status: "success",
      message: "Package deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Delete package error:", error.message);

    res.status(500).json({
      status: "error",
      message: "Failed to delete package",
    });
  }
}); 
// استقبال طلبات العملاء
app.post("/api/requests", async (req, res) => {
  try {
    const {
      customer_name,
      email,
      phone,
      service_id,
      project_details,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO service_requests
       (customer_name, email, phone, service_id, project_details, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        customer_name,
        email,
        phone,
        service_id,
        project_details,
        "جديد",
      ]
    );

    res.status(201).json({
      status: "success",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Request error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to create request",
    });
  }
});
// جلب جميع طلبات العملاء
app.get("/api/requests", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        sr.*,
        s.name_ar AS service_name
      FROM service_requests sr
      LEFT JOIN services s ON sr.service_id = s.id
      ORDER BY sr.created_at DESC
    `);

    res.json({
      status: "success",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get requests error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch requests",
    });
  }
});
// تحديث حالة طلب العميل
app.put("/api/requests/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE service_requests
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Request not found",
      });
    }

    res.json({
      status: "success",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update request error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to update request",
    });
  }
});
// حذف طلب عميل
app.delete("/api/requests/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM service_requests WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Request not found",
      });
    }

    res.json({
      status: "success",
      message: "Request deleted successfully",
    });
  } catch (error) {
    console.error("Delete request error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to delete request",
    });
  }
});
// Admin Login
app.post("/api/auth/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "البريد الإلكتروني وكلمة المرور مطلوبان"
      });
    }

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role, is_active
       FROM users
       WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "بيانات الدخول غير صحيحة"
      });
    }

    const user = result.rows[0];

    if (user.role !== "admin" || !user.is_active) {
      return res.status(403).json({
        message: "ليس لديك صلاحية الدخول"
      });
    }

    const isValid = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!isValid) {
      return res.status(401).json({
        message: "بيانات الدخول غير صحيحة"
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.cookie("nasag_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000
    });

    res.json({
      message: "تم تسجيل الدخول بنجاح",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      message: "حدث خطأ أثناء تسجيل الدخول"
    });
  }
});
// Check Admin Session
app.get("/api/auth/me", async (req, res) => {
  try {
    const token = req.cookies.nasag_token;

    if (!token) {
      return res.status(401).json({
        message: "غير مسجل الدخول"
      });

    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const result = await pool.query(
      `SELECT id, full_name, email, role, is_active
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    const user = result.rows[0];

    if (!user || user.role !== "admin" || !user.is_active) {
      return res.status(401).json({
        message: "جلسة غير صالحة"
      });
    }

    res.json({ user });

  } catch (error) {
    res.status(401).json({
      message: "انتهت الجلسة أو أنها غير صالحة"
    });
  }
});
// Admin Logout
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("nasag_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  });

  res.json({
    message: "تم تسجيل الخروج بنجاح"
  });
});
// تشغيل الخادم
app.listen(PORT, () => {
  console.log(`NASAQ Server running on http://localhost:${PORT}`);
});