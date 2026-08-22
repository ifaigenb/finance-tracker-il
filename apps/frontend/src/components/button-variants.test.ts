import { buttonVariants } from "@wealthfolio/ui/components/ui/button-variants";
import { describe, expect, it } from "vitest";

describe("buttonVariants", () => {
  it("keeps the default button label legible in light and dark themes", () => {
    const classes = buttonVariants().split(" ");

    expect(classes).toEqual(
      expect.arrayContaining(["bg-primary", "text-white", "dark:text-black"]),
    );
  });
});
