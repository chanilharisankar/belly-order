export default function TablePage({ params }: { params: { id: string } }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Table {params.id}</h1>
      <p className="mt-2 text-gray-500">Order management for this table will appear here.</p>
    </div>
  );
}
