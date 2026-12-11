import * as z from 'zod'

export const authBaseFields = z.object({
    name: z.string().min(3, 'Le nom est trop court.'),
    email: z.email({ message: 'Email invalide.'}),
    password: z.string().min(4, 'Le mot de passe est trop court'),
    confirmPassword: z.string().min(4, 'Confirmer votre mot de passe.'),
});

export const loginSchema = authBaseFields.pick({
    email: true,
    password: true,
});

export const registerSchema = authBaseFields.refine((d) => d.password === d.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
});

export const forgotPasswordSchema = authBaseFields.pick({
    email: true,
});

export const resetPasswordSchema = authBaseFields.pick({
    password: true,
    confirmPassword: true,
}).refine((d) => d.password === d.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
})

export type loginData = z.infer<typeof loginSchema>

export type registerData = z.infer<typeof registerSchema>

export type forgotPasswordData = z.infer<typeof forgotPasswordSchema>

export type resetPasswordData = z.infer<typeof resetPasswordSchema>

