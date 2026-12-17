import { z } from "zod";

// Mêmes règles que registerSchema du backend (src/routes/auth.ts).
// Valider côté client = confort ; le serveur revalide = sécurité.
export const RegisterSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Au moins 3 caractères")
    .max(20, "20 caractères maximum")
    .regex(/^[a-zA-Z0-9_]+$/, "Lettres, chiffres et _ uniquement"),
  displayName: z
    .string()
    .trim()
    .min(1, "Le nom affiché est obligatoire")
    .max(40, "40 caractères maximum"),
  password: z.string().min(6, "Au moins 6 caractères"),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type RegisterErrors = Partial<Record<keyof RegisterInput, string>>;
