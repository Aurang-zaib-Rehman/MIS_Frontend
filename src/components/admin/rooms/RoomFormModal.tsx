import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Alert from "@/components/ui/alert/Alert";
import { SecureInput } from "@/components/security";
import { validateAndSanitizeField } from "@/utils/security";
import { ModalFooter } from "@/components/admin/common";
import {
  createRoom,
  getApiErrorMessage,
  updateRoom,
  type Room,
} from "@/services/admin";

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRoom: Room | null;
  onSaved: (message: string) => void;
}

const RoomFormModal: React.FC<RoomFormModalProps> = ({
  isOpen,
  onClose,
  editingRoom,
  onSaved,
}) => {
  const [roomName, setRoomName] = useState(editingRoom?.name ?? "");
  const [capacity, setCapacity] = useState(
    editingRoom?.capacity !== null && editingRoom?.capacity !== undefined
      ? String(editingRoom.capacity)
      : "",
  );
  const [building, setBuilding] = useState(editingRoom?.building ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nameCheck = validateAndSanitizeField(roomName, {
      preset: "plainText",
      required: true,
      minLength: 1,
      maxLength: 50,
      label: "Room Name",
    });
    if (!nameCheck.valid) {
      setFormError(nameCheck.error ?? "Enter a valid room name.");
      return;
    }

    let parsedCapacity: number | null = null;
    if (capacity.trim() !== "") {
      const capCheck = validateAndSanitizeField(capacity, {
        preset: "integer",
        min: 1,
        max: 10000,
        label: "Capacity",
      });
      if (!capCheck.valid) {
        setFormError(capCheck.error ?? "Capacity must be 1 to 10000.");
        return;
      }
      parsedCapacity = Number(capCheck.sanitized);
    }

    let parsedBuilding: string | null = null;
    if (building.trim() !== "") {
      const bldCheck = validateAndSanitizeField(building, {
        preset: "plainText",
        maxLength: 100,
        label: "Building",
      });
      if (!bldCheck.valid) {
        setFormError(bldCheck.error ?? "Enter a valid building name.");
        return;
      }
      parsedBuilding = String(bldCheck.sanitized);
    }

    setIsSubmitting(true);
    try {
      const payload = {
        roomName: String(nameCheck.sanitized),
        capacity: parsedCapacity,
        building: parsedBuilding,
      };
      const res = editingRoom
        ? await updateRoom(editingRoom.id, payload)
        : await createRoom(payload);
      onClose();
      onSaved(res.message);
    } catch (err: unknown) {
      setFormError(getApiErrorMessage(err, "Failed to save room."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-lg p-6 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {editingRoom ? "Edit Room" : "Add Room"}
        </h4>

        {formError && (
          <div className="mt-4">
            <Alert variant="error" title="Validation Error" message={formError} />
          </div>
        )}

        <div className="mt-5 space-y-4">
          <SecureInput
            label="Room Name"
            preset="plainText"
            required
            minLength={1}
            maxLength={50}
            value={roomName}
            onValueChange={(val) => {
              setRoomName(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. Room 101"
            disabled={isSubmitting}
          />

          <SecureInput
            label="Capacity (Optional)"
            preset="integer"
            min={1}
            max={10000}
            value={capacity}
            onValueChange={(val) => {
              setCapacity(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. 40"
            disabled={isSubmitting}
          />

          <SecureInput
            label="Building (Optional)"
            preset="plainText"
            maxLength={100}
            value={building}
            onValueChange={(val) => {
              setBuilding(val);
              if (formError) setFormError(null);
            }}
            placeholder="e.g. Academic Block A"
            disabled={isSubmitting}
          />
        </div>

        <ModalFooter
          onCancel={onClose}
          submitLabel={editingRoom ? "Save Changes" : "Add Room"}
          isLoading={isSubmitting}
        />
      </form>
    </Modal>
  );
};

export default RoomFormModal;
