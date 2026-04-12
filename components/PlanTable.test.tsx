import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import plans from "../data/plans.json";
import { PlanTable } from "./PlanTable";

describe("PlanTable", () => {
  it("filters by vendor, budget, and latency", () => {
    render(<PlanTable plans={plans} />);

    fireEvent.change(screen.getByLabelText("厂商"), {
      target: { value: "智谱AI" },
    });
    fireEvent.change(screen.getByLabelText("预算上限"), {
      target: { value: "100" },
    });
    fireEvent.change(screen.getByLabelText("延迟档位"), {
      target: { value: "low" },
    });

    expect(screen.getByText("已显示 1 / 6 个套餐。")).toBeInTheDocument();
    expect(screen.getByText("Lite")).toBeInTheDocument();
    expect(screen.queryByText("Pro")).not.toBeInTheDocument();
  });

  it("sorts rows and shows an empty state when filters remove every plan", () => {
    const { container } = render(<PlanTable plans={plans} />);

    fireEvent.change(screen.getByLabelText("排序方式"), {
      target: { value: "requests-desc" },
    });

    const rows = container.querySelectorAll("tbody tr");
    expect(rows).toHaveLength(6);
    expect(within(rows[0] as HTMLTableRowElement).getByText("字节·方舟")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("预算上限"), {
      target: { value: "50" },
    });

    expect(
      screen.getByText("没有符合条件的套餐，请放宽预算或切换筛选条件。"),
    ).toBeInTheDocument();
    expect(screen.getByText("已显示 0 / 6 个套餐。")).toBeInTheDocument();
  });
});
