import React from "react";
import { PencilIcon, PlusIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Button from "@/components/ui/button/Button";
import { formatCurrency, type ExpenseCategoryRecord } from "@/services/admin";

interface ExpenseCategoriesCardProps {
  categories: ExpenseCategoryRecord[];
  onAdd: () => void;
  onEdit: (category: ExpenseCategoryRecord) => void;
}

const ExpenseCategoriesCard: React.FC<ExpenseCategoriesCardProps> = ({
  categories,
  onAdd,
  onEdit,
}) => (
  <ComponentCard title="Expense Categories">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap gap-2">
        {categories.length === 0 ? (
          <span className="text-sm text-gray-500">No categories created yet.</span>
        ) : (
          categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onEdit(cat)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-brand-300 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
            >
              <span>{cat.categoryName}</span>
              <span className="text-gray-400">({formatCurrency(cat.totalSpent)})</span>
              <PencilIcon className="h-3 w-3 text-gray-400" />
            </button>
          ))
        )}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        startIcon={<PlusIcon className="h-4 w-4" />}
        onClick={onAdd}
      >
        Add Category
      </Button>
    </div>
  </ComponentCard>
);

export default ExpenseCategoriesCard;
