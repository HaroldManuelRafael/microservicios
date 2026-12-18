import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { QueryFailedError } from "typeorm";
import { ApplicationError } from "../../application/shared/application-error.js";
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  if (error instanceof ZodError) {
    return res
      .status(400)
      .json({ code: "VALIDATION_ERROR", message: "Datos inválidos" });
    return;
  }
  if (error instanceof ApplicationError) {
    res
      .status(error.statusCode)
      .json({ code: error.code, message: error.message });
    return;
  }
  if (error instanceof QueryFailedError) {
    const code = (error.driverError as { code?: string }).code;
    if (code === "23505") {
      res
        .status(409)
        .json({ code: "DUPLICATE", message: "Registro duplicado" });
      return;
    }
    if (code === "23503" || code === "23514") {
      res
        .status(422)
        .json({ code: "CONSTRAINT", message: "Relación o dato inválido" });
      return;
    }
  }
  const status = (error as { status?: number } | null)?.status;
  if (status === 400 || status === 413) {
    res.status(status).json({ message: "Solicitud inválida" });
    return;
  }
  console.error(
    "Error interno",
    error instanceof Error ? error.name : "Unknown",
  );
  res.status(500).json({ code: "INTERNAL_ERROR", message: "Error interno" });
};
