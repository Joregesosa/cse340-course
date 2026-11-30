import express from "express";

import { homePage } from "./controllers/index.js";
import {
  organizationsPage,
  organizationDetailsPage,
  showNewOrganizationForm,
  processNewOrganizationForm,
  organizationValidation,
  showEditOrganizationForm,
  processEditOrganizationForm,
} from "./controllers/organizations.js";
import {
  processEditProjectForm,
  processNewProjectForm,
  projectDetailsPage,
  projectsPage,
  projectValidation,
  showEditProjectForm,
  showNewProjectForm,
} from "./controllers/projects.js";
import {
  categoriesPage,
  categoryDetailsPage,
  categoryValidation,
  processAssignCategoriesForm,
  processEditCategoryForm,
  processNewCategoryForm,
  showAssignCategoriesForm,
  showEditCategoryForm,
  showNewCategoryForm,
} from "./controllers/categories.js";
import { testErrorPage } from "./controllers/errors.js";
import {
  processLoginForm,
  processLogout,
  processUserRegistrationForm,
  registrationValidation,
  showDashboard,
  showLoginForm,
  showUserRegistrationForm,
  showUsersPage,
} from "./controllers/users.js";
import { requireLogin, requireRole } from "./middleware/access.js";

const router = express.Router();

router.get("/", homePage); 

router.get("/organizations", organizationsPage);
router.get("/organization/:id", organizationDetailsPage);
router.get("/new-organization", requireRole("admin"), showNewOrganizationForm);
router.post(
  "/new-organization",
  requireRole("admin"),
  organizationValidation,
  processNewOrganizationForm,
);
router.get(
  "/edit-organization/:id",
  requireRole("admin"),
  showEditOrganizationForm,
);
router.post(
  "/edit-organization/:id",
  requireRole("admin"),
  organizationValidation,
  processEditOrganizationForm,
);

router.get("/projects", projectsPage);
router.get("/project/:id", projectDetailsPage);
router.get("/new-project", requireRole("admin"), showNewProjectForm);
router.post(
  "/new-project",
  requireRole("admin"),
  projectValidation,
  processNewProjectForm,
);
router.get("/edit-project/:id", requireRole("admin"), showEditProjectForm);
router.post(
  "/edit-project/:id",
  requireRole("admin"),
  projectValidation,
  processEditProjectForm,
);

router.get("/categories", categoriesPage);
router.get("/category/:id", categoryDetailsPage);
router.get(
  "/assign-categories/:projectId",
  requireRole("admin"),
  showAssignCategoriesForm,
);
router.post(
  "/assign-categories/:projectId",
  requireRole("admin"),
  processAssignCategoriesForm,
);
router.get("/edit-category/:id", showEditCategoryForm);
router.post(
  "/edit-category/:id",
  requireRole("admin"),
  categoryValidation,
  processEditCategoryForm,
);
router.get("/new-category", requireRole("admin"), showNewCategoryForm);
router.post(
  "/new-category",
  requireRole("admin"),
  categoryValidation,
  processNewCategoryForm,
);

// User registration routes
router.get("/register", showUserRegistrationForm);
router.post("/register", registrationValidation, processUserRegistrationForm);
// User login routes
router.get("/login", showLoginForm);
router.post("/login", processLoginForm);
router.get("/logout", processLogout);

router.get("/dashboard", requireLogin, showDashboard);
router.get("/users", requireRole("admin"), showUsersPage);

// error-handling routes
router.get("/test-error", testErrorPage);

export default router;
