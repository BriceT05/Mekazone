import { Container } from "@/components/ui/Container";

export default function InstitutionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-x-clip pb-14 md:pb-20">
      <Container size="wide">{children}</Container>
    </section>
  );
}
