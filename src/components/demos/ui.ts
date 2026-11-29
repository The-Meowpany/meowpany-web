// Small helpers shared by the demos: safe HTML from templates (anything typed by the visitor is
// escaped), money in the visitor's language, and a tiny event hub so the customer view and the
// business panel of a demo stay in sync.

export const esc = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Builds elements from trusted markup; interpolate visitor text through esc(). */
export function html(markup: string): DocumentFragment {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  return template.content;
}

export const moneyFormat = (locale: string) => {
  const format = new Intl.NumberFormat(locale, { style: "currency", currency: "UYU", maximumFractionDigits: 0 });
  return (n: number) => format.format(n);
};

/** Switches between the views of a demo (customer / business) with the tab bar. */
export function tabs(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-tab]")];
  const show = (name: string) => {
    // A dialog belongs to the view it was opened in.
    root.querySelector("[data-modal-host]")?.replaceChildren();
    buttons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
    root.querySelectorAll<HTMLElement>("[data-view]").forEach((v) => (v.hidden = v.dataset.view !== name));
  };
  buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.tab!)));
  return show;
}

/** A brief notice in the corner of the demo, e.g. "New order received". */
export function toast(root: HTMLElement, message: string) {
  const box = root.querySelector<HTMLElement>("[data-toasts]");
  if (!box) return;
  const item = document.createElement("p");
  item.className = "demo-toast";
  item.textContent = message;
  box.append(item);
  setTimeout(() => item.remove(), 3600);
}
