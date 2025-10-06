import fs from "fs";
import { resolve } from "path";

const sessionFile = resolve("session.js");

export const sessionStore = {
  get: (sessionId) => {
    try {
      const sessions = JSON.parse(fs.readFileSync(sessionFile, "utf-8"));
      return sessions[sessionId];
    } catch (err) {
      return null;
    }
  },
  set: (sessionId, sessionData) => {
    try {
      const sessions = JSON.parse(fs.readFileSync(sessionFile, "utf-8"));
      sessions[sessionId] = sessionData;
      fs.writeFileSync(sessionFile, JSON.stringify(sessions));
    } catch (error) {
      const sessions = {};
      sessions[sessionId] = sessionData;
      fs.writeFileSync(sessionFile, JSON.stringify(sessions));
    }
  },
  destroy: (sessionId) => {
    try {
      const sessions = JSON.parse(fs.readFileSync(sessionFile, 'utf-8'))
      delete sessions[sessionId]
      fs.writeFileSync(sessionFile, JSON.stringify(sessions))
    } catch (error) {
      console.log(error)
    }
  }
};
