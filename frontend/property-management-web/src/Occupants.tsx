type OccupantsProps = {
  properties: any[];
  defaultProperty?: string;
};

export function OccupantsWorkspace({
  properties,
  defaultProperty
}: OccupantsProps) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Occupants</h1>
      <p>Selected property: {defaultProperty}</p>
    </div>
  );
}