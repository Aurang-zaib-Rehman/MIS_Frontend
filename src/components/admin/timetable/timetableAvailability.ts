import { useEffect, useRef, useState } from "react";
import {
  listTimetableSlots,
  type Room,
  type TimetableSlot,
} from "@/services/admin";

export const UNASSIGNED_BLOCK_KEY = "__UNASSIGNED__";
export const UNASSIGNED_BLOCK_LABEL = "Unassigned Block";

export interface BlockOption {
  value: string;
  label: string;
}

export interface RoomAvailabilityResult {
  blockRooms: Room[];
  availableRooms: Room[];
  occupiedRoomIds: Set<number>;
  occupiedInBlockCount: number;
}

const TIME_HHMM_RE = /^\d{2}:\d{2}$/;

export function isValidTimeRange(startTime: string, endTime: string): boolean {
  return (
    TIME_HHMM_RE.test(startTime) &&
    TIME_HHMM_RE.test(endTime) &&
    endTime > startTime
  );
}

export function getRoomBlockKey(room: Room): string {
  const trimmed = (room.building ?? "").trim();
  return trimmed ? trimmed : UNASSIGNED_BLOCK_KEY;
}

export function getBlockLabel(blockKey: string): string {
  return blockKey === UNASSIGNED_BLOCK_KEY ? UNASSIGNED_BLOCK_LABEL : blockKey;
}

export function getBlockOptions(rooms: Room[]): BlockOption[] {
  const unique = new Map<string, string>();
  let hasUnassigned = false;

  for (const room of rooms) {
    const trimmed = (room.building ?? "").trim();
    if (!trimmed) {
      hasUnassigned = true;
    } else {
      const key = trimmed.toLowerCase();
      if (!unique.has(key)) unique.set(key, trimmed);
    }
  }

  const sorted: BlockOption[] = Array.from(unique.values())
    .sort((a, b) => a.localeCompare(b))
    .map((block) => ({ value: block, label: block }));

  if (hasUnassigned) {
    sorted.push({ value: UNASSIGNED_BLOCK_KEY, label: UNASSIGNED_BLOCK_LABEL });
  }

  return sorted;
}

export function computeRoomAvailability(params: {
  rooms: Room[];
  slots: TimetableSlot[];
  selectedBlock: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  sessionId?: number;
  editingSlotId?: number | null;
}): RoomAvailabilityResult {
  const {
    rooms,
    slots,
    selectedBlock,
    dayOfWeek,
    startTime,
    endTime,
    sessionId,
    editingSlotId,
  } = params;

  const occupiedRoomIds = new Set<number>();

  if (dayOfWeek >= 1 && dayOfWeek <= 7 && isValidTimeRange(startTime, endTime)) {
    for (const slot of slots) {
      if (!slot.isActive) continue;
      if (editingSlotId && slot.id === editingSlotId) continue;
      if (sessionId && slot.session.id !== sessionId) continue;
      if (slot.dayOfWeek !== dayOfWeek) continue;
      if (slot.startTime < endTime && slot.endTime > startTime) {
        occupiedRoomIds.add(slot.room.id);
      }
    }
  }

  const blockRooms = !selectedBlock
    ? []
    : rooms
        .filter((room) => {
          const building = (room.building ?? "").trim();
          if (selectedBlock === UNASSIGNED_BLOCK_KEY) return building === "";
          return building.toLowerCase() === selectedBlock.trim().toLowerCase();
        })
        .sort((a, b) => a.name.localeCompare(b.name));

  const availableRooms = blockRooms.filter((r) => !occupiedRoomIds.has(r.id));

  return {
    blockRooms,
    availableRooms,
    occupiedRoomIds,
    occupiedInBlockCount: blockRooms.length - availableRooms.length,
  };
}

export function useDayTimetableSlots(
  isOpen: boolean,
  sessionId: number | undefined,
  dayOfWeek: number,
  fallbackSlots: TimetableSlot[],
) {
  const [slots, setSlots] = useState<TimetableSlot[]>(fallbackSlots);
  const [isLoading, setIsLoading] = useState(false);
  const fallbackRef = useRef(fallbackSlots);

  useEffect(() => {
    fallbackRef.current = fallbackSlots;
  }, [fallbackSlots]);

  useEffect(() => {
    if (!isOpen || dayOfWeek < 1 || dayOfWeek > 7) return;
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      try {
        const first = await listTimetableSlots({
          sessionId,
          dayOfWeek,
          active: true,
          page: 1,
          limit: 100,
        });
        let all = first.data;
        if (first.pagination.totalPages > 1) {
          const rest = await Promise.all(
            Array.from({ length: first.pagination.totalPages - 1 }, (_, i) =>
              listTimetableSlots({
                sessionId,
                dayOfWeek,
                active: true,
                page: i + 2,
                limit: 100,
              }),
            ),
          );
          all = [...all, ...rest.flatMap((r) => r.data)];
        }
        if (active) setSlots(all);
      } catch {
        if (active) setSlots(fallbackRef.current);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [isOpen, sessionId, dayOfWeek]);

  return { slots, isLoading };
}
