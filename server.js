const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

const rawMongoURL = (process.env.MONGO_URL || "").trim();
const LOCAL_MONGO_URL = "mongodb://127.0.0.1:27017/clothing_store";
const PORT = process.env.PORT || 5000;

let MONGO_URL = rawMongoURL;
if (!MONGO_URL || MONGO_URL.includes("<db_password>") || MONGO_URL === "mongodb+srv://monisha:<db_password>@cluster0.duofmo7.mongodb.net/?appName=Cluster0") {
  console.warn("MONGO_URL is missing or invalid. Falling back to local MongoDB.");
  MONGO_URL = LOCAL_MONGO_URL;
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

async function connectDatabase() {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("MongoDB not connected successfully:", err.message || err);
    console.error("Verify your MongoDB connection string and database access.");
  }
}

connectDatabase();

const UserSchema = new mongoose.Schema({
  fullname: String,
  email: String,
  phone: String,
  password: String,
});

const User = mongoose.model("User", UserSchema);


app.post("/signup", async (req, res) => {
  try {
    const { fullname, email, phone, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const newUser = new User({
      fullname,
      email,
      phone,
      password,
    });

    await newUser.save();

    res.json({
      message: "Signup Successful",
    });
  } catch (error) {
    console.error("Signup error:", error.stack || error);
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    if (user.password !== password) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    res.json({
      message: "Login Successful",
      user,
    });
  } catch (error) {
    console.error("Login error:", error.stack || error);
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    console.error("Invalid JSON payload:", err.message);
    return res.status(400).json({ message: "Invalid JSON payload" });
  }

  console.error("Unhandled error:", err.stack || err);
  res.status(500).json({ message: "Server Error" });
});