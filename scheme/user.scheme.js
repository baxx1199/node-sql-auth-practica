import z from 'zod'

const schemeUser = z.object({
    email: z.string().email({ message: "Invalid email address" }),
    name: z.string(),
    username: z.string(),
    password: z.string().min(6)
})

export function validateUser(object) {
    return schemeUser.safeParse(object)
}

export function validateUserPartial(object) {
    return schemeUser.partial().safeParse(object)
}