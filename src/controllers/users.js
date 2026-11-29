import bcrypt from "bcrypt";
import { createUser } from "../models/users.js";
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
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be between 8 and 72 characters"),
];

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