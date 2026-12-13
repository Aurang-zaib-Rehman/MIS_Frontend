import React, { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { useModal } from "@/hooks/useModal";
import {
  AUDIENCE_BADGE,
  ConfirmDialog,
  EmptyState,
  FormSelect,
  PaginationBar,
} from "@/components/admin/common";
import AnnouncementFormModal from "@/components/admin/announcements/AnnouncementFormModal";
import { BellAltIcon, CloseLineIcon, PencilIcon, PlusIcon } from "@/icons";
import {
  expireAnnouncement,
  formatDisplayDate,
  getApiErrorMessage,
  listAnnouncements,
  type Announcement,
  type AnnouncementAudience,
  type PaginationMeta,
} from "@/services/admin";

const AUDIENCE_FILTERS = [
  { value: "All", label: "Target: All" },
  { value: "Students", label: "Target: Students" },
  { value: "Teachers", label: "Target: Teachers" },
];

const STATUS_FILTERS = [
  { value: "active", label: "Active Only" },
  { value: "expired", label: "Expired Only" },
];

const AnnouncementsPage: React.FC = () => {
  const [items, setItems] = useState<Announcement[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [audienceFilter, setAudienceFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  const formModal = useModal();
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [expiring, setExpiring] = useState<Announcement | null>(null);
  const [isExpiring, setIsExpiring] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setPageError(null);
      try {
        const res = await listAnnouncements({
          audience: (audienceFilter as AnnouncementAudience) || undefined,
          active: statusFilter ? statusFilter === "active" : undefined,
          page,
          limit: 10,
        });
        if (active) {
          setItems(res.data);
          setPagination(res.pagination);
        }
      } catch (err: unknown) {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load notices."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [audienceFilter, statusFilter, page, refreshTick]);

  const handleExpire = async () => {
    if (!expiring) return;
    setIsExpiring(true);
    setPageError(null);
    setPageSuccess(null);
    try {
      const res = await expireAnnouncement(expiring.id);
      setExpiring(null);
      setPageSuccess(res.message);
      setRefreshTick((t) => t + 1);
    } catch (err: unknown) {
      setPageError(getApiErrorMessage(err, "Failed to expire notice."));
      setExpiring(null);
    } finally {
      setIsExpiring(false);
    }
  };

  return (
    <div>
      <PageMeta title="Announcements | Madrassa MIS" description="Manage announcements." />
      <PageBreadcrumb pageTitle="Announcements" />

      <div className="space-y-6">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Notices & Announcements" desc="Publish notices for students and teachers.">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <FormSelect
                ariaLabel="Filter by audience"
                value={audienceFilter}
                onChange={(val) => {
                  setAudienceFilter(val);
                  setPage(1);
                }}
                options={AUDIENCE_FILTERS}
                emptyOptionLabel="All Audiences"
                containerClassName="w-44"
              />
              <FormSelect
                ariaLabel="Filter by status"
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val);
                  setPage(1);
                }}
                options={STATUS_FILTERS}
                emptyOptionLabel="All Statuses"
                containerClassName="w-40"
              />
            </div>

            <Button
              size="sm"
              startIcon={<PlusIcon className="size-4" />}
              onClick={() => {
                setEditing(null);
                formModal.openModal();
              }}
            >
              Publish Notice
            </Button>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              Loading announcements...
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<BellAltIcon className="size-8" />}
              title="No announcements found"
              description="Publish a notice or adjust your filters."
            />
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-start sm:justify-between dark:border-gray-800 dark:bg-white/[0.02]"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
                        {item.title}
                      </h4>
                      <Badge size="sm" color={AUDIENCE_BADGE[item.targetAudience]}>
                        {item.targetAudience}
                      </Badge>
                      <Badge size="sm" color={item.expired ? "light" : "success"}>
                        {item.expired ? "Expired" : "Active"}
                      </Badge>
                    </div>
                    <p className="whitespace-pre-line text-sm text-gray-600 dark:text-gray-300">
                      {item.content}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>Published: {formatDisplayDate(item.publishedAt)}</span>
                      <span>
                        Expires: {item.expiryDate ? formatDisplayDate(item.expiryDate) : "Never"}
                      </span>
                      {item.createdBy && <span>By: {item.createdBy}</span>}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      startIcon={<PencilIcon className="size-3.5" />}
                      onClick={() => {
                        setEditing(item);
                        formModal.openModal();
                      }}
                      className="py-1.5! px-3! text-xs!"
                    >
                      Edit
                    </Button>
                    {!item.expired && (
                      <Button
                        size="sm"
                        variant="outline"
                        startIcon={<CloseLineIcon className="size-3.5 text-error-500" />}
                        onClick={() => setExpiring(item)}
                        className="py-1.5! px-3! text-xs! text-error-600! dark:text-error-400!"
                      >
                        Expire
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <PaginationBar
            pagination={pagination}
            onPageChange={setPage}
            isLoading={isLoading}
            itemLabel="notices"
          />
        </ComponentCard>
      </div>

      <AnnouncementFormModal
        key={`${formModal.isOpen ? "open" : "closed"}-${editing?.id ?? "new"}`}
        isOpen={formModal.isOpen}
        onClose={formModal.closeModal}
        editing={editing}
        onSaved={(msg) => {
          setPageSuccess(msg);
          setRefreshTick((t) => t + 1);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(expiring)}
        onClose={() => setExpiring(null)}
        onConfirm={handleExpire}
        title="Expire Notice Now?"
        message={`Hide "${expiring?.title ?? ""}" from students and teachers immediately?`}
        confirmLabel="Expire Now"
        variant="danger"
        isLoading={isExpiring}
      />
    </div>
  );
};

export default AnnouncementsPage;
