import { z } from "zod";

export const keySchema = z.object({
  expiresInDays: z
    .number()
    .int("La durée doit être un nombre entier.")
    .min(1, "La durée doit être d'au moins 1 jour.")
    .optional(),
});

export type keyData = z.infer<typeof keySchema>;
