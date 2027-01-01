import { useMemo, useState, type FormEvent } from "react";
export type RoomStatus = "Occupied" | "Vacant" | "Maintenance";

export type RoomRecord = {
  id: string;
  roomNumber: string;
  block: "A" | "B";
  type: "Single Room" | "Double Sharing" | "Triple Sharing";
  capacity: number;
  occupiedBeds: number;
  rent: number;
  status: RoomStatus;
};

export const seedRooms: RoomRecord[] = [
  {
    id: "ROOM-101",
    roomNumber: "101",
    block: "A",
    type: "Double Sharing",
    capacity: 2,
    occupiedBeds: 2,
    rent: 6500,
    status: "Occupied",
  },
  {
    id: "ROOM-102",
    roomNumber: "102",
    block: "A",
    type: "Single Room",
    capacity: 1,
    occupiedBeds: 1,
    rent: 8000,
    status: "Occupied",
  },
  {
    id: "ROOM-103",
    roomNumber: "103",
    block: "A",
    type: "Triple Sharing",
    capacity: 3,
    occupiedBeds: 3,
    rent: 4500,
    status: "Vacant",
  },
  {
    id: "ROOM-104",
    roomNumber: "104",
    block: "A",
    type: "Double Sharing",
    capacity: 2,
    occupiedBeds: 0,
    rent: 6500,
    status: "Maintenance",
  },
  {
    id: "ROOM-201",
    roomNumber: "201",
    block: "B",
    type: "Double Sharing",
    capacity: 2,
    occupiedBeds: 2,
    rent: 6500,
    status: "Occupied",
  },
  {
    id: "ROOM-202",
    roomNumber: "202",
    block: "B",
    type: "Single Room",
    capacity: 1,
    occupiedBeds: 1,
    rent: 8000,
    status: "Occupied",
  },
  {
    id: "ROOM-203",
    roomNumber: "203",
    block: "B",
    type: "Triple Sharing",
    capacity: 3,
    occupiedBeds: 3,
    rent: 4500,
    status: "Occupied",
  },
];

import { Badge, card, control, primary, type Tone } from "./ui";

type RoomsWorkspaceProps = {
  initialRooms?: RoomRecord[];
  onAddRoom?: () => void;
  onSaveRoom?: (room: RoomRecord) => void;
  onDeleteRoom?: (roomId: string) => void;
};

const roomStatusTone: Record<RoomStatus, Tone> = {
  Occupied: "teal",
  Vacant: "neutral",
  Maintenance: "amber",
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export function RoomsWorkspace({
  initialRooms = seedRooms,
  onAddRoom,
  onSaveRoom,
  onDeleteRoom,
}: RoomsWorkspaceProps) {
  const [blockFilter, setBlockFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 7;
  const [rooms, setRooms] = useState<RoomRecord[]>(initialRooms);
  const [editingRoom, setEditingRoom] = useState<RoomRecord | null>(null);
  const [editType, setEditType] = useState<RoomRecord["type"]>("Single Room");
  const [editRent, setEditRent] = useState("");
  const [editStatus, setEditStatus] = useState<RoomStatus>("Vacant");
  const [deletingRoom, setDeletingRoom] = useState<RoomRecord | null>(null);
  const filteredRooms = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return rooms.filter((room) => {
      const searchMatch =
        !normalizedQuery ||
        room.roomNumber.toLowerCase().includes(normalizedQuery) ||
        room.block.toLowerCase().includes(normalizedQuery) ||
        room.type.toLowerCase().includes(normalizedQuery);

      return (
        searchMatch &&
        (!blockFilter || room.block === blockFilter) &&
        (!statusFilter || room.status === statusFilter)
      );
    });
  }, [blockFilter, rooms, query, statusFilter]);

  const totalRooms = rooms.length;
  const totalBeds = rooms.reduce((sum, room) => sum + room.capacity, 0);
  const occupiedBeds = rooms.reduce((sum, room) => sum + room.occupiedBeds, 0);
  const vacantBeds = rooms.reduce(
    (sum, room) => sum + (room.capacity - room.occupiedBeds),
    0,
  );
  const underMaintenance = rooms.filter(
    (room) => room.status === "Maintenance",
  ).length;

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRooms = filteredRooms.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const changeBlock = (block: string) => {
    setBlockFilter(block);
    setPage(1);
  };

  const changeStatus = (status: string) => {
    setStatusFilter(status);
    setPage(1);
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const openEditRoom = (room: RoomRecord) => {
    setEditingRoom(room);
    setEditType(room.type);
    setEditRent(String(room.rent));
    setEditStatus(room.status);
  };

  const closeEditRoom = () => {
    setEditingRoom(null);
  };

  const saveEditedRoom = (event: FormEvent) => {
    event.preventDefault();

    if (!editingRoom) return;

    const rent = Number(editRent);

    if (!Number.isFinite(rent) || rent < 0) return;

    const updatedRoom: RoomRecord = {
      ...editingRoom,
      type: editType,
      rent,
      status: editStatus,
    };

    setRooms((currentRooms) =>
      currentRooms.map((room) =>
        room.id === updatedRoom.id ? updatedRoom : room,
      ),
    );

    onSaveRoom?.(updatedRoom);
    closeEditRoom();
  };

  const openDeleteConfirmation = (room: RoomRecord) => {
    if (room.status === "Occupied") return;
    setDeletingRoom(room);
  };

  const closeDeleteConfirmation = () => {
    setDeletingRoom(null);
  };

  const deleteRoom = () => {
    if (!deletingRoom) return;

    setRooms((currentRooms) =>
      currentRooms.filter((room) => room.id !== deletingRoom.id),
    );

    onDeleteRoom?.(deletingRoom.id);
    closeDeleteConfirmation();
  };
  const metrics = [
    ["Total Rooms", totalRooms],
    ["Total Beds", totalBeds],
    ["Occupied", occupiedBeds],
    ["Vacant", vacantBeds],
    ["Under Maintenance", underMaintenance],
  ] as const;

  return (
    <div className="space-y-[18px]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.045em] sm:text-[32px]">
            Room Management
          </h1>
          <p className="mt-1 text-sm text-muted">
            Monitor rooms and occupancy across all blocks.
          </p>
        </div>

        <button
          type="button"
          className={primary}
          onClick={onAddRoom}
          disabled={!onAddRoom}
        >
          + Add Room
        </button>
      </header>

      <section
        aria-label="Room summaries"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-5"
      >
        {metrics.map(([label, value]) => (
          <div key={label} className={`${card} p-4`}>
            <span className="block text-xs font-semibold tracking-wide text-muted uppercase">
              {label}
            </span>
            <div className="mt-2 text-[27px] leading-tight font-bold tabular-nums">
              {value}
            </div>

            {label === "Occupied" && (
              <p className="mt-1 text-xs text-muted">
                {totalBeds > 0
                  ? `${Math.round((occupiedBeds / totalBeds) * 100)}% occupancy`
                  : "0% occupancy"}
              </p>
            )}

            {label === "Vacant" && (
              <p className="mt-1 text-xs text-muted">
                {vacantBeds} {vacantBeds === 1 ? "bed" : "beds"} available
              </p>
            )}
          </div>
        ))}
      </section>

      <section className={`${card} p-3 sm:p-4`}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div
            role="group"
            aria-label="Room block filter"
            className="inline-flex w-fit rounded-lg border border-line bg-[#f7f8fc] p-1"
          >
            {[
              ["", "All Blocks"],
              ["A", "Block A"],
              ["B", "Block B"],
            ].map(([value, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => changeBlock(value)}
                className={`min-h-10 rounded-md px-4 text-sm font-semibold ${
                  blockFilter === value
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[520px]">
            <label className="block min-w-0 text-sm">
              <span className="sr-only">Search rooms</span>
              <input
                type="search"
                className={`${control} w-full justify-start`}
                placeholder="Search room or status..."
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
              />
            </label>

            <label className="block min-w-0 text-sm">
              <span className="sr-only">Room status</span>
              <select
                className={`${control} w-full justify-start`}
                value={statusFilter}
                onChange={(event) => changeStatus(event.target.value)}
              >
                <option value="">All Status</option>
                <option value="Occupied">Occupied</option>
                <option value="Vacant">Vacant</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className={card}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead className="bg-[#f8f9fc] text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Room</th>
                <th className="px-4 py-3 font-semibold">Block</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Occupancy</th>
                <th className="px-4 py-3 font-semibold">Rent</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visibleRooms.map((room) => (
                <tr key={room.id} className="border-t border-line">
                  <td className="px-5 py-3.5 font-semibold">
                    {room.roomNumber}
                  </td>
                  <td className="px-4 py-3.5">{room.block}</td>
                  <td className="px-4 py-3.5">{room.type}</td>
                  <td className="px-4 py-3.5">
                    {room.occupiedBeds} / {room.capacity}
                  </td>

                  <td className="px-4 py-3.5 font-semibold tabular-nums">
                    {money(room.rent)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={roomStatusTone[room.status]}>
                      {room.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        title="Edit room"
                        aria-label={`Edit room ${room.roomNumber}`}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-line hover:bg-[#f8f9fc]"
                        onClick={() => openEditRoom(room)}
                      >
                        ✏️
                      </button>

                      {(room.status === "Vacant" ||
                        room.status === "Maintenance") && (
                        <button
                          type="button"
                          title="Delete room"
                          aria-label={`Delete room ${room.roomNumber}`}
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => openDeleteConfirmation(room)}
                        >
                          🗑️
                        </button>
                      )}
                      {deletingRoom && (
                        <div
                          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
                          onClick={closeDeleteConfirmation}
                        >
                          <div
                            role="alertdialog"
                            aria-modal="true"
                            aria-labelledby="delete-room-title"
                            aria-describedby="delete-room-description"
                            className={`${card} w-full max-w-md p-5`}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
                                🗑️
                              </div>

                              <div>
                                <h2
                                  id="delete-room-title"
                                  className="text-lg font-bold text-ink"
                                >
                                  Delete Room {deletingRoom.roomNumber}?
                                </h2>

                                <p
                                  id="delete-room-description"
                                  className="mt-1 text-sm leading-6 text-muted"
                                >
                                  This room will be permanently deleted. This
                                  action cannot be undone.
                                </p>
                              </div>
                            </div>

                            <div className="mt-6 flex justify-end gap-2">
                              <button
                                type="button"
                                className="min-h-10 rounded-md border border-line px-4 text-sm font-semibold hover:bg-[#f8f9fc]"
                                onClick={closeDeleteConfirmation}
                              >
                                Cancel
                              </button>

                              <button
                                type="button"
                                className="min-h-10 rounded-md bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
                                onClick={deleteRoom}
                              >
                                Delete Room
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                      {editingRoom && (
                        <div
                          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                          onClick={closeEditRoom}
                        >
                          <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="edit-room-title"
                            className={`${card} w-full max-w-md p-5`}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h2
                                  id="edit-room-title"
                                  className="text-lg font-bold"
                                >
                                  Edit Room {editingRoom.roomNumber}
                                </h2>
                                <p className="mt-1 text-sm text-muted">
                                  Update the editable room details.
                                </p>
                              </div>

                              <button
                                type="button"
                                aria-label="Close edit room dialog"
                                className="min-h-10 min-w-10 rounded-md border border-line"
                                onClick={closeEditRoom}
                              >
                                ✕
                              </button>
                            </div>

                            <form
                              className="mt-5 space-y-4"
                              onSubmit={saveEditedRoom}
                            >
                              <label className="block text-sm font-semibold">
                                Type
                                <select
                                  className={`${control} mt-1 w-full`}
                                  value={editType}
                                  onChange={(event) =>
                                    setEditType(
                                      event.target.value as RoomRecord["type"],
                                    )
                                  }
                                >
                                  <option value="Single Room">
                                    Single Room
                                  </option>
                                  <option value="Double Sharing">
                                    Double Sharing
                                  </option>
                                  <option value="Triple Sharing">
                                    Triple Sharing
                                  </option>
                                </select>
                              </label>

                              <label className="block text-sm font-semibold">
                                Rent
                                <input
                                  type="number"
                                  min="0"
                                  className={`${control} mt-1 w-full`}
                                  value={editRent}
                                  onChange={(event) =>
                                    setEditRent(event.target.value)
                                  }
                                />
                              </label>

                              <label className="block text-sm font-semibold">
                                Status
                                <select
                                  className={`${control} mt-1 w-full`}
                                  value={editStatus}
                                  disabled={editingRoom.status === "Occupied"}
                                  onChange={(event) =>
                                    setEditStatus(
                                      event.target.value as RoomStatus,
                                    )
                                  }
                                >
                                  {editingRoom.status === "Occupied" && (
                                    <option value="Occupied">Occupied</option>
                                  )}

                                  {editingRoom.status === "Vacant" && (
                                    <>
                                      <option value="Vacant">Vacant</option>
                                      <option value="Maintenance">
                                        Maintenance
                                      </option>
                                    </>
                                  )}

                                  {editingRoom.status === "Maintenance" && (
                                    <>
                                      <option value="Maintenance">
                                        Maintenance
                                      </option>
                                      <option value="Vacant">Vacant</option>
                                    </>
                                  )}
                                </select>
                              </label>

                              {editingRoom.status === "Occupied" && (
                                <p className="text-xs text-muted">
                                  Occupied room status cannot be changed.
                                </p>
                              )}

                              <div className="flex justify-end gap-2 pt-2">
                                <button
                                  type="button"
                                  className="min-h-10 rounded-md border border-line px-4 text-sm font-semibold"
                                  onClick={closeEditRoom}
                                >
                                  Cancel
                                </button>

                                <button type="submit" className={primary}>
                                  Save Changes
                                </button>
                              </div>
                            </form>
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {visibleRooms.length === 0 && (
          <p className="border-t border-line px-5 py-5 text-sm text-muted">
            No rooms match the selected filters.
          </p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted sm:px-5">
          <span>
            Showing{" "}
            {filteredRooms.length === 0 ? 0 : (safePage - 1) * pageSize + 1} of{" "}
            {filteredRooms.length} rooms
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className={`${control} min-h-10`}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={safePage === 1}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  className={`min-h-10 min-w-10 rounded-lg px-3 text-sm font-semibold ${
                    safePage === pageNumber ? "bg-ink text-white" : control
                  }`}
                >
                  {pageNumber}
                </button>
              ),
            )}

            <button
              type="button"
              className={`${control} min-h-10`}
              onClick={() =>
                setPage((value) => Math.min(totalPages, value + 1))
              }
              disabled={safePage === totalPages}
            >
              Next
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
