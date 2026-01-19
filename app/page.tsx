import { getDatasets } from '@/lib/data';
import ChartWrapper from '@/components/ChartWrapper';

export default async function Home() {
    const dataset = await getDatasets();

    return (
        <main className="min-h-screen">
            <ChartWrapper dataset={dataset} />
        </main>
    );
}
