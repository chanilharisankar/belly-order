export default async function TablePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Table {id}</h1>
      <p className="mt-2 text-gray-500">Order management for this table will appear here.</p>
    </div>
  );
}
