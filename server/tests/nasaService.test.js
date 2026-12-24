jest.mock("axios")
const axios = require("axios")

const { getAPOD, getNeoFeed, getRoverPhotos, isKnownRover } = require("../services/nasaService")

const libraryResponse = (items, total_hits = items.length) => ({
    data: { collection: { items, metadata: { total_hits } } }
})

const curiosityItem = {
    data: [{
        nasa_id: "PIA26471",
        title: "Curiosity Makes Rover Tracks",
        date_created: "2024-11-18T00:00:00Z",
    }],
    links: [
        { rel: "canonical", href: "https://images-assets.nasa.gov/PIA26471~orig.jpg" },
        { rel: "preview", href: "https://images-assets.nasa.gov/PIA26471~thumb.jpg" },
    ],
}

beforeEach(() => jest.resetAllMocks())

it("fetches APOD data", async () => {
    axios.get.mockResolvedValue({ data: { title: "APOD Example" } });

    const data = await getAPOD();

    expect(data.title).toBe("APOD Example");
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("apod"), expect.any(Object));
});

it("fetches NeoWs data", async () => {
    axios.get.mockResolvedValue({ data: { element_count: 2 } });

    const data = await getNeoFeed({ start_date: "2025-06-01", end_date: "2025-06-02" });

    expect(data.element_count).toBe(2);
});

it("only accepts the four rovers", () => {
    expect(isKnownRover("curiosity")).toBe(true);
    expect(isKnownRover("../../other-api")).toBe(false);
    expect(isKnownRover(undefined)).toBe(false);
});

describe("getRoverPhotos", () => {
    it("turns NASA's answer into simple photos", async () => {
        axios.get.mockResolvedValue(libraryResponse([curiosityItem], 25));

        const result = await getRoverPhotos({ rover: "curiosity" });

        expect(result).toEqual({
            photos: [{
                id: "PIA26471",
                title: "Curiosity Makes Rover Tracks",
                date: "2024-11-18",
                imageUrl: "https://images-assets.nasa.gov/PIA26471~thumb.jpg",
            }],
            totalPages: 2,
        });
    });

    it("searches a single year when one is given", async () => {
        axios.get.mockResolvedValue(libraryResponse([]));

        await getRoverPhotos({ rover: "spirit", year: "2008", page: 3 });

        const { params } = axios.get.mock.calls[0][1];
        expect(params).toMatchObject({ year_start: "2008", year_end: "2008", page: 3 });
    });

    it("searches every year when none is given", async () => {
        axios.get.mockResolvedValue(libraryResponse([]));

        await getRoverPhotos({ rover: "spirit" });

        expect(axios.get.mock.calls[0][1].params).not.toHaveProperty("year_start");
    });
});
