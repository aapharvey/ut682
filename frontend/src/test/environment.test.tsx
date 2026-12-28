import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

// Поки компонентів немає, перевіряє саме середовище тестів. Прибрати разом з появою першого компонента.
test("React-компонент відображається в тестах", () => {
  render(<button>Зберегти</button>);
  expect(screen.getByRole("button", { name: "Зберегти" })).toBeInTheDocument();
});
