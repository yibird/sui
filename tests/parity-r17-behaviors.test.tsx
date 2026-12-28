import { afterEach, describe, expect, it } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { Alert, Skeleton, Spin, Typography } from "@sui";

const cleanups: Array<() => void> = [];

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  const cleanup = () => {
    dispose();
    container.remove();
  };
  cleanups.push(cleanup);
  return { container, dispose: cleanup };
}

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
});

describe("r17 Antdv Next v1.8.7 behavioral, semantic & a11y parity", () => {
  it("Alert sets data-show='true' and toggles s-alert-no-icon modifier class", () => {
    const noIcon = mount(() => <Alert title="Notice" />);
    const rootNoIcon = noIcon.container.querySelector<HTMLElement>('[role="alert"]')!;
    expect(rootNoIcon.getAttribute("data-show")).toBe("true");
    expect(rootNoIcon.classList.contains("s-alert-no-icon")).toBe(true);

    const withIcon = mount(() => <Alert title="Notice" showIcon />);
    const rootWithIcon = withIcon.container.querySelector<HTMLElement>('[role="alert"]')!;
    expect(rootWithIcon.getAttribute("data-show")).toBe("true");
    expect(rootWithIcon.classList.contains("s-alert-no-icon")).toBe(false);
  });

  it("Skeleton normalizes size='medium' and applies content semantic slot on standalone elements", () => {
    const { container } = mount(() => (
      <div>
        <Skeleton.Avatar
          size="medium"
          classes={{ content: "sk-av" }}
          styles={{ content: { width: "40px" } }}
        />
        <Skeleton.Button
          size="medium"
          classes={{ content: "sk-btn" }}
          styles={{ content: { height: "30px" } }}
        />
        <Skeleton.Input
          size="medium"
          classes={{ content: "sk-inp" }}
          styles={{ content: { width: "120px" } }}
        />
        <Skeleton.Image classes={{ content: "sk-img" }} styles={{ content: { opacity: "0.5" } }} />
        <Skeleton.Node classes={{ content: "sk-node" }} styles={{ content: { padding: "4px" } }}>
          <span>Custom</span>
        </Skeleton.Node>
      </div>
    ));

    expect(container.querySelector(".s-skeleton-avatar-medium")).toBeNull();
    expect(container.querySelector(".s-skeleton-button-medium")).toBeNull();
    expect(container.querySelector(".s-skeleton-input-medium")).toBeNull();

    expect(container.querySelector<HTMLElement>(".sk-av")?.style.width).toBe("40px");
    expect(container.querySelector<HTMLElement>(".sk-btn")?.style.height).toBe("30px");
    expect(container.querySelector<HTMLElement>(".sk-inp")?.style.width).toBe("120px");
    expect(container.querySelector<HTMLElement>(".sk-img")?.style.opacity).toBe("0.5");
    expect(container.querySelector<HTMLElement>(".sk-node")?.style.padding).toBe("4px");
  });

  it("Spin exposes aria-busy and progressbar ARIA attributes on percent ring SVG", () => {
    const { container } = mount(() => <Spin spinning percent={65} />);
    const root = container.querySelector<HTMLElement>(".s-spin")!;
    expect(root.getAttribute("role")).toBe("status");
    expect(root.getAttribute("aria-live")).toBe("polite");
    expect(root.getAttribute("aria-busy")).toBe("true");

    const svg = container.querySelector<SVGElement>(".s-spin-percent-svg")!;
    expect(svg).toBeTruthy();
    expect(svg.getAttribute("role")).toBe("progressbar");
    expect(svg.getAttribute("aria-valuemin")).toBe("0");
    expect(svg.getAttribute("aria-valuemax")).toBe("100");
    expect(svg.getAttribute("aria-valuenow")).toBe("65");
    expect(svg.getAttribute("aria-hidden")).toBeNull();
  });

  it("Typography forwards id and supports TooltipProps object in ellipsis.tooltip", () => {
    const { container } = mount(() => (
      <Typography.Text
        id="typo-sample"
        ellipsis={{ tooltip: { title: "Custom tip", placement: "bottom" } }}
      >
        Long text content
      </Typography.Text>
    ));
    const el = container.querySelector<HTMLElement>("#typo-sample")!;
    expect(el).toBeTruthy();
    expect(el.tagName.toLowerCase()).toBe("span");

    el.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    flush();
    const wrap = container.querySelector<HTMLElement>(".s-popup-trigger-wrap")!;
    wrap.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    flush();

    const tipNodes = Array.from(document.body.querySelectorAll('[role="tooltip"]'));
    expect(tipNodes.every((n) => !n.textContent?.includes("[object Object]"))).toBe(true);
  });
});
