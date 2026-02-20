export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Checkout — Table {id}</h1>
      <p className="mt-2 text-gray-500">Checkout summary will appear here.</p>
    </div>
  );
}
