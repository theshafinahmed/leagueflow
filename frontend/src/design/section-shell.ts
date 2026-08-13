/**
 * Every showcase section shares the same heading + spacing structure.
 * Centralizing it here means each section file only builds its own content.
 */
export function createSectionHeading(title: string, description?: string): HTMLDivElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col gap-2";

  const heading = document.createElement("h2");
  heading.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  heading.textContent = title;
  wrap.append(heading);

  if (description) {
    const desc = document.createElement("p");
    desc.className = "max-w-2xl text-sm text-muted sm:text-base";
    desc.textContent = description;
    wrap.append(desc);
  }

  return wrap;
}

export function createSection(
  id: string,
  title: string,
  description: string,
  content: HTMLElement,
): HTMLElement {
  const section = document.createElement("section");
  section.id = id;
  section.className = "flex scroll-mt-24 flex-col gap-6 border-b-2 border-ink py-12 first:pt-0 last:border-b-0";
  section.append(createSectionHeading(title, description), content);
  return section;
}
