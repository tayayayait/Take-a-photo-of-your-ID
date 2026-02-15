import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import ReviewScreen from "@/pages/ReviewScreen";

describe("ReviewScreen flow", () => {
  it("keeps primary CTA on '사용하기' and navigates to upload", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/review",
            state: { photo: "data:image/jpeg;base64,AAA" },
          },
        ]}
      >
        <Routes>
          <Route path="/review" element={<ReviewScreen />} />
          <Route path="/upload" element={<div>Upload Destination</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(
      () => {
        expect(screen.getByRole("button", { name: /사용하기/i })).toBeEnabled();
      },
      { timeout: 5000 },
    );

    fireEvent.click(screen.getByRole("button", { name: /사용하기/i }));

    await waitFor(() => {
      expect(screen.getByText("Upload Destination")).toBeInTheDocument();
    });
  });
});
