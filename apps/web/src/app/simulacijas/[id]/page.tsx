import { SimulacijaSkats } from '@/components/simulacijas/SimulacijaSkats';

export default async function KonkretaSimulacijaLapa({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SimulacijaSkats id={id} />;
}
