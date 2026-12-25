import { describe, expect, it, vi } from "vitest";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import {
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Mentions,
  Radio,
  Rate,
  Select,
  Slider,
  Switch,
  TimePicker,
  Transfer,
  TreeSelect,
  Upload,
  useForm,
  useWatch,
} from "@sui";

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

describe("Form Integration", () => {
  it("integrates all form controls with initialValues, useWatch, validation, submit, and reset", async () => {
    const onFinish = vi.fn();
    const onFinishFailed = vi.fn();
    let watchedName: (() => unknown) | undefined;
    let formRef!: ReturnType<typeof useForm>[0];

    const app = mount(() => {
      const [form] = useForm();
      formRef = form;
      watchedName = useWatch("username", form);

      return (
        <Form
          form={form}
          name="profile"
          initialValues={{
            username: "neo",
            age: 28,
            role: "admin",
            active: true,
            tags: ["fe"],
            gender: "m",
            score: 40,
            rating: 4,
            color: "#1677ff",
          }}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <Form.Item name="username" label="Username" rules={[{ required: true, min: 3 }]}>
            <Input />
          </Form.Item>
          <Form.Item name="age" label="Age" rules={[{ type: "number", min: 18 }]}>
            <InputNumber />
          </Form.Item>
          <Form.Item name="role" label="Role">
            <Select
              options={[
                { value: "admin", label: "Admin" },
                { value: "user", label: "User" },
              ]}
            />
          </Form.Item>
          <Form.Item name="active" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="tags" label="Tags">
            <Checkbox.Group options={["fe", "be"]} />
          </Form.Item>
          <Form.Item name="gender" label="Gender">
            <Radio.Group options={["m", "f"]} />
          </Form.Item>
          <Form.Item name="score" label="Score">
            <Slider />
          </Form.Item>
          <Form.Item name="rating" label="Rating">
            <Rate />
          </Form.Item>
          <Form.Item name="color" label="Color">
            <ColorPicker />
          </Form.Item>
          <button type="submit">Submit</button>
        </Form>
      );
    });

    expect(watchedName!()).toBe("neo");
    const userInput = app.container.querySelector("#profile_username") as HTMLInputElement;
    expect(userInput.value).toBe("neo");

    // Trigger validation failure with short username
    userInput.value = "a";
    userInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    expect(watchedName!()).toBe("a");

    (app.container.querySelector("form") as HTMLFormElement).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    await new Promise((r) => setTimeout(r, 20));
    flush();
    expect(onFinishFailed).toHaveBeenCalledTimes(1);
    expect(app.container.querySelector('[role="alert"]')).toBeTruthy();

    // Fix value and submit
    userInput.value = "trinity";
    userInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    (app.container.querySelector("form") as HTMLFormElement).dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
    await new Promise((r) => setTimeout(r, 20));
    flush();
    expect(onFinish).toHaveBeenCalledWith(
      expect.objectContaining({
        username: "trinity",
        age: 28,
        role: "admin",
        active: true,
        tags: ["fe"],
        gender: "m",
        score: 40,
        rating: 4,
        color: "#1677ff",
      })
    );

    // Reset restores initialValues
    formRef.resetFields();
    flush();
    expect(watchedName!()).toBe("neo");
    expect(userInput.value).toBe("neo");
    app.dispose();
  });

  it("supports Form.List dynamic add, remove, and move", () => {
    let formRef!: ReturnType<typeof useForm>[0];
    let ops!: {
      add: (v?: unknown) => void;
      remove: (i: number) => void;
      move: (a: number, b: number) => void;
    };

    const app = mount(() => {
      const [form] = useForm();
      formRef = form;
      return (
        <Form form={form} initialValues={{ items: ["a", "b"] }}>
          <Form.List name="items">
            {(fields, operation) => {
              ops = operation;
              return (
                <div class="list-wrap">
                  {fields.map((f) => (
                    <span class="list-item" data-idx={f.name}>
                      {f.name}
                    </span>
                  ))}
                </div>
              );
            }}
          </Form.List>
        </Form>
      );
    });

    ops.add("c");
    flush();
    expect(formRef.getFieldValue("items")).toEqual(["a", "b", "c"]);
    ops.move(0, 2);
    flush();
    expect(formRef.getFieldValue("items")).toEqual(["b", "c", "a"]);
    ops.remove(1);
    flush();
    expect(formRef.getFieldValue("items")).toEqual(["b", "a"]);
    app.dispose();
  });

  it("propagates Form disabled and size to child controls", () => {
    const app = mount(() => (
      <Form disabled size="large">
        <Form.Item label="Name" name="name">
          <Input />
        </Form.Item>
        <Form.Item label="Agree" name="agree">
          <Switch />
        </Form.Item>
      </Form>
    ));
    const input = app.container.querySelector("input")!;
    const sw = app.container.querySelector('[role="switch"]') as HTMLButtonElement;
    expect(input.disabled).toBe(true);
    expect(input.classList.contains("s-input-large")).toBe(true);
    expect(sw.disabled).toBe(true);
    app.dispose();
  });

  it("coordinates multiple forms via Form.Provider", async () => {
    const onFormFinish = vi.fn();
    let f1!: ReturnType<typeof useForm>[0];
    const app = mount(() => {
      const [form] = useForm();
      f1 = form;
      return (
        <Form.Provider onFormFinish={onFormFinish}>
          <Form form={form} name="loginForm" initialValues={{ user: "admin" }}>
            <Form.Item name="user">
              <Input />
            </Form.Item>
          </Form>
        </Form.Provider>
      );
    });
    f1.submit();
    await new Promise((r) => setTimeout(r, 20));
    expect(onFormFinish).toHaveBeenCalledWith(
      "loginForm",
      expect.objectContaining({ values: { user: "admin" } })
    );
    app.dispose();
  });

  it("supports nested NamePath, async validator, dependencies, render-prop child, and remaining data-entry controls", async () => {
    const onFinish = vi.fn();
    const onFinishFailed = vi.fn();
    let formRef!: ReturnType<typeof useForm>[0];

    const app = mount(() => {
      const [form] = useForm();
      formRef = form;
      return (
        <Form
          form={form}
          name="adv"
          initialValues={{
            user: { email: "taken@example.com" },
            password: "secret",
            confirm: "mismatch",
            custom: "init",
            birth: new Date(2025, 0, 15),
            alarm: new Date(2025, 0, 15, 9, 30, 0),
            region: ["cn", "bj"],
            dept: "eng",
            bio: "hi @neo",
            assigned: ["k1"],
            files: [{ uid: "1", name: "spec.pdf", status: "done" }],
          }}
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
        >
          <Form.Item
            name={["user", "email"]}
            label="Email"
            rules={[
              { required: true, type: "email" },
              {
                validator: async (_rule, value) => {
                  await Promise.resolve();
                  if (value === "taken@example.com") {
                    throw new Error("Email already taken");
                  }
                },
              },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="password" label="Password">
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="Confirm"
            dependencies={["password"]}
            rules={[
              {
                validator: (_rule, value) => {
                  if (value !== form.getFieldValue("password")) {
                    throw new Error("Passwords do not match");
                  }
                },
              },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item name="custom" label="Custom">
            {(control) => (
              <input
                id={control.id}
                data-status={control.status}
                value={String(control.value ?? "")}
                onInput={(e) => control.onChange(e.currentTarget.value)}
              />
            )}
          </Form.Item>
          <Form.Item name="birth" label="Birth">
            <DatePicker />
          </Form.Item>
          <Form.Item name="alarm" label="Alarm">
            <TimePicker />
          </Form.Item>
          <Form.Item name="region" label="Region">
            <Cascader
              options={[
                { value: "cn", label: "CN", children: [{ value: "bj", label: "Beijing" }] },
              ]}
            />
          </Form.Item>
          <Form.Item name="dept" label="Dept">
            <TreeSelect treeData={[{ key: "eng", value: "eng", title: "Engineering" }]} />
          </Form.Item>
          <Form.Item name="bio" label="Bio">
            <Mentions options={[{ value: "neo", label: "Neo" }]} />
          </Form.Item>
          <Form.Item name="assigned" label="Assigned">
            <Transfer
              dataSource={[
                { key: "k1", title: "Item 1" },
                { key: "k2", title: "Item 2" },
              ]}
            />
          </Form.Item>
          <Form.Item name="files" label="Files" valuePropName="fileList">
            <Upload>
              <button type="button">Upload</button>
            </Upload>
          </Form.Item>
        </Form>
      );
    });

    // Nested email input + render-prop input bound accurately
    const emailInput = app.container.querySelector("#adv_user_email") as HTMLInputElement;
    const customInput = app.container.querySelector("#adv_custom") as HTMLInputElement;
    expect(emailInput.value).toBe("taken@example.com");
    expect(customInput.value).toBe("init");

    // 1st submit fails both async email validator and password confirmation mismatch
    formRef.submit();
    await new Promise((r) => setTimeout(r, 30));
    flush();
    expect(onFinishFailed).toHaveBeenCalledTimes(1);
    expect(formRef.getFieldError(["user", "email"])).toContain("Email already taken");
    expect(formRef.getFieldError("confirm")).toContain("Passwords do not match");

    // Change password to match confirm via setFieldValue -> dependency re-validates after touching confirm
    const confirmInput = app.container.querySelector("#adv_confirm") as HTMLInputElement;
    confirmInput.value = "secret";
    confirmInput.dispatchEvent(new Event("input", { bubbles: true }));
    // Update nested email & render-prop field
    emailInput.value = "trinity@example.com";
    emailInput.dispatchEvent(new Event("input", { bubbles: true }));
    customInput.value = "updated";
    customInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    await new Promise((r) => setTimeout(r, 30));
    flush();

    // Verify render-prop child node stayed mounted (not torn down)
    expect(app.container.querySelector("#adv_custom")).toBe(customInput);
    expect(customInput.value).toBe("updated");

    // Confirm field error cleared and dependency triggers re-validation when password changes
    const passInput = app.container.querySelector("#adv_password") as HTMLInputElement;
    passInput.value = "different";
    passInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    await new Promise((r) => setTimeout(r, 30));
    flush();
    expect(formRef.getFieldError("confirm")).toContain("Passwords do not match");

    // Fix password to match confirm and submit successfully
    passInput.value = "secret";
    passInput.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    formRef.submit();
    await new Promise((r) => setTimeout(r, 30));
    flush();
    expect(onFinish).toHaveBeenCalledTimes(1);
    const submitted = onFinish.mock.calls[0][0] as Record<string, unknown>;
    expect((submitted.user as Record<string, unknown>).email).toBe("trinity@example.com");
    expect(submitted.custom).toBe("updated");
    expect(submitted.dept).toBe("eng");
    expect(submitted.region).toEqual(["cn", "bj"]);
    expect(submitted.assigned).toEqual(["k1"]);
    expect(submitted.bio).toBe("hi @neo");
    expect((submitted.files as Array<{ name: string }>)[0].name).toBe("spec.pdf");
    app.dispose();
  });
});
