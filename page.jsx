import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "../lib/auth"
import { isAdmin } from "../lib/roles"
import CourseWorkspace from "../components/course-workspace"

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")
  if (isAdmin(session.user)) redirect("/admin")

  return <CourseWorkspace
    user={{
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    }}
  />
}
