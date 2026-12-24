const axios = require("axios")

const BASE_URL = 'https://api.nasa.gov'
const IMAGES_URL = 'https://images-api.nasa.gov/search'
const API_KEY = process.env.NASA_API_KEY

const ROVERS = ["curiosity", "perseverance", "opportunity", "spirit"]
const PHOTOS_PER_PAGE = 24

exports.isKnownRover = (rover) => ROVERS.includes(rover)

// Astronomy Picture of the Day
exports.getAPOD = async (params = {}) => {
    const res = await axios.get(`${BASE_URL}/planetary/apod`, {
        params: {
            ...params,
            api_key: API_KEY,
        }
    })
    return res.data
}

// Near Earth Objects
exports.getNeoFeed = async (params = {}) => {
    const res = await axios.get(`${BASE_URL}/neo/rest/v1/feed`, {
        params: {
            ...params,
            api_key: API_KEY,
        }
    })
    return res.data
}

// Mars rover photos, from the NASA Image and Video Library (no API key needed)
exports.getRoverPhotos = async ({ rover, year, page = 1 }) => {
    const params = {
        q: `${rover} mars rover`,
        media_type: "image",
        page,
        page_size: PHOTOS_PER_PAGE,
    }
    if (year) {
        params.year_start = year
        params.year_end = year
    }

    const res = await axios.get(IMAGES_URL, { params })
    const { items, metadata } = res.data.collection

    return {
        photos: items.map(toPhoto),
        totalPages: Math.ceil(metadata.total_hits / PHOTOS_PER_PAGE),
    }
}

const toPhoto = (item) => {
    const { nasa_id, title, date_created } = item.data[0]
    const preview = item.links?.find((link) => link.rel === "preview")

    return {
        id: nasa_id,
        title,
        date: date_created.slice(0, 10),
        imageUrl: preview?.href,
    }
}
