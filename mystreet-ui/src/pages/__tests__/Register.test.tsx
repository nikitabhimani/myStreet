import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import Register from "../Register";
import API from "../../api/api";
import { vi } from "vitest";

const mockNavigate = vi.fn();

vi.mock("../../api/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Register page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows validation errors for empty submission", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
  });

  it("shows validation errors for invalid values", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    await user.type(screen.getByPlaceholderText("John Doe"), "J");
    await user.type(screen.getByPlaceholderText("you@example.com"), "bad-email");
    await user.type(screen.getByPlaceholderText("Create a strong password"), "123");
    fireEvent.submit(screen.getByRole("button", { name: /create account/i }).closest("form")!);

    expect(screen.getByText("Name must be at least 2 characters")).toBeInTheDocument();
    expect(screen.getByText("Invalid email format")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 6 characters")).toBeInTheDocument();
    expect(API.post).not.toHaveBeenCalled();
  });

  it("submits registration and redirects to login on success", async () => {
    const user = userEvent.setup();
    vi.mocked(API.post).mockResolvedValue({ data: {} });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    await user.type(screen.getByPlaceholderText("John Doe"), "John Doe");
    await user.type(screen.getByPlaceholderText("you@example.com"), "john@mystreet.com");
    await user.type(screen.getByPlaceholderText("Create a strong password"), "secret123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() =>
      expect(API.post).toHaveBeenCalledWith("/api/auth/signup", {
        name: "John Doe",
        email: "john@mystreet.com",
        password: "secret123",
      }),
    );
    expect(toast.success).toHaveBeenCalledWith("Registration successful");
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("shows error toast when registration fails", async () => {
    const user = userEvent.setup();
    vi.mocked(API.post).mockRejectedValue({
      response: {
        data: {
          message: "Email already registered",
        },
      },
    });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    await user.type(screen.getByPlaceholderText("John Doe"), "John Doe");
    await user.type(screen.getByPlaceholderText("you@example.com"), "john@mystreet.com");
    await user.type(screen.getByPlaceholderText("Create a strong password"), "secret123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Email already registered"),
    );
  });
});
