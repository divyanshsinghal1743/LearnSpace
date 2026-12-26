import { auth } from "./auth"

export const adminEmail = (process.env.ADMIN_EMAIL || "devanshgarg112@gmail.com").toLowerCase()
export const isAdmin = (user) => user?.email?.toLowerCase() === adminEmail

export async function requireAdmin(requestHeaders) {
  const session = await auth.api.getSession({ headers: requestHeaders })
  return isAdmin(session?.user) ? session.user : null
}
