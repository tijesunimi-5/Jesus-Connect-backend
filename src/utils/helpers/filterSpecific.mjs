import fs from "fs";
import { resolve } from "path";

const userFile = resolve("user.json");
const userData = JSON.parse(fs.readFileSync(userFile, "utf-8"));

export const filterData = (id) => {
  let users = [...userData];

  if (/^\d+$/.test(id)) {
    users = users.filter((user) => user.id.toString() === id);
  } else {
    users = users.filter(
      (user) =>
        user.email && user.email.toLowerCase().includes(id.toLowerCase())
    );
  }

  if (users.length > 0) {
    return users.length === 1 ? users[0] : users;
  }

  return { error: "No user found"}
};
