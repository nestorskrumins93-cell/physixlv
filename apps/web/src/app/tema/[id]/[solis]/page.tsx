import { NodarbibaSkats } from '@/components/nodarbibas/NodarbibaSkats';

export default async function TemasSolaLapa({ params }: { params: Promise<{ id: string; solis: string }> }) {
  const { id, solis } = await params;
  const parsed = Number.parseInt(solis, 10);
  return <NodarbibaSkats temaId={id} sakumaSolis={Number.isFinite(parsed) ? parsed : 0} />;
}
