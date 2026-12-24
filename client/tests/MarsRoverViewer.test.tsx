import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest"
import { HeroUIProvider } from "@heroui/react";
import axios from "axios"
import MarsRoverViewer from "../src/components/MarsRoverViewer"

vi.mock("axios", () => ({ default: { get: vi.fn() } }));

const renderViewer = () => render(<HeroUIProvider><MarsRoverViewer /></HeroUIProvider>)

beforeEach(() => {
    vi.resetAllMocks()
    vi.spyOn(console, "error").mockImplementation(() => {})
})

it("shows the photos it receives", async () => {
    vi.mocked(axios.get).mockResolvedValue({
        data: { photos: [{ id: "1", title: "Rover tracks", date: "2024-11-18", imageUrl: "photo.jpg" }], totalPages: 1 }
    })

    renderViewer()

    expect(await screen.findByAltText("Rover tracks")).toBeInTheDocument()
})

it("says so when there are no photos", async () => {
    vi.mocked(axios.get).mockResolvedValue({ data: { photos: [], totalPages: 0 } })

    renderViewer()

    expect(await screen.findByText(/No photos found/)).toBeInTheDocument()
})

it("shows an error, not an empty search, when the request fails", async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error("NASA is down"))

    renderViewer()

    expect(await screen.findByRole("alert")).toHaveTextContent(/Couldn't load the Mars photos/)
    expect(screen.queryByText(/No photos found/)).not.toBeInTheDocument()
})
