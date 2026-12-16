import React, { useEffect, useMemo, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { useModal } from "@/hooks/useModal";
import {
  AdminDataTable,
  FormSelect,
  type AdminTableColumn,
} from "@/components/admin/common";
import RoomFormModal from "@/components/admin/rooms/RoomFormModal";
import { BoxCubeIcon, PencilIcon, PlusIcon } from "@/icons";
import { getApiErrorMessage, listRooms, type Room } from "@/services/admin";

const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlock, setSelectedBlock] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  const roomModal = useModal();
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  useEffect(() => {
    let active = true;
    listRooms()
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((err: unknown) => {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load rooms."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const blockOptions = useMemo(() => {
    const unique = new Map<string, string>();
    let hasUnassigned = false;
    for (const r of rooms) {
      const trimmed = (r.building ?? "").trim();
      if (!trimmed) {
        hasUnassigned = true;
      } else {
        const key = trimmed.toLowerCase();
        if (!unique.has(key)) unique.set(key, trimmed);
      }
    }
    const sorted = Array.from(unique.values())
      .sort((a, b) => a.localeCompare(b))
      .map((b) => ({ value: b, label: b }));
    if (hasUnassigned) {
      sorted.push({ value: "__UNASSIGNED__", label: "Unassigned Block" });
    }
    return sorted;
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const blockTarget = selectedBlock.trim().toLowerCase();

    return rooms.filter((r) => {
      const building = (r.building ?? "").trim();
      if (selectedBlock === "__UNASSIGNED__") {
        if (building !== "") return false;
      } else if (blockTarget && building.toLowerCase() !== blockTarget) {
        return false;
      }

      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        building.toLowerCase().includes(q) ||
        (r.capacity !== null && String(r.capacity).includes(q))
      );
    });
  }, [rooms, searchQuery, selectedBlock]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedBlock);

  const totalCapacity = useMemo(
    () => rooms.reduce((sum, r) => sum + (r.capacity ?? 0), 0),
    [rooms],
  );

  const columns: AdminTableColumn<Room>[] = [
    {
      key: "name",
      header: "Room Name",
      render: (r) => (
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {r.name}
        </span>
      ),
    },
    {
      key: "building",
      header: "Block / Building",
      render: (r) => (
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {r.building || "-"}
        </span>
      ),
    },
    {
      key: "capacity",
      header: "Capacity",
      render: (r) =>
        r.capacity !== null ? (
          <Badge size="sm" color="info">
            {r.capacity} seats
          </Badge>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      render: (r) => (
        <Button
          size="sm"
          variant="outline"
          startIcon={<PencilIcon className="size-3.5" />}
          onClick={() => {
            setEditingRoom(r);
            roomModal.openModal();
          }}
          className="py-1.5! px-3! text-xs!"
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageMeta title="Rooms | Madrassa MIS" description="Manage classrooms and study halls." />
      <PageBreadcrumb pageTitle="Rooms & Halls" />

      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-theme-xs font-medium uppercase text-gray-500 dark:text-gray-400">
              Total Rooms
            </p>
            <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {rooms.length}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <p className="text-theme-xs font-medium uppercase text-gray-500 dark:text-gray-400">
              Total Capacity
            </p>
            <p className="mt-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {totalCapacity > 0 ? totalCapacity.toLocaleString() : "-"}
            </p>
          </div>
        </div>

        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Classrooms & Halls" desc="Rooms available for timetabling.">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="w-full sm:max-w-xs">
                <SecureInput
                  preset="plainText"
                  maxLength={100}
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                  placeholder="Search room name or number..."
                  aria-label="Search rooms"
                  validateOnBlur={false}
                />
              </div>
              <div className="w-full sm:w-52">
                <FormSelect
                  ariaLabel="Filter by block"
                  value={selectedBlock}
                  onChange={setSelectedBlock}
                  options={blockOptions}
                  emptyOptionLabel="All Blocks"
                />
              </div>
              {hasActiveFilters && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedBlock("");
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
            <Button
              size="sm"
              startIcon={<PlusIcon className="size-4" />}
              onClick={() => {
                setEditingRoom(null);
                roomModal.openModal();
              }}
            >
              Add Room
            </Button>
          </div>

          <AdminDataTable
            columns={columns}
            rows={filteredRooms}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            loadingText="Loading rooms..."
            emptyIcon={<BoxCubeIcon className="size-8" />}
            emptyTitle={rooms.length === 0 ? "No rooms added" : "No matching rooms"}
            emptyDescription={
              rooms.length === 0
                ? "Add a room to use in timetables."
                : "Try adjusting your search or block filter."
            }
          />
        </ComponentCard>
      </div>

      <RoomFormModal
        key={`${roomModal.isOpen ? "open" : "closed"}-${editingRoom?.id ?? "new"}`}
        isOpen={roomModal.isOpen}
        onClose={roomModal.closeModal}
        editingRoom={editingRoom}
        onSaved={(msg) => {
          setPageSuccess(msg);
          setRefreshTick((t) => t + 1);
        }}
      />
    </div>
  );
};

export default RoomsPage;
