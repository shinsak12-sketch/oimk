import { MeProvider } from "@/components/MeProvider";
import { TabBar } from "@/components/TabBar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MeProvider>{children}</MeProvider>
      <TabBar />
    </>
  );
}
