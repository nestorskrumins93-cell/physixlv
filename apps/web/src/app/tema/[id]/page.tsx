import { NodarbibaSkats } from '@/components/nodarbibas/NodarbibaSkats';

export default async function TemasSakumaLapa({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NodarbibaSkats temaId={id} sakumaSolis={0} />;
}
