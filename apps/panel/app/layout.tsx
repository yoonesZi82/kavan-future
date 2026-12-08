import { Vazirmatn } from "next/font/google"
import type { Metadata } from "next"
import "@workspace/ui/globals.css"
import { AppProviders } from "@/components/providers/app-providers"
import { SITE_DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo/site"
import { cn } from "@workspace/ui/lib/utils"

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
})

/** Fully static root metadata — avoid env reads that become runtime under Cache Components. */
export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={cn("font-sans antialiased", vazirmatn.variable)}
    >
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
