import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders seeded stats and recommendation cards", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: "国内 AI Coding Plan 对比体验正在加载基础能力",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("数据种子已加载")).toBeInTheDocument();
    expect(screen.getByText("性价比推荐")).toBeInTheDocument();
    expect(screen.getByText("低延迟首选")).toBeInTheDocument();
    expect(screen.getByText("稳定性推荐")).toBeInTheDocument();
  });
});
