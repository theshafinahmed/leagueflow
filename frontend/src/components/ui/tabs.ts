import { cx } from "@/utils/cx";

export interface TabItem {
  id: string;
  label: string;
  content: HTMLElement;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  className?: string;
}

export function createTabs({ items, defaultTabId, className }: TabsProps): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.className = cx("flex flex-col gap-4", className);

  const tabList = document.createElement("div");
  tabList.setAttribute("role", "tablist");
  tabList.className = "flex flex-wrap gap-2 border-b-2 border-ink pb-3";

  const panel = document.createElement("div");
  panel.setAttribute("role", "tabpanel");

  const buttons = new Map<string, HTMLButtonElement>();
  let activeId = defaultTabId ?? items[0]?.id;

  function renderPanel(): void {
    panel.replaceChildren();
    const active = items.find((item) => item.id === activeId);
    if (active) panel.append(active.content);
  }

  function setActive(id: string): void {
    activeId = id;
    for (const [tabId, button] of buttons) {
      const isActive = tabId === id;
      button.setAttribute("aria-selected", String(isActive));
      button.className = cx(
        "rounded-md border-2 border-ink px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors duration-150 ease-out",
        isActive ? "bg-ink text-background" : "bg-surface text-ink hover:bg-ink/5",
      );
    }
    renderPanel();
  }

  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "tab");
    button.id = `tab-${item.id}`;
    button.setAttribute("aria-controls", `panel-${item.id}`);
    button.textContent = item.label;
    button.addEventListener("click", () => setActive(item.id));
    buttons.set(item.id, button);
    tabList.append(button);
  });

  wrapper.append(tabList, panel);
  if (activeId) setActive(activeId);

  return wrapper;
}
