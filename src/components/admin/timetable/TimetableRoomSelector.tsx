import React from "react";
import { FormSelect } from "@/components/admin/common";
import {
  getBlockLabel,
  type BlockOption,
  type RoomAvailabilityResult,
} from "./timetableAvailability";

interface TimetableRoomSelectorProps {
  blockOptions: BlockOption[];
  selectedBlock: string;
  onBlockChange: (block: string) => void;
  roomId: string;
  onRoomChange: (roomId: string) => void;
  availability: RoomAvailabilityResult;
  hasValidSchedule: boolean;
  isLoadingAvailability: boolean;
  disabled: boolean;
}

const TimetableRoomSelector: React.FC<TimetableRoomSelectorProps> = ({
  blockOptions,
  selectedBlock,
  onBlockChange,
  roomId,
  onRoomChange,
  availability,
  hasValidSchedule,
  isLoadingAvailability,
  disabled,
}) => {
  const { blockRooms, availableRooms, occupiedInBlockCount } = availability;

  const roomOptions = availableRooms.map((r) => ({
    value: String(r.id),
    label: r.capacity ? `${r.name} (Cap: ${r.capacity})` : r.name,
  }));

  const roomDisabled =
    disabled ||
    isLoadingAvailability ||
    !selectedBlock ||
    !hasValidSchedule ||
    availableRooms.length === 0;

  const roomEmptyLabel = !selectedBlock
    ? "Select Block first"
    : !hasValidSchedule
      ? "Set valid day and time first"
      : isLoadingAvailability
        ? "Checking availability..."
        : availableRooms.length === 0
          ? "No available rooms"
          : "Select room";

  const blockLabel = getBlockLabel(selectedBlock);
  const availNoun = availableRooms.length === 1 ? "room" : "rooms";

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormSelect
          label="Block / Building"
          required
          value={selectedBlock}
          onChange={onBlockChange}
          options={blockOptions}
          emptyOptionLabel={blockOptions.length === 0 ? "No rooms available" : "Select Block"}
          disabled={disabled || blockOptions.length === 0}
        />
        <FormSelect
          label="Room"
          required
          value={roomId}
          onChange={onRoomChange}
          options={roomOptions}
          emptyOptionLabel={roomEmptyLabel}
          disabled={roomDisabled}
        />
      </div>

      {selectedBlock && hasValidSchedule && (
        isLoadingAvailability ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Checking room availability for this time slot...
          </p>
        ) : availableRooms.length === 0 ? (
          <div className="rounded-lg border border-warning-200 bg-warning-50 px-3 py-2 text-xs text-warning-700 dark:border-warning-500/20 dark:bg-warning-500/10 dark:text-warning-400">
            {blockRooms.length === 0
              ? `No rooms found in ${blockLabel}. Choose another block.`
              : "All rooms in this block are occupied during this time. Choose another block or time."}
          </div>
        ) : (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {availableRooms.length} available {availNoun} in {blockLabel}
            {occupiedInBlockCount > 0
              ? ` (${occupiedInBlockCount} occupied at this time hidden)`
              : ""}
          </p>
        )
      )}
    </div>
  );
};

export default TimetableRoomSelector;
