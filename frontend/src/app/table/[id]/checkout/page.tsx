export default function CheckoutPage({ params }: { params: { id: string } }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Checkout — Table {params.id}</h1>
      <p className="mt-2 text-gray-500">Checkout summary will appear here.</p>
    </div>
  );
}
