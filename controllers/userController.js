import { addUser, findUserByEmail } from "../models/userModel.js";
import { getJobById } from "../models/jobModel.js";

export const showLoginPage = (req, res) => {
  res.render("user-login", { title: "Recruiter Login" });
};

export const registerUser = (req, res) => {
  const { name, email, password } = req.body;
  addUser({ name, email, password });
  res.redirect("/");
};

export const loginUser = (req, res) => {
  const { email, password } = req.body;
  const user = findUserByEmail(email);

  if (user && user.password === password) {
    req.session.user = user;
    res.redirect("/jobs");
  } else {
    res.render("user-login", { title: "Login Failed", error: "Invalid credentials!" });
  }
};

export const logoutUser = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
};
