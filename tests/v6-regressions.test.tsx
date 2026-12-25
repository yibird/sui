import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import {
  Avatar,
  Button,
  Calendar,
  Checkbox,
  ConfigProvider,
  Drawer,
  Form,
  Image,
  Input,
  message,
  Rate,
  Select,
  Switch,
  Table,
  Tag,
  Tour,
  Transfer,
  useForm,
  useWatch,
  zhCN,
} from "@sui";
import { SuiColor } from "_utils/index";

function mount(fn: () => unknown) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const dispose = render(fn as never, container);
  flush();
  return {
    container,
    dispose: () => {
      dispose();
      container.remove();
    },
  };
}

describe("Ant Design v6 & QA Regression Fixes", () => {
  it("Form seeds initialValues synchronously for Switch/Rate/useWatch and formats zhCN label errors", async () => {
    let watchedUser!: () => unknown;
    let formRef!: ReturnType<typeof useForm>[0];
    const app = mount(() => {
      const [form] = useForm();
      formRef = form;
      watchedUser = useWatch("username", form);
      return (
        <ConfigProvider locale={zhCN}>
          <Form form={form} initialValues={{ username: "sui", active: true, rating: 4 }}>
            <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="active" label="启用" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="rating" label="评分">
              <Rate />
            </Form.Item>
          </Form>
        </ConfigProvider>
      );
    });

    expect(watchedUser()).toBe("sui");
    expect(app.container.querySelector(".s-switch")?.getAttribute("aria-checked")).toBe("true");
    const filledStars = app.container.querySelectorAll(".s-rate-star-full");
    expect(filledStars.length).toBe(4);

    formRef.setFieldValue("username", "");
    flush();
    await expect(formRef.validateFields()).rejects.toBeTruthy();
    expect(formRef.getFieldError("username")[0]).toContain("用户名");
    app.dispose();
  });

  it("ColorPicker SuiColor preserves exact hex precision without rounding drift", () => {
    expect(new SuiColor("#1677ff").toHexString().toLowerCase()).toBe("#1677ff");
    expect(new SuiColor("#52c41a").toHexString().toLowerCase()).toBe("#52c41a");
    expect(new SuiColor("").cleared).toBe(true);
    expect(new SuiColor({ h: 360, s: 1, b: 1, a: 1 }).toHsb().h).toBe(360);
  });

  it("Checkbox Select All toggles cleanly between indeterminate, checked, and unchecked", () => {
    const app = mount(() => {
      const all = ["A", "B", "C"];
      const [selected, setSelected] = createSignal<(string | number | boolean)[]>(["A"]);
      return (
        <div>
          <Checkbox
            checked={selected().length === all.length}
            indeterminate={selected().length > 0 && selected().length < all.length}
            onChange={(e) => setSelected(e.target.checked ? [...all] : [])}
          >
            All
          </Checkbox>
          <Checkbox.Group options={all} value={selected()} onChange={setSelected} />
        </div>
      );
    });

    const inputs = app.container.querySelectorAll<HTMLInputElement>("input[type='checkbox']");
    expect(inputs[0].indeterminate).toBe(true);
    expect(inputs[0].checked).toBe(false);

    inputs[0].click();
    flush();
    expect(inputs[0].indeterminate).toBe(false);
    expect(inputs[0].checked).toBe(true);
    expect(inputs[2].checked).toBe(true);

    inputs[0].click();
    flush();
    expect(inputs[0].checked).toBe(false);
    expect(inputs[1].checked).toBe(false);
    app.dispose();
  });

  it("Transfer item checkbox toggles selection once without double-toggle", () => {
    const app = mount(() => (
      <Transfer
        dataSource={[
          { key: "1", title: "Alpha" },
          { key: "2", title: "Beta" },
        ]}
      />
    ));

    const firstItemCheckbox = app.container.querySelector<HTMLInputElement>(
      ".s-transfer-list-content-item input[type='checkbox']"
    )!;
    firstItemCheckbox.click();
    flush();
    expect(firstItemCheckbox.checked).toBe(true);
    app.dispose();
  });

  it("Table FilterDropdown opens and toggles filter checkbox once", () => {
    const app = mount(() => (
      <Table
        pagination={false}
        dataSource={[
          { key: "1", name: "Alice", city: "Hangzhou" },
          { key: "2", name: "Bob", city: "Shanghai" },
        ]}
        columns={[
          { title: "Name", dataIndex: "name", key: "name" },
          {
            title: "City",
            dataIndex: "city",
            key: "city",
            filters: [
              { text: "Hangzhou", value: "Hangzhou" },
              { text: "Shanghai", value: "Shanghai" },
            ],
            onFilter: (v, rec) => rec.city === v,
          },
        ]}
      />
    ));

    const trigger = app.container.querySelector<HTMLButtonElement>(".s-table-filter-trigger")!;
    trigger.click();
    flush();
    const filterCb = document.body.querySelector<HTMLInputElement>(
      ".s-table-filter-item input[type='checkbox']"
    );
    expect(filterCb).not.toBeNull();
    filterCb!.click();
    flush();
    expect(filterCb!.checked).toBe(true);
    const okBtn = document.body.querySelector<HTMLButtonElement>(
      ".s-table-filter-btns button:last-child"
    )!;
    okBtn.click();
    flush();
    expect(app.container.querySelectorAll("tbody tr").length).toBe(1);
    app.dispose();
  });

  it("Avatar.Group propagates size and shape to child Avatars", () => {
    const app = mount(() => (
      <Avatar.Group size={48} shape="square">
        <Avatar>A</Avatar>
        <Avatar>B</Avatar>
      </Avatar.Group>
    ));
    const avatars = app.container.querySelectorAll<HTMLElement>(".s-avatar");
    expect(avatars.length).toBe(2);
    expect(avatars[0].style.width).toBe("48px");
    expect(avatars[0].classList.contains("s-avatar-square")).toBe(true);
    app.dispose();
  });

  it("Drawer supports v6 mask blur config object and aria-labelledby", () => {
    const app = mount(() => (
      <Drawer open title="Frosted" mask={{ blur: true, closable: false }}>
        Content
      </Drawer>
    ));
    const dlg = app.container.querySelector<HTMLElement>(".s-drawer");
    expect(dlg?.classList.contains("s-drawer-mask-blur")).toBe(true);
    const labelId = dlg?.getAttribute("aria-labelledby");
    expect(labelId).toBeTruthy();
    expect(app.container.querySelector(`#${labelId}`)?.textContent).toBe("Frosted");
    app.dispose();
  });

  it("Tag honors closable={false} even when closeIcon is passed", () => {
    const app = mount(() => (
      <Tag closable={false} closeIcon={<span>X</span>}>
        Locked
      </Tag>
    ));
    expect(app.container.querySelector(".s-tag-close-icon")).toBeNull();
    app.dispose();
  });

  it("Tour renders SVG evenodd mask cutout so target stays clickable when disabledInteraction is false", () => {
    const onFinish = vi.fn();
    let btnEl: HTMLButtonElement | undefined;
    const app = mount(() => (
      <div>
        <button
          ref={(el) => {
            btnEl = el;
          }}
        >
          Target
        </button>
        <Tour
          open
          onFinish={onFinish}
          steps={[{ title: "Step 1", description: "Click target", target: () => btnEl }]}
        />
      </div>
    ));
    const maskPath = document.body.querySelector(".s-tour-mask path");
    expect(maskPath?.getAttribute("fill-rule")).toBe("evenodd");
    const finishBtn = document.body.querySelector<HTMLButtonElement>(
      ".s-tour-buttons button:last-child"
    );
    finishBtn?.click();
    flush();
    expect(onFinish).toHaveBeenCalledTimes(1);
    app.dispose();
  });

  it("Image allows preview after fallback loads", () => {
    const app = mount(() => (
      <Image src="invalid://bad" fallback="data:image/svg+xml,<svg/>" alt="Fallback" />
    ));
    const img = app.container.querySelector("img")!;
    img.dispatchEvent(new Event("error"));
    flush();
    expect(app.container.querySelector(".s-image-mask")).not.toBeNull();
    app.dispose();
  });

  it("Calendar clamps Jan 31 to Feb 28 when switching month", () => {
    const onChange = vi.fn();
    const app = mount(() => (
      <Calendar fullscreen={false} defaultValue={new Date(2025, 0, 31)} onChange={onChange} />
    ));
    const selects = app.container.querySelectorAll<HTMLElement>(".s-select");
    expect(selects.length).toBe(2);
    // Open Month Select
    selects[1].click();
    flush();
    const opts = Array.from(document.body.querySelectorAll<HTMLElement>("[role='option']"));
    const feb = opts[1];
    feb?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    feb?.click();
    flush();
    expect(onChange).toHaveBeenCalled();
    const lastDate = onChange.mock.calls[onChange.mock.calls.length - 1][0] as Date;
    expect(lastDate.getMonth()).toBe(1);
    expect(lastDate.getDate()).toBe(28);
    app.dispose();
  });

  it("message keeps same DOM element when closing without remounting", async () => {
    vi.useFakeTimers();
    const close = message.info({ key: "reg-key", content: "Hello", duration: 0 });
    flush();
    const nodeBefore = document.body.querySelector(".s-message");
    expect(nodeBefore).not.toBeNull();
    close();
    flush();
    const nodeAfter = document.body.querySelector(".s-message");
    expect(nodeAfter).toBe(nodeBefore);
    expect(nodeAfter?.classList.contains("s-message-closing")).toBe(true);
    await vi.advanceTimersByTimeAsync(250);
    flush();
    vi.useRealTimers();
  });

  it("ConfigProvider sets data-motion=off and --s-mask-blur", () => {
    const app = mount(() => (
      <ConfigProvider theme={{ token: { motion: false, maskBlur: 8 } }}>
        <Select options={[{ value: "a", label: "A" }]} />
      </ConfigProvider>
    ));
    const wrapper = app.container.querySelector<HTMLElement>("[data-motion='off']");
    expect(wrapper).not.toBeNull();
    expect(wrapper?.style.getPropertyValue("--s-mask-blur")).toBe("8px");
    app.dispose();
  });

  it("Drawer sets data-entering on open and clears it after double rAF, with 0.3s ease CSS", async () => {
    vi.useFakeTimers();
    const [open, setOpen] = createSignal(false);
    const app = mount(() => (
      <Drawer open={open()} title="Animated" placement="right">
        Body
      </Drawer>
    ));

    setOpen(true);
    flush();
    const dlg = app.container.querySelector<HTMLDialogElement>(".s-drawer-dialog")!;
    expect(dlg.hasAttribute("data-entering")).toBe(true);
    expect(dlg.open).toBe(true);

    await vi.advanceTimersByTimeAsync(40);
    flush();
    expect(dlg.hasAttribute("data-entering")).toBe(false);

    setOpen(false);
    flush();
    // In happy-dom animations resolve immediately (no active Web Animations), so verify close completed
    expect(dlg.open).toBe(false);
    app.dispose();
    vi.useRealTimers();
  });

  it("Message stacks 10+ notices with newest at top (56px stride) and glides remaining upward on close", async () => {
    vi.useFakeTimers();
    message.config({ maxCount: undefined, top: 8 });
    message.destroy();
    await vi.advanceTimersByTimeAsync(250);
    flush();

    const handles = Array.from({ length: 10 }, (_, i) =>
      message.info({ key: `stack-${i}`, content: `Msg ${i}`, duration: 0 })
    );
    flush();

    const wraps = Array.from(document.body.querySelectorAll<HTMLElement>(".s-message-notice-wrap"));
    expect(wraps.length).toBe(10);
    // Newest (Msg 9) is at index 0 with y=0px; oldest (Msg 0) is at y=9*56=504px
    const newest = wraps.find((el) => el.textContent?.includes("Msg 9"))!;
    const oldest = wraps.find((el) => el.textContent?.includes("Msg 0"))!;
    expect(newest.style.getPropertyValue("--s-msg-y")).toBe("0px");
    expect(oldest.style.getPropertyValue("--s-msg-y")).toBe("504px");

    // Close newest: freezes at 0px while Msg 8 glides from 56px -> 0px
    handles[9]();
    flush();
    expect(newest.classList.contains("s-message-notice-wrap-closing")).toBe(true);
    const secondNewest = wraps.find((el) => el.textContent?.includes("Msg 8"))!;
    expect(secondNewest.style.getPropertyValue("--s-msg-y")).toBe("0px");

    message.destroy();
    await vi.advanceTimersByTimeAsync(250);
    flush();
    vi.useRealTimers();
  });

  it("Button wave uses box-shadow .s-wave halo aligned via border offset and skips text/link/disabled", async () => {
    vi.useFakeTimers();
    const app = mount(() => (
      <div>
        <Button type="primary">Primary</Button>
        <Button>Default</Button>
        <Button type="dashed">Dashed</Button>
        <Button danger>Danger</Button>
        <Button type="text">Text</Button>
        <Button type="link">Link</Button>
        <Button disabled>Disabled</Button>
        <ConfigProvider prefixCls="my">
          <Button type="primary">MyPrimary</Button>
        </ConfigProvider>
      </div>
    ));

    const buttons = Array.from(app.container.querySelectorAll<HTMLButtonElement>("button"));
    for (const btn of buttons) {
      Object.defineProperty(btn, "getBoundingClientRect", {
        configurable: true,
        value: () => ({
          x: 10,
          y: 20,
          top: 20,
          left: 10,
          right: 110,
          bottom: 52,
          width: 100,
          height: 32,
          toJSON: () => ({}),
        }),
      });
      btn.click();
    }
    flush();

    expect(buttons[0].querySelector(".s-wave.s-wave-motion-appear")).not.toBeNull();
    expect(buttons[1].querySelector(".s-wave.s-wave-motion-appear")).not.toBeNull();
    expect(buttons[2].querySelector(".s-wave.s-wave-motion-appear")).not.toBeNull();
    expect(buttons[3].querySelector(".s-wave.s-wave-motion-appear")).not.toBeNull();
    expect(buttons[4].querySelector(".s-wave")).toBeNull();
    expect(buttons[5].querySelector(".s-wave")).toBeNull();
    expect(buttons[6].querySelector(".s-wave")).toBeNull();
    expect(buttons[7].querySelector(".my-wave.my-wave-motion-appear")).not.toBeNull();

    await vi.advanceTimersByTimeAsync(20);
    expect(buttons[0].querySelector(".s-wave-motion-appear-active")).not.toBeNull();

    app.dispose();
    vi.useRealTimers();
  });

  it("moves _utils and _hooks under components/, isolates useFormItem in components/form/, and removes built-in icon", () => {
    const root = path.resolve(import.meta.dirname, "..");
    expect(fs.existsSync(path.join(root, "_utils"))).toBe(false);
    expect(fs.existsSync(path.join(root, "_hooks"))).toBe(false);
    expect(fs.existsSync(path.join(root, "components/_utils/index.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "components/_hooks/index.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "components/_hooks/useFormItem.ts"))).toBe(false);
    expect(fs.existsSync(path.join(root, "components/form/useFormItem.ts"))).toBe(true);
    expect(fs.existsSync(path.join(root, "components/icon"))).toBe(false);
  });
});
