export const ensureAuthenticated = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect("/");
  }
  next();
};
