import express from "express";
import { z } from "zod";
import { RuleError } from "../domain/models.js";
import type { PeopleCases } from "../application/people.js";
const roleColor = z.enum([
  "emerald",
  "amber",
  "blue",
  "violet",
  "rose",
  "sky",
  "teal",
  "slate",
]);
const role = z.object({
  codigo: z.string().min(2),
  nombre: z.string().min(1),
  descripcion: z.string(),
  color: roleColor,
  estado: z.enum(["ACTIVO", "INACTIVO"]),
});
const person = z.object({
  tipoDocumento: z.enum(["DNI", "CE", "RUC"]),
  documento: z.string(),
  nombre: z.string(),
  nombres: z.string().optional(),
  apellidoPaterno: z.string().optional(),
  apellidoMaterno: z.string().optional(),
  tipo: z.enum(["NATURAL", "JURIDICA"]),
  email: z.string(),
  telefono: z.string(),
  direccion: z.string().optional(),
  roles: z.array(z.string()),
});
const service = z.object({
  personaId: z.number().int().positive(),
  tipo: z.enum(["VENTA", "NOTA_CREDITO", "NOTA_DEBITO", "CONSULTA", "RECLAMO"]),
  canal: z.enum(["PRESENCIAL", "TELEFONICO", "VIRTUAL"]),
  referencia: z.string().optional(),
  monto: z.number().nonnegative().optional(),
  detalle: z.string().optional(),
});
export function makeApp(cases: PeopleCases) {
  const app = express();
  app.use(express.json());
  app.disable("x-powered-by");
  const run =
    (fn: (req: express.Request) => Promise<unknown> | unknown, code = 200) =>
    (req: express.Request, res: express.Response) => {
      Promise.resolve()
        .then(() => fn(req))
        .then((data) => res.status(code).json(data))
        .catch((e) => {
          if (e instanceof z.ZodError)
            return res
              .status(422)
              .json({ message: "Datos inválidos", errors: e.issues });
          if (e instanceof RuleError)
            return res.status(e.status).json({ message: e.message });
          console.error(e);
          return res.status(500).json({ message: "Error interno" });
        });
    };
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.get(
    "/api/personas",
    run(() => cases.listPeople()),
  );
  app.post(
    "/api/personas",
    run((req) => cases.createPerson(person.parse(req.body)), 201),
  );
  app.get(
    "/api/personas/documento/:documento",
    run((req) => cases.byDocument(String(req.params.documento))),
  );
  app.patch(
    "/api/personas/:id/roles",
    run((req) =>
      cases.changeRoles(
        Number(req.params.id),
        z.array(z.string()).parse(req.body.roles),
      ),
    ),
  );
  app.get(
    "/api/roles",
    run(() => cases.listRoles()),
  );
  app.post(
    "/api/roles",
    run((req) => cases.createRole(role.parse(req.body)), 201),
  );
  app.put(
    "/api/roles/:id",
    run((req) => cases.updateRole(Number(req.params.id), role.parse(req.body))),
  );
  app.delete(
    "/api/roles/:id",
    run(async (req) => {
      await cases.deleteRole(Number(req.params.id));
      return { ok: true };
    }),
  );
  app.get(
    "/api/atenciones",
    run(() => cases.listServices()),
  );
  app.post(
    "/api/atenciones",
    run(
      (req) =>
        cases.recordService(
          service.parse(req.body),
          String(req.header("x-demo-operator") || "DEMO"),
        ),
      201,
    ),
  );
  app.get(
    "/api/consultas/:tipo/:numero",
    run((req) =>
      cases.consult(String(req.params.tipo), String(req.params.numero)),
    ),
  );
  return app;
}
