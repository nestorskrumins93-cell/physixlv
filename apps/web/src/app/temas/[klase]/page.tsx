import { NodarbibasSaraksts } from '@/components/nodarbibas/NodarbibasSaraksts';

export default async function KlasesTemuLapa({ params }: { params: Promise<{ klase: string }> }) {
  const { klase } = await params;
  return <NodarbibasSaraksts sakumaKlase={klase} />;
}
