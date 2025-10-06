import { Router } from "express";
import { resolve } from "path";
import fs from "fs";
import { filterData } from "../../utils/helpers/filterSpecific.mjs";
import { checkSchema, matchedData, validationResult } from "express-validator";
import { signUpSchema } from "../../utils/middlewares/userValidation.mjs";
import {
  comparePassword,
  hashPassword,
  passwordValidator,
} from "../../utils/helpers/passwordValidation.mjs";
import { generateID } from "../../utils/helpers/generateID.mjs";

const router = Router();

const userData = resolve("user.json");
if (!fs.existsSync(userData)) {
  fs.writeFileSync(userData, "[]");
}
const Users = JSON.parse(fs.readFileSync(userData, "utf-8"));
const writeUserData = (data) => {
  fs.writeFileSync(userData, JSON.stringify(data, null, 2));
};
const getUser = (email) => {
  return Users.find((user) => user.email === email);
};

const buildUsersFeedback = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  confirmed: user.confirmed,
  logged: user.logged,
  secret: user.secret
});

// ---------------------- ROUTES ------------------------------------//
router.get("/users", (request, response) => {
  return response
    .status(200)
    .send({ message: "Successfully fetched", data: Users });
});

router.get("/users/:id", (request, response) => {
  const { id } = request.params;
  const filtered = filterData(id);

  if (filtered.error) {
    return response.status(404).send({ message: filtered.error });
  }

  return response.status(200).send({ message: "Successfull", filtered });
});

router.post(
  "/user/signup",
  checkSchema(signUpSchema),
  async (request, response) => {
    const { name, email, password, role } = request.body;
    const result = validationResult(request);
    const validatedPassword = passwordValidator(password);
    const exists = getUser(email);

    // console.log(exists);

    try {
      if (exists) {
        const comparedPassword = await comparePassword(
          password,
          exists.password
        );
        if (!comparedPassword) {
          return response.status(400).send({
            message: "User exists already, login",
            exist: false,
            user: exists,
          });
        }
      }

      if (exists) {
        const comparedPassword = await comparePassword(
          password,
          exists.password
        );
        if (comparedPassword) {
          return response.status(400).send({
            message: "User exists already",
            exist: true,
            user: exists,
          });
        }
      }

      if (!result.isEmpty()) {
        return response.status(400).send({ message: "Invalid Credentials" });
      }

      if (name) {
        if (!name || typeof name !== "string") {
          return response
            .status(400)
            .send({ message: "Name field doesn't meet requirements" });
        }
      }

      if (!email) {
        return response
          .status(400)
          .send({ message: "Email doesn't meet requirement" });
      }

      if (!validatedPassword.valid) {
        return response.status(400).send({ error: validatedPassword.errors });
      }

      const validRequest = matchedData(request);
      validRequest.password = await hashPassword(password);

      const userID = generateID(6);
      request.session.user = {
        id: userID,
        name: name,
        email: validRequest.email,
        role: role,
      };
      const user = {
        id: userID,
        name: name,
        email: validRequest.email,
        password: validRequest.password,
        role: role,
        logged: false,
        confirmed: false,
        secret: null,
      };

      // console.log("Request Session:", request.session);
      // console.log("New User:", user);

      Users.push(user);
      writeUserData(Users);
      return response.status(200).send({
        message: "Successfully created",
        user: buildUsersFeedback(user),
      });
    } catch (error) {
      console.log("An error occured:", error);
      return response.status(500).send({ error: error });
    }
  }
);

router.post("/secret", (request, response) => {
  const { email, secret } = request.body;
  const user = getUser(email);

  try {
    if (!email) {
      return response
        .status(400)
        .send({ message: "Email must be a valid character" });
    }

    if (!user) {
      return response.status(404).send({ message: "User not found" });
    }

    if (!secret) {
      return response
        .status(400)
        .send({ message: "Secret must be a valid number" });
    }
    if (user.secret === null || !user.secret) {
      user.secret = secret;
      user.confirmed = true;
      writeUserData(Users);
      return response.status(200).send({ message: "Secret has been added" });
    }

    if (user.secret !== secret) {
      return response.status(401).send({ message: "Secret doesn't match!" });
    }

    user.confirmed = true;
    return response.status(200).send({ message: "Secret Validated" });
  } catch (error) {
    console.error("An error occured:", error);
    return response
      .status(500)
      .send({ message: "An error occured", error: error });
  }
});

router.post("/user/signin", async (request, response) => {
  const { email, password } = request.body;
  const user = getUser(email);
  const validatedPassword = passwordValidator(password);

  try {
    if (!email) {
      return response.status(400).send({ message: "Email must be valid" });
    }

    if (!user) {
      return response.status(404).send({ message: "User doesn't exist" });
    }

    if (!validatedPassword.valid) {
      return response.status(400).send({ message: validatedPassword.errors });
    }

    const comparedPassword = await comparePassword(password, user.password);
    if (!comparedPassword) {
      return response.status(400).send({ message: "Password doesn't match" });
    }

    user.logged = true;
    writeUserData(Users);
    request.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      logged: user.logged,
      role: user.role,
    };
    const feedBack = {
      id: user.id,
      name: user.name,
      email: user.email,
      logged: user.logged,
      role: user.role,
    };

    return response.status(200).send({
      message: "Successully logged in",
      user: buildUsersFeedback(user),
    });
  } catch (error) {
    console.error(error);
    return response
      .status(500)
      .send({ message: "An error occured", error: error });
  }
});

export default router;
