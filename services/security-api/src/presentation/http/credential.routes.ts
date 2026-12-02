import { Router, type RequestHandler } from "express";
import type { CreateCredentialUseCase } from "../../application/auth/create-credential.use-case.js";
import type { ChangePasswordUseCase } from "../../application/auth/change-password.use-case.js";
import type { DeleteCredentialUseCase } from "../../application/auth/delete-credential.use-case.js";
import {
  idSchema,
  createCredentialSchema,
  changePasswordSchema,
} from "./schemas.js";
export function credentialRouter(
  create: CreateCredentialUseCase,
  change: ChangePasswordUseCase,
  remove: DeleteCredentialUseCase,
  internal: RequestHandler,
) {
  const r = Router();
  r.post("/credenciales", internal, async (req, res) => {
    res
      .status(201)
      .json(await create.execute(createCredentialSchema.parse(req.body)));
  });
  r.put("/credenciales/:id", internal, async (req, res) => {
    await change.execute(
      idSchema.parse(req.params.id),
      changePasswordSchema.parse(req.body).password,
    );
    res.sendStatus(204);
  });
  r.delete("/credenciales/:id", internal, async (req, res) => {
    await remove.execute(idSchema.parse(req.params.id));
    res.sendStatus(204);
  });
  return r;
}
