import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the placeholder shell", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: "国内 AI Coding Plan 对比体验正在加载基础能力",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("占位表格")).toBeInTheDocument();
    expect(screen.getByText("基线状态已就绪")).toBeInTheDocument();
  });
});
