import bcrypt from "bcrypt";
import { createUser, findUserByEmail, getAllUsers } from "../models/users.js";
import { body, validationResult } from "express-validator";

// Define validation and sanitization rules for the registration form
export const registrationValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .isLength({ max: 100 })
    .withMessage("Email cannot exceed 100 characters")
    .toLowerCase(),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6, max: 72 })
    .withMessage("Password must be between 6 and 72 characters"),
];

/**
 * Verify a password against its hash.
 * @param {string} password - The plain text password.
 * @param {string} passwordHash - The hashed password.
 * @returns {Promise<boolean>} - Returns true if the password matches the hash, false otherwise.
 */
export const verifyPassword = async (password, passwordHash) => {
  return bcrypt.compare(password, passwordHash);
};

/**
 * Show the user registration form.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const showUserRegistrationForm = (req, res) => {
  res.render("register", { title: "Register" });
};

/**
 * Process the user registration form submission.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const processUserRegistrationForm = async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });
    return res.redirect("/register");
  }

  const { name, email, password } = req.body;

  try {
    // Hash the password before storing it
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create the user in the database
    const userId = await createUser(name, email, passwordHash);

    // Redirect to the home page after successful registration
    req.flash("success", "Registration successful! Please log in.");
    res.redirect("/");
  } catch (error) {
    console.error("Error registering user:", error);
    // 23505 = unique violation (email already registered)
    if (error.code === "23505") {
      req.flash("error", "That email address is already registered.");
    } else {
      req.flash(
        "error",
        "An error occurred during registration. Please try again.",
      );
    }
    res.redirect("/register");
  }
};

/**
 * Authenticate a user by their email and password.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<Object|null>} - The authenticated user object or null if authentication fails.
 */
export const authenticateUser = async (email, password) => {
  const user = await findUserByEmail(email);
  if (!user) {
    return null;
  }

  const isMatch = await verifyPassword(password, user.password_hash);
  if (!isMatch) {
    return null;
  }

  // Remove the password_hash from the user object
  delete user.password_hash;
  return user;
};

/**
 * Show the login form.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const showLoginForm = (req, res) => {
  res.render("login", { title: "Login" });
};

/**
 * Process the login form submission.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const processLoginForm = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await authenticateUser(email, password);
    if (user) {
      // Store user info in session
      req.session.user = user;
      req.flash("success", "Login successful!");

      if (res.locals.NODE_ENV === "development") {
        console.log("User logged in:", user);
      }

      res.redirect("/dashboard");
    } else {
      req.flash("error", "Invalid email or password.");
      res.redirect("/login");
    }
  } catch (error) {
    console.error("Error during login:", error);
    req.flash("error", "An error occurred during login. Please try again.");
    res.redirect("/login");
  }
};

/**
 * Process the logout action.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const processLogout = async (req, res) => {
  if (req.session.user) {
    delete req.session.user;
  }
  console.log("User logged out", req.session.user, req.session);
  req.flash("success", "Logout successful!");
  res.redirect("/login");
};

/**
 * Show the user's dashboard.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const showDashboard = (req, res) => {
  const user = req.session.user;
  res.render("dashboard", {
    title: "Dashboard",
    name: user.name,
    email: user.email,
  });
};

/**
 * Show the page that lists all registered users (admin only).
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 */
export const showUsersPage = async (req, res) => {
  const users = await getAllUsers();
  const title = "Registered Users";

  res.render("users", { title, users });
};
