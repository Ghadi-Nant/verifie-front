import { z } from "zod";

export const keySchema = z.object({
  expiresInDays: z
    .number()
    .int("La durée doit être un nombre entier.")
    .min(1, "La durée doit être d'au moins 1 jour.")
    .optional(),
    
  customAmount: z.boolean().optional(),
  
  quantity: z
    .number()
    .int("Le nombre doit être un entier.")
    .min(1, "Vous devez générer au moins 1 clé.")
    .max(500, "Le maximum est de 500 clés par lot.")
    .optional(),
})
.refine((data) => {
  if (data.customAmount === true) {
    return data.quantity !== undefined && data.quantity > 0;
  }
  return true;
}, {
  message: "Veuillez préciser le nombre de clés à générer.",
  path: ["quantity"],
});

export type keyData = z.infer<typeof keySchema>;