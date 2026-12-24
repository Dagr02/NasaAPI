const request = require("supertest")
const express = require("express")

jest.mock("axios")
const axios = require("axios")
const nasaRouter = require("../routes/nasaRouter")

const app = express()
app.use("/", nasaRouter)

beforeEach(() => {
    jest.resetAllMocks()
    jest.spyOn(console, "error").mockImplementation(() => {})
})

it("GET /APOD returns the picture of the day", async () => {
    axios.get.mockResolvedValue({ data: { title: "Sample APOD" } })

    const res = await request(app).get("/APOD")

    expect(res.statusCode).toBe(200)
    expect(res.body.title).toBe("Sample APOD")
})

it("GET /MRP returns rover photos", async () => {
    axios.get.mockResolvedValue({ data: { collection: { items: [], metadata: { total_hits: 0 } } } })

    const res = await request(app).get("/MRP?rover=curiosity")

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ photos: [], totalPages: 0 })
})

it("GET /MRP refuses an unknown rover without calling NASA", async () => {
    const res = await request(app).get("/MRP?rover=wall-e")

    expect(res.statusCode).toBe(400)
    expect(axios.get).not.toHaveBeenCalled()
})

it("GET /NeoWs returns near earth objects", async () => {
    axios.get.mockResolvedValue({ data: { element_count: 1 } })

    const res = await request(app).get("/NeoWs?start_date=2025-06-01&end_date=2025-06-02")

    expect(res.statusCode).toBe(200)
    expect(res.body.element_count).toBe(1)
})

it.each(["/APOD", "/MRP?rover=curiosity", "/NeoWs"])("GET %s returns 502 when NASA fails", async (url) => {
    axios.get.mockRejectedValue(new Error("NASA is down"))

    const res = await request(app).get(url)

    expect(res.statusCode).toBe(502)
    expect(res.body.error).toMatch(/Failed to fetch/)
})
