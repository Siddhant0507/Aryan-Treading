import { EmployeeBottomNav } from "@/components/employee/employee-nav";

export default function EmployeeLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className="flex min-h-svh flex-col bg-page text-ink">
      <div className="flex-1 pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
        {children}
      </div>
      <EmployeeBottomNav />
    </div>
  );
}
