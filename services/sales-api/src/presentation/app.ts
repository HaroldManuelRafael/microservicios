import express from "express";
import { z } from "zod";
import { SalesError } from "../domain/order.js";
import type { OrderCases } from "../application/orders.js";
const create = z.object({
  documento: z.string().min(6),
  requestId: z.string().min(3),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        cantidad: z.number().int().positive(),
      }),
    )
    .min(1),
});
export function makeApp(cases: OrderCases) {
  const app = express();
  app.use(express.json());
  app.disable("x-powered-by");
  const route =
    (fn: (req: express.Request) => Promise<unknown> | unknown, status = 200) =>
    (req: express.Request, res: express.Response) => {
      Promise.resolve()
        .then(() => fn(req))
        .then((x) => res.status(status).json(x))
        .catch((e) => {
          if (e instanceof z.ZodError)
            return res
              .status(422)
              .json({ message: "Datos inválidos", errors: e.issues });
          if (e instanceof SalesError)
            return res.status(e.status).json({ message: e.message });
          console.error(e);
          return res.status(503).json({ message: "Servicio no disponible" });
        });
    };
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.get(
    "/api/ventas/pedidos",
    route(() => cases.list()),
  );
  app.post(
    "/api/ventas/pedidos",
    route((req) => cases.create(create.parse(req.body)), 201),
  );
  app.get(
    "/api/ventas/pedidos/:id",
    route((req) => cases.get(String(req.params.id))),
  );
  return app;
}
