import { MeProvider } from "@/components/MeProvider";
import { TabBar } from "@/components/TabBar";
import { Toaster } from "@/components/ui";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MeProvider>{children}</MeProvider>
      <Toaster />
      <TabBar />
    </>
  );
}
