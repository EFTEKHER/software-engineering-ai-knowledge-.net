import { argon2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Router } from "express";
import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";
import { body, Problem, refused } from "./errors.js";

const slow = promisify(argon2);
async function hash(password, salt = randomBytes(16)) {
  const h = await slow("argon2id", { message: password, nonce: salt, parallelism: 1, tagLength: 32, memory: 19_456, passes: 2 });
  return `${salt.toString("base64")}.${h.toString("base64")}`;
}
async function matches(password, stored) {
  return timingSafeEqual(Buffer.from(await hash(password, Buffer.from(stored.split(".")[0], "base64"))), Buffer.from(stored));
}
const phone = z.string().regex(/^01[3-9]\d{8}$/, "11 digits, starts with 01");

export function login(config) {
  const key = new TextEncoder().encode(config.JWT_KEY);
  return {
    sign: (user) => new SignJWT({ role: user.role, name: user.name }).setProtectedHeader({ alg: "HS256" }).setSubject(user._id).setExpirationTime("12h").sign(key),
    /** needs("rider") lets only riders in, needs() everybody who is logged in */
    needs: (...roles) => async (req, res, next) => {
      // EventSource in a browser cannot send headers, so the live page may use ?token=
      const token = (req.get("Authorization") ?? "").replace(/^Bearer /, "") || req.query.token;
      const ok = await jwtVerify(String(token), key, { algorithms: ["HS256"] }).catch(() => null);
      if (!ok) throw new Problem(401, "Please log in");
      if (roles.length && !roles.includes(ok.payload.role)) throw new Problem(403, "Not for you");
      req.user = { id: ok.payload.sub, role: ok.payload.role, name: ok.payload.name };
      next();
    },
  };
}

export async function userRoutes(db, auth) {
  const users = db.collection("users"), nobody = await hash("nobody");
  const routes = Router();
  routes.post("/register", body(z.object({ phone, name: z.string().trim().min(2).max(60), password: z.string().min(8).max(200), role: z.enum(["customer", "rider"]) })), async (req, res) => {
    const { password, ...rest } = req.body;
    const user = { _id: randomBytes(8).toString("hex"), ...rest, hash: await hash(password) };
    await users.insertOne(user).catch((e) => { throw e.code === 11000 ? refused("This phone is taken") : e; });
    if (user.role === "rider") await db.collection("riders").insertOne({ _id: user._id, name: user.name, online: false, carrying: 0, cash: 0 });
    res.status(201).json({ token: await auth.sign(user) });
  });
  routes.post("/login", body(z.object({ phone, password: z.string() })), async (req, res) => {
    const user = await users.findOne({ phone: req.body.phone });
    if (!(await matches(req.body.password, user?.hash ?? nobody)) || !user) throw new Problem(401, "Phone or password is wrong");
    res.json({ token: await auth.sign(user), role: user.role, name: user.name });
  });
  return routes;
}
