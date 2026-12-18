import { Router } from "express";
import { z } from "zod";
import type { LoginUseCase } from "../../application/auth/login.use-case.js";

const loginSchema = z.object({
  usuario: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(72),
}).strict();

export function authRouter(login: LoginUseCase) {
  const router = Router();
  router.post("/auth/login", async (req, res, next) => {
    try {
      const input = loginSchema.parse(req.body);
      const result = await login.execute(input.usuario, input.password);
      if (!result) {
        res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Credenciales incorrectas" });
        return;
      }
      res.json(result);
    } catch (error) {
      next(error);
    }
  });
  return router;
}
