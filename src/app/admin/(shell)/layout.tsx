import {
  AdminBottomNav,
  AdminSidebar,
  AdminTopBar,
} from "@/components/admin/admin-nav";
import { CurrentUserProvider } from "@/components/shared/current-user";
import { getCurrentUser } from "@/lib/current-user";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <CurrentUserProvider user={getCurrentUser()}>
      <div className="flex min-h-svh bg-page text-ink">
        <AdminSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopBar />
          <div className="flex-1 pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
            {children}
          </div>
        </div>
        <AdminBottomNav />
      </div>
    </CurrentUserProvider>
  );
}
