import { Container } from "@/components/ui/Container";

export default function InstitutionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="py-10 md:py-14">
      <Container>{children}</Container>
    </section>
  );
}
