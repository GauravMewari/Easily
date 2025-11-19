export const trackLastVisit = (req, res, next) => {
  if (req.session) {
    req.session.lastVisit = new Date().toLocaleString();
  }
  next();
};
