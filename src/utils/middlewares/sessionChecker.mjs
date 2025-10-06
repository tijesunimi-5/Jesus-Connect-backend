export const sessionChecker = (request, response, next) => {
  if (request.session && request.session.cookie.expires < new Date()) {
    req.session.destroy((err) => {
      if (err) {
        console.error(err);
      }
      response.locals.sessionExpired = true;
    });
  } else {
    response.locals.sessionExpired = false;
  }
  next();
};

export function validateSession(request, response, next) {
  console.log("From session validation:", request.session)
  if (
    !request.session ||
    !request.session.user ||
    !request.session.cookie.expires < new Date()
  ) {
    request.session.destroy((err) => {
      if (err) {
        console.error(err);
      }
      return response
        .status(400)
        .send({ message: "Session doesn't exist any more" })
        // .redirect("/signin");
    });
  } else {
    next();
  }
}
