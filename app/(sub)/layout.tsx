import { MeProvider } from "@/components/MeProvider";
import { Toaster } from "@/components/ui";

export default function SubLayout({ children }: { children: React.ReactNode }) {
  return (
    <MeProvider>
      {children}
      <Toaster />
    </MeProvider>
  );
}
