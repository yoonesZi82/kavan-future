import { createMetadata } from "@/lib/seo/create-metadata"
import { UsersGrid } from "@/features/users/users-grid"
import { AdminGuard } from "@/components/guards/AdminGuard"

export const metadata = createMetadata({
  title: "کاربران",
  description:
    "مدیریت کاربران پنل آینده‌کاوان — جستجو، فیلتر وضعیت، مشاهده پلن و تاریخچه پرداخت.",
  path: "/users",
  keywords: ["کاربران", "مدیریت کاربر", "پلن", "اشتراک", "آینده‌کاوان"],
  noIndex: true,
})

export default function UsersPage() {
  return (
    <AdminGuard>
      <UsersGrid />
    </AdminGuard>
  )
}
