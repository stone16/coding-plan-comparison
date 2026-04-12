import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the SSR landing page structure", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: "国内 AI Coding Plan 全量对比",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("最近复核 2026-04-11 · 当前收录 6 个套餐")).toBeInTheDocument();
    expect(screen.getByText("性价比推荐")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "厂商" })).toBeInTheDocument();
    expect(
      screen.getByText(/数据来源：README 内嵌套餐清单、公开套餐页与开发者社区反馈/),
    ).toBeInTheDocument();
  });
});
