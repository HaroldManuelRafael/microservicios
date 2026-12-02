import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

export function internalOnly(secret: string): RequestHandler {
  const expected = Buffer.from(secret);
  return (req, res, next) => {
    const actual = Buffer.from(req.header("x-internal-key") ?? "");
    if (
      actual.length !== expected.length ||
      !timingSafeEqual(actual, expected)
    ) {
      res.status(401).json({ message: "Servicio no autorizado" });
      return;
    }
    next();
  };
}
