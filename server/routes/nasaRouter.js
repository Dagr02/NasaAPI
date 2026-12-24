const express = require('express');
const router = express.Router();

const { getAPOD, getNeoFeed, getRoverPhotos, isKnownRover } = require("../services/nasaService")

router.get("/APOD", async (req, res) => {
    try {
        res.json(await getAPOD(req.query));
    } catch (err) {
        console.error("APOD request failed:", err.message)
        res.status(502).json({ error: 'Failed to fetch APOD data.' })
    }
})

router.get("/MRP", async (req, res) => {
    const { rover, year, page } = req.query
    if (!isKnownRover(rover)) {
        return res.status(400).json({ error: 'Unknown rover.' })
    }

    try {
        res.json(await getRoverPhotos({ rover, year, page }));
    } catch (err) {
        console.error("Mars rover request failed:", err.message)
        res.status(502).json({ error: 'Failed to fetch Mars rover photos.' })
    }
})

router.get("/NeoWs", async (req, res) => {
    try {
        res.json(await getNeoFeed(req.query))
    } catch (err) {
        console.error("NeoWs request failed:", err.message)
        res.status(502).json({ error: 'Failed to fetch NeoWs data.' })
    }
})

module.exports = router;
