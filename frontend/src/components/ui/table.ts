import { cx } from "@/utils/cx";

export type TableAlign = "left" | "center" | "right";

export interface TableColumn {
  label: string;
  align?: TableAlign;
}

const ALIGN_CLASS: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function createTableHeaderRow(columns: TableColumn[]): HTMLTableRowElement {
  const row = document.createElement("tr");

  columns.forEach((column) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.className = cx(
      "whitespace-nowrap border-b-2 border-ink px-3 py-2 text-xs font-bold uppercase tracking-wide text-ink",
      ALIGN_CLASS[column.align ?? "left"],
    );
    th.textContent = column.label;
    row.append(th);
  });

  return row;
}

export function createTableCell(content: string | HTMLElement, align: TableAlign = "left"): HTMLTableCellElement {
  const td = document.createElement("td");
  td.className = cx("whitespace-nowrap px-3 py-2.5 text-sm text-ink", ALIGN_CLASS[align]);

  if (typeof content === "string") {
    td.textContent = content;
  } else {
    td.append(content);
  }

  return td;
}

/** Wrap in a Card at the call site, same as every other section on a page. */
export function createTable(headerRow: HTMLTableRowElement, bodyRows: HTMLTableRowElement[]): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.className = "overflow-x-auto";

  const table = document.createElement("table");
  table.className = "w-full border-collapse";

  const thead = document.createElement("thead");
  thead.append(headerRow);

  const tbody = document.createElement("tbody");
  tbody.className = "divide-y-2 divide-ink";
  bodyRows.forEach((row) => tbody.append(row));

  table.append(thead, tbody);
  wrapper.append(table);
  return wrapper;
}
